import { TEXT_CONTROLS, defaultsFor } from '.';

export const categoryOf = (t) => t.category
  ?? { earbuds: 'Product launch', dune: 'Product launch', reactor: '3D showcase', bloom: 'Portfolio' }[t.id]
  ?? 'Exploded view';

// The template's defaults plus the edits saved in this browser.
export function savedValues(t) {
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(`geokit_template_${t.id}`)) ?? {}; } catch { /* use defaults */ }
  return { ...defaultsFor(t), ...saved };
}

// A prompt for an AI coding tool.
export function promptFor(t) {
  const v = savedValues(t);
  return [
    `Build a responsive "${t.name}" website hero with React and Three.js.`,
    `Category: ${categoryOf(t)}. Layout: ${t.layout}.`,
    'Page text:', ...Object.keys(t.text).map((k) => `- ${k}: ${v[k]}`),
    '3D scene settings:', ...t.controls.map((c) => `- ${c.label}: ${v[c.key]}`),
    'Text position and motion:', ...TEXT_CONTROLS.flatMap(([, list]) => list).map((c) => `- ${c.label}: ${v[c.key]}`),
    'Let the visitor drag to rotate the 3D object, and respect reduced-motion preferences.',
  ].join('\n');
}

// Saves a single HTML file that runs on its own.
export async function downloadHtml(t) {
  const res = await fetch('/player/player.js');
  const script = await res.text();
  if (!res.ok || script.trimStart().startsWith('<')) throw new Error('Player file is missing');
  const data = JSON.stringify({ id: t.id, values: savedValues(t) }).replace(/</g, '\\u003c');
  const title = t.name.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Instrument+Serif&family=Bricolage+Grotesque:wght@700&family=Caveat:wght@600&family=Inter:wght@300;400;500;600;700&display=swap">
</head>
<body>
<div id="root"></div>
<script>window.__TEMPLATE__ = ${data};</script>
<script>${script.replace(/<\/script/gi, '<\\/script')}</script>
</body>
</html>`;
  const url = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `${t.id}.html`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
