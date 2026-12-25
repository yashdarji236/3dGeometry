import { useEffect, useState } from 'react';

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ#%&*+=?';
const CODE = '01<>[]{}/\\$@';
const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Milliseconds since mount, stopping at `until`.
function useElapsed(until) {
  const [ms, setMs] = useState(0);
  useEffect(() => {
    const start = performance.now();
    const id = setInterval(() => {
      const next = performance.now() - start;
      setMs(next);
      if (next >= until) clearInterval(id);
    }, 45);
    return () => clearInterval(id);
  }, [until]);
  return ms;
}

function Typed({ text, step }) {
  const n = Math.floor(useElapsed(text.length * step + 100) / step);
  return <>{text.slice(0, n)}<i className="caret" />{<span className="ghost">{text.slice(n)}</span>}</>;
}

// Scramble locks letters left to right; decode locks them in a scattered order.
function Scrambled({ text, step, decode }) {
  const end = 500 + text.length * step;
  const ms = useElapsed(end);
  const set = decode ? CODE : GLYPHS;
  return [...text].map((ch, i) => {
    const order = decode ? (i * 7919) % text.length : i;
    const done = ch === ' ' || ms >= 500 + order * step;
    const tick = Math.floor(ms / 70);
    return <span key={i} className={done ? undefined : 'scrambling'}>{done ? ch : set[(i * 31 + tick * 17) % set.length]}</span>;
  });
}

// Pieces that animate one after another with CSS.
function Pieces({ text, effect, step }) {
  const byLetter = effect === 'letters' || effect === 'blur';
  let n = 0;
  return text.split(' ').map((word, w) => (
    <span key={w}>
      <span className="word">
        {(byLetter ? [...word] : [word]).map((piece, i) => {
          const index = n++;
          return (
            <span key={i} className={`piece fx-${effect}`} style={{ animationDelay: `${index * step}ms`, '--from': index % 2 ? '100%' : '-100%' }}>
              {piece}
            </span>
          );
        })}
      </span>{' '}
    </span>
  ));
}

export default function AnimatedText({ text, effect, speed, delay }) {
  const step = (base) => (base * delay) / speed;
  let content = null;
  if (!still()) {
    if (effect === 'typewriter') content = <Typed text={text} step={step(55)} />;
    else if (effect === 'scramble') content = <Scrambled text={text} step={step(60)} />;
    else if (effect === 'decode') content = <Scrambled text={text} step={step(70)} decode />;
    else if (['letters', 'words', 'blur', 'zoom', 'split'].includes(effect)) {
      content = <Pieces text={text} effect={effect} step={step({ letters: 40, blur: 35, words: 140, zoom: 110, split: 120 }[effect])} />;
    }
  }
  if (!content) return text;
  return <><span className="sr-only">{text}</span><span aria-hidden="true" style={{ '--dur': `${0.7 / speed}s` }}>{content}</span></>;
}

export function RotatingWords({ words, speed }) {
  const list = words.split(',').map((w) => w.trim()).filter(Boolean);
  const [i, setI] = useState(0);
  useEffect(() => {
    if (still()) return undefined;
    const id = setInterval(() => setI((n) => n + 1), 1500 / speed);
    return () => clearInterval(id);
  }, [speed]);
  if (!list.length) return null;
  return <div className="loading-word"><span key={i}>{list[i % list.length]}</span></div>;
}

export function Counter({ speed }) {
  const length = 2500 / speed;
  const ms = useElapsed(length);
  const percent = still() ? 100 : Math.min(100, Math.round((ms / length) * 100));
  return (
    <div className="counter">
      <strong>{percent}%</strong>
      <span><span style={{ width: `${percent}%` }} /></span>
    </div>
  );
}
