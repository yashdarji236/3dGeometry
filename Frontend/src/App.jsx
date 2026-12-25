import { useEffect, useState } from 'react';
import './bar.css';
import ShareButtons from './components/ShareButtons';
import Editor from './components/Editor';
import AuthModal from './components/AuthModal';
import { fetchMe } from './api/client';
import Gallery from './components/Gallery';
import { TEMPLATES } from './templates';

const fromHash = () => TEMPLATES.find((t) => `#${t.id}` === window.location.hash);

export default function App() {
  const [template, setTemplate] = useState(fromHash);
  const [user, setUser] = useState(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [query, setQuery] = useState('');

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
      <header className="bar">
        <a className="logo" href="#">GeoMotion</a>
        <a href="#">Explore</a>
        {!template && (
          <input type="search" placeholder="Search templates" aria-label="Search templates"
            value={query} onChange={(e) => setQuery(e.target.value)} />
        )}
        <button type="button" onClick={user ? signOut : () => setAuthOpen(true)}>{user ? 'Sign out' : 'Sign in'}</button>
        {template && <ShareButtons key={template.id} template={template} />}
      </header>
      {template ? <Editor key={template.id} template={template} /> : <Gallery query={query} />}
      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} onSuccess={setUser} />
    </>
  );
}
