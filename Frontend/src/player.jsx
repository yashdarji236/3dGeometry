/* eslint-disable react-refresh/only-export-components -- entry file for downloaded pages */
import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import TemplatePreview from './components/TemplatePreview';
import { TEMPLATES } from './templates';
import base from './index.css?inline';
import hero from './components/hero.css?inline';
import auth from './components/auth.css?inline';
import media from './components/media.css?inline';

const { id, values: saved } = window.__TEMPLATE__;
const template = TEMPLATES.find((t) => t.id === id);

function Player() {
  const [values, setValues] = useState(saved);
  const change = (key, value) => setValues((v) => ({ ...v, ...(typeof key === 'string' ? { [key]: value } : key) }));
  return <TemplatePreview template={template} values={values} onChange={change} onDragEnd={() => {}} replay={0} />;
}

const style = document.createElement('style');
style.textContent = `${base}\n${hero}\n${media}\n${auth}\nhtml, body, #root { height: 100%; }`;
document.head.appendChild(style);
createRoot(document.getElementById('root')).render(<Player />);
