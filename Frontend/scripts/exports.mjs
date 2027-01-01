import {license} from './policies.mjs';
import { build } from 'esbuild';
import { readFileSync as read, writeFileSync as write, mkdirSync, rmSync } from 'node:fs';
import { zipSync, strToU8 } from 'fflate';
import path from 'node:path';
import { samples } from '../src/templates/samples.js';

const out = '../Backend/private-exports';
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
rmSync('public/player', { recursive: true, force: true });
const pkg = JSON.parse(read('package.json'));
const catalog = await build({
  entryPoints: ['src/templates/index.js'],
  write: false,
  bundle: true,
  format: 'esm',
  platform: 'node',
});
const { TEMPLATES } = await import(
  'data:text/javascript;base64,' + Buffer.from(catalog.outputFiles[0].contents).toString('base64')
);
const views = {
  kinetic: 'Kinetic',
  launch: 'LaunchPage',
  iris: 'Iris',
  collection: 'Collection',
  edition: 'Edition',
  auth: 'AuthStage',
};
const manifest = Object.fromEntries(
  TEMPLATES.map((t) => [t.id, { view: t.layout==='iris' && t.model ? 'Showcase' : views[t.layout] || 'Scene', free: samples.includes(t.id) }]),
);
const fonts =
  'https://fonts.googleapis.com/css2?family=Instrument+Serif&family=Bricolage+Grotesque:wght@700&family=Caveat:wght@600&family=Inter:wght@300;400;500;600;700&display=swap';
for (const view of new Set(Object.values(manifest).map((v) => v.view))) {
  const entry = read('src/Site.jsx', 'utf8').replace('./Selected', './components/' + view);
  const result = await build({
    stdin: {
      contents:
        entry +
        (view === 'Iris' ? '' : "\nimport './components/typefaces.css';") +
        "\nimport {createRoot} from 'react-dom/client'; createRoot(document.getElementById('root')).render(<Site config={{template:__TILZO_TEMPLATE__,values:window.__SITE__.values}}/>);",
      resolveDir: path.resolve('src'),
      loader: 'jsx',
    },
    jsx: 'automatic',
    bundle: true,
    format: 'iife',
    write: false,
    metafile: true,
    outfile: 'player.js',
    minify: true,
    loader: { '.webp': 'dataurl', '.woff2': 'dataurl' },
    define: { 'process.env.NODE_ENV': '"production"' },
  });
  const js = result.outputFiles.find((f) => f.path.endsWith('.js')).text;
  const css =
    (view === 'LaunchPage' ? '' : '@import url("' + fonts + '");') +
    result.outputFiles.find((f) => f.path.endsWith('.css')).text +
    'html,body,#root{height:100%}';
  const notices = [
    'react',
    'react-dom',
    'lenis',
    ...(js.includes('THREE') ? ['three'] : []),
    ...Object.keys(pkg.dependencies).filter((d) => d.startsWith('@fontsource/') && view !== 'Iris'),
  ]
    .map((d) => read('node_modules/' + d + '/LICENSE', 'utf8'))
    .join('\n');
  // Bind HTML to its catalog entry at build time. Only edited values come from the browser.
  if (js.split('__TILZO_TEMPLATE__').length !== 2) throw Error('Missing template slot');
  for (const template of TEMPLATES.filter(t => manifest[t.id].view === view)) {
    if (!/^[a-zA-Z0-9_-]+$/.test(template.id)) throw Error('Invalid template id');
    const player = js.replace('__TILZO_TEMPLATE__', () => JSON.stringify(template));
    write(out + '/' + template.id + '.json', JSON.stringify({css, js: player, notices:license+'\n\n'+notices}));
  }
  // The source archive uses the exact module graph of this view. Inline local assets
  // and combine CSS so the same modules work under both Next and Vite.
  const files = { 'LICENSE.txt':strToU8(license), 'src/styles.css': strToU8(css), 'NOTICES.txt': strToU8(notices) };
  for (const file of [...Object.keys(result.metafile.inputs), 'src/Site.jsx']) {
    if (!file.startsWith('src/') || !file.match(/\.jsx?$/)) continue;
    const code = (file === 'src/Site.jsx' ? entry : read(file, 'utf8'))
      .replace(/import\s*['"][^'"]+\.css['"];?/g, '')
      .replace(
        /import portrait from '.\/photographer-clean\.webp\?inline';/,
        "const portrait='data:image/webp;base64," +
          read('src/components/photographer-clean.webp').toString('base64') +
          "';",
      );
    files[file] = strToU8(code);
  }
  for (const next of [true, false]) {
    const base = { ...files };
    const { react, 'react-dom': dom, three } = pkg.dependencies;
    const dependencies = {
      react,
      'react-dom': dom,
      three,
      lenis: pkg.dependencies.lenis,
      ...(next ? { next: '^16.2.0' } : { vite: pkg.devDependencies.vite }),
    };
    base['package.json'] = strToU8(
      JSON.stringify(
        {
          name: 'product-site',
          private: true,
          type: 'module',
          dependencies,
          scripts: next
            ? { dev: 'next dev', build: 'next build', start: 'next start' }
            : { dev: 'vite', build: 'vite build', preview: 'vite preview' },
        },
        null,
        2,
      ),
    );
    base['README.md'] = strToU8(
      'Use Node 22.12+ and run npm install, npm run dev. Edit config.json for page content and assets. Run npm run build for production. ' +
        (next ? 'Run npm start on a Node host.' : 'Deploy dist/ on a static host.') +
        ' Set your own links and form endpoints before launch. External fonts and linked media need internet access.',
    );
    if (next) {
      base['app/layout.jsx'] = strToU8(
        "import '../src/styles.css';export default function Layout({children}){return <html lang='en'><body><div id='root'>{children}</div></body></html>}",
      );
      base['app/page.jsx'] = strToU8(
        "'use client';\nimport dynamic from 'next/dynamic';import config from '../config.json';const Site=dynamic(()=>import('../src/Site'),{ssr:false});export default function Page(){return <Site config={config}/>}",
      );
    } else {
      base['index.html'] = strToU8(
        '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Product site</title><div id="root"></div><script type="module" src="/main.jsx"></script></html>',
      );
      base['main.jsx'] = strToU8(
        "import './src/styles.css';import {createRoot} from 'react-dom/client';import Site from './src/Site';import config from './config.json';createRoot(document.getElementById('root')).render(<Site config={config}/>);",
      );
      for (const name in base)
        if (name.endsWith('.jsx'))
          base[name] = strToU8("import React from 'react';\n" + new TextDecoder().decode(base[name]));
    }
    write(out + '/' + view + (next ? '-next' : '-react') + '.zip', zipSync(base));
  }
}
write(out + '/manifest.json', JSON.stringify(manifest));
