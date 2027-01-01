import { heroEdits } from './heroEdits';
import { launchOverrides } from './launchDefaults';
import { workflows } from './workflows';
import { TEXT_CONTROLS, defaultsFor } from '.';

export const categoryOf = (t) => t.category
  ?? { earbuds: 'Product launch', dune: 'Product launch', reactor: '3D showcase', bloom: 'Portfolio' }[t.id]
  ?? 'Exploded view';

// The template's defaults plus the edits saved in this browser.
export function savedValues(t) {
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(`geokit_template_${t.id}`)) ?? {}; } catch { /* use defaults */ }
  if (t.layout === 'hero' && !Object.hasOwn(saved, 'notes')) saved = heroEdits(t.id, saved);
  if (t.layout === 'framed' && saved.body === 'Slide to take it apart.') delete saved.body;
  if (t.previous && !Object.hasOwn(saved,'notes')) {
    saved = Object.fromEntries(Object.entries(saved).filter(([key,value])=>t.previous[key]!==value));
  }
  return { ...defaultsFor(t), ...(t.layout === "launch" ? launchOverrides(t.id, saved) : saved) };
}

// A prompt for an AI coding tool.
export function promptFor(t, values) {
  return 'Use Lenis within the template scroll container. Hide scrollbars and use scroll or buttons instead of range controls. Respect reduced motion.\n'+descriptionFor(t,values);
}
function descriptionFor(t, values) {
  const v = values || savedValues(t);
  if(t.film) return ['Build a scroll-directed 3D page with a '+t.film.camera+' camera move, '+t.film.face+' headings and a persistent draggable object. Use two illustrated chapters and a contact footer.',...Object.keys(t.text).map(k=>k+' '+v[k])].join('\n');
  if(t.layout==='kinetic') return [t.name, 'Illustrate '+t.artwork+' with animated SVG, a responsive hero and an interactive accordion.', ...Object.keys(t.text).map(k=>k+' '+v[k]), ...t.controls.map(c=>c.label+' '+v[c.key])].join('\n');
  if(t.layout==='launch') return ['Design a scroll-driven 3D product launch for '+v.brand+' using a perspective camera. Lower and center the object, alternate sides and rotate on X, Y and Z with synchronized word reveals. Pair each pipe-separated feature with its description, then provide a drag-to-rotate inspection with no slider or progress rail and a contact footer with replay. Support mobile and reduced motion.', ...Object.keys(t.text).map(k=>k+': '+v[k]),...t.controls.map(c=>c.label+': '+v[c.key])].join('\n');
  if (t.experience) return [
    'Build a responsive interactive SaaS page for ' + v.brand + '. ' + t.structure,
    'Animate a rotating 3D particle cloud through ' + t.sequence.split(' ').join(' → ') + '. Morph on entry then scrub the last transition and reveal the feature copy on scroll. Include reduced motion, keyboard navigation and a mailto footer. Pair headings and descriptions by splitting on |.',
    ...Object.keys(t.text).map(k => k + ': ' + v[k]), ...t.controls.map(c => c.label + ': ' + v[c.key]),
  ].join('\n');
  if (t.layout === 'iris') return [
    `Create a responsive, scroll-driven Three.js showcase for ${t.name}. Use a sticky stage with ${t.chapters?.length ?? 4} reversible chapters and clickable chapter navigation.`,
    ...(t.model ? [`Chapters: ${t.chapters.join(' → ')}. Chapter metrics: ${t.labels.join(', ')}.`] : []),
    t.sequence ?? 'Start with an angled machined barrel. Rotate to profile and separate five groups, turn face-on to close nine blades, then reassemble and turn the focus ring.',
    'Drive the model and fading chapter copy from the same scroll progress. Include replay, keyboard support and a reduced motion mode.',
    ...Object.keys(t.text).map(k => `${k}: ${v[k]}`),
    ...t.controls.map(c => `${c.label}: ${v[c.key]}`),
  ].join('\n');
  if (t.layout === 'collection') return [
    `Build a responsive ${t.category} landing page for ${v.brand} in React.`,
    `Compose a ${t.variant} photo hero with editable images, a subtle drift and a reduced-motion fallback.`,
    `Use a ${({gallery:'carousel with previous and next controls',list:'list of expandable rows',panels:'tabbed photo panel',mosaic:'grid of photo cards'})[t.format]} for the items. Split cards at | and titles from details at /.`,
    'Follow with an illustrated story and a contact footer. Connect the three navigation labels to these sections.',
    'Carry the selected item into the mailto subject. Stack on mobile and provide a back-to-top action.',
    ...Object.entries(t.text).map(([k]) => `${k}: ${v[k]}`),
    ...t.controls.map(c => `${c.label}: ${v[c.key]}`),
  ].join('\n');
  if (t.layout === 'edition') return [
    `Build a responsive React landing page for ${v.brand} (${categoryOf(t)}).`,
    `Create original inline SVG artwork depicting ${t.artwork}. Use the ${v.composition} hero layout.`,
    ...(workflows[t.artwork] ? [
      `Pin a ${workflows[t.artwork][0]} demo below the hero. Animate the graphic in both directions as the visitor scrolls.`,
      'Pair pipe-separated items with notes. Show the active title, description, numbered controls and next button. Respect reduced motion.',
      'Link the hero button to the demo. Follow with a detail section and a contact footer.',
    ] : [
      'Follow the hero with a grid of pipe-separated items, a detail section and a contact footer.',
      'Connect the three navigation labels to those sections. The hero button scrolls to the grid.',
    ]),
    'Use a mailto link, a back-to-top button and reduced-motion support. Stack columns on phones.',
    ...Object.keys(t.text).map(k => `${k}: ${v[k]}`),
    ...t.controls.map(c => `${c.label}: ${v[c.key]}`),
  ].join('\n');
  return [
    `Build a responsive "${t.name}" website hero with React and Three.js.`,
    `Category: ${categoryOf(t)}. Layout: ${t.layout}.`,
    'Page text:', ...Object.keys(t.text).map((k) => `- ${k}: ${v[k]}`),
    '3D scene settings:', ...t.controls.map((c) => `- ${c.label}: ${v[c.key]}`),
    'Text position and motion:', ...TEXT_CONTROLS.flatMap(([, list]) => list).map((c) => `- ${c.label}: ${v[c.key]}`),
    t.layout === 'framed' ? 'Pin a draggable 3D model alongside three scrolling chapters. Separate its parts along their assembly axis and finish with a contact footer.' :
    t.layout === 'media' ? 'Animate a draggable '+t.id+' gallery, link the menu to three editable work samples and add a contact footer.' :
    t.layout === 'hero' ? t.composition + '. Animate the shader and illustration on scroll. Link navigation to three descriptions, then end with a contact footer.' : 'Let the visitor drag to rotate the 3D object, and respect reduced-motion preferences.',
  ].join('\n');
}
