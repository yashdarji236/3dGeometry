import { useEffect, useState } from 'react';
import Editor from './components/Editor';
import AuthModal from './components/AuthModal';
import { fetchMe } from './api/client';
import { TEMPLATES } from './templates';

const fromHash = () => TEMPLATES.find((t) => `#${t.id}` === window.location.hash);

export default function App() {
  const [template, setTemplate] = useState(fromHash);
  const [user, setUser] = useState(null);
  const [authOpen, setAuthOpen] = useState(false);

  useEffect(() => {
    const onHash = () => { setTemplate(fromHash()); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', onHash);
    if (localStorage.getItem('geokit_token')) {
      fetchMe().then((r) => setUser(r.user)).catch(() => {});
    }
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const signOut = () => { localStorage.removeItem('geokit_token'); setUser(null); };

  return (
    <>
      <div className="bar">
        <a href="#">GeoMotion</a>
        {template && <a href="#">All templates</a>}
        <button type="button" onClick={user ? signOut : () => setAuthOpen(true)}>{user ? 'Sign out' : 'Sign in'}</button>
      </div>
      {template ? <Editor key={template.id} template={template} /> : (
        <main className="gallery">
          <h1>3D website templates</h1>
          <p>Open one to edit its page text and the 3D object inside it.</p>
          <ul>
            {TEMPLATES.map((t) => (
              <li key={t.id}>
                <a href={`#${t.id}`}>
                  <img src={`/previews/${t.id}.jpg`} alt="" />
                  <span>{t.name}</span>
                </a>
              </li>
            ))}
          </ul>
        </main>
      )}
      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} onSuccess={setUser} />
    </>
  );
}
