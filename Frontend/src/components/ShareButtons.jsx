import { useState } from 'react';
import { downloadHtml, promptFor } from '../templates/share';

export default function ShareButtons({ template }) {
  const [copied, setCopied] = useState('Copy prompt');
  const [saved, setSaved] = useState('Download');
  const flash = (set, message, back) => { set(message); setTimeout(() => set(back), 2000); };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(promptFor(template));
      flash(setCopied, 'Copied', 'Copy prompt');
    } catch { flash(setCopied, 'Copy failed', 'Copy prompt'); }
  };
  const download = async () => {
    try {
      await downloadHtml(template);
      flash(setSaved, 'Downloaded', 'Download');
    } catch { flash(setSaved, 'Download failed', 'Download'); }
  };

  return (
    <>
      <button type="button" className="share" onClick={copy}>{copied}</button>
      <button type="button" className="share" onClick={download}>{saved}</button>
    </>
  );
}
