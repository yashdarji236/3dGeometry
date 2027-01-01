// Offline editorial plates share the palette of the surrounding spread.
const colors = [
  ['#0b3847', '#84bdb4', '#fbd591', '#eef5e3'],
  ['#22305e', '#547abb', '#ec755a', '#fee5b1'],
  ['#68283b', '#ea715a', '#ffbd75', '#fff5da'],
  ['#1b4432', '#749769', '#dfd98c', '#fff8da'],
  ['#291d34', '#927b9f', '#ff967e', '#f8eae7'],
  ['#3d2b27', '#c49171', '#ffe5ad', '#f5efe6'],
];
const repeat = (n, draw) => Array.from({ length: n }, (_, i) => <g key={i}>{draw(i)}</g>);
function hills(i, index) {
  const y = 160 + 25 * i;
  return (
    'M-10 410V' +
    y +
    Array.from({ length: 82 }, (_, j) => {
      const x = j * 10 - 5;
      return (
        'L' +
        x +
        ' ' +
        (y +
          Math.round(
            34 * Math.sin(x * 0.012 + i * 2 + index) +
              17 * Math.sin(x * 0.023 - index) +
              5 * Math.cos(x * 0.073 + i) +
              2 * Math.sin(j * 31),
          ))
      );
    }).join('') +
    'V410Z'
  );
}
export default function FieldPrint({ variant, index }) {
  const seed = [
    'vista',
    'postcards',
    'horizon',
    'windows',
    'summit',
    'folio',
    'contactsheet',
    'masthead',
    'sanctuary',
    'sprint',
    'ritual',
    'tide',
    'garden',
    'ledger',
    'wallet',
    'vault',
    'arc',
    'board',
    'dispatch',
    'network',
  ].indexOf(variant);
  const [a, b, c, d] = colors[(seed + index) % colors.length];
  const series =
    seed <= 4 || variant === 'tide'
      ? 'outdoors'
      : seed >= 12 && seed <= 15
        ? 'finance'
        : seed === 6 || seed >= 16
          ? 'portraits'
          : seed >= 8
            ? 'botanical'
            : 'rooms';
  return (
    <svg
      aria-hidden="true"
      className="field-print"
      viewBox="0 0 800 400"
      preserveAspectRatio="xMidYMid slice"
    >
      <rect width="800" height="400" fill={d} />
      {series === 'outdoors' && (
        <>
          <circle cx={478 - (index % 3) * 68} cy="133" r="86" fill={c} />
          {repeat(9, (i) => (
            <path d={hills(i, index + seed)} fill={i < 4 ? b : a} opacity={0.28 + i * 0.088} />
          ))}
          {repeat(19, (i) => (
            <path
              stroke={d}
              opacity=".48"
              d={'M' + (300 + ((i * 31) % 135)) + ' ' + (263 + i * 6) + 'h' + ((13 * i) % 90)}
            />
          ))}
        </>
      )}
      {series === 'rooms' && (
        <>
          <path d="M0 0H800V400H0Z" fill={b} />
          <path d="M170 400V208a162 162 0 0 1 324 0v192" fill={d} />
          <path d="M223 400V230a120 120 0 0 1 240 0v170" fill={a} />
          <path d="M0 400H800V92L382 287Z" fill={c} />
          {repeat(14, (i) => (
            <path d={'M' + (490 + i * 10) + ' 0v400'} stroke={a} strokeWidth="5" />
          ))}
        </>
      )}
      {series === 'botanical' && (
        <>
          <rect width="800" height="400" fill={b} />
          {repeat(18, (i) => (
            <ellipse
              transform={'rotate(' + (20 * i + index * 9) + ' 400 200)'}
              cx="400"
              cy="82"
              rx={25 + index * 3}
              ry="116"
              fill={i % 2 ? d : c}
              opacity=".85"
            />
          ))}
          <circle cx="400" cy="200" r="62" fill={a} />
        </>
      )}
      {series === 'finance' && (
        <>
          <rect width="800" height="400" fill={a} />
          {repeat(24, (i) => (
            <ellipse
              cx={300 + i * 9}
              cy={190 + Math.sin(i * 0.3) * 55}
              rx="91"
              ry="112"
              transform={'rotate(' + i * 6 + ' 400 200)'}
              stroke={d}
              strokeWidth="2"
              fill={i % 2 ? b : c}
              fillOpacity=".45"
            />
          ))}
        </>
      )}
      {series === 'portraits' && (
        <>
          <rect width="800" height="400" fill={c} />
          <g transform={'rotate(' + ((index % 3) - 1) * 9 + ' 400 210)'}>
            <circle cx="403" cy="150" r="140" fill={a} />
            <path d="M315 158Q327 40 449 74L503 186H477Q489 253 419 255V309L325 303Z" fill={d} />
            <path d="M321 189Q371 196 401 74L289 78Z" fill={a} />
            <path d="M190 430Q224 230 395 266Q555 278 622 430Z" fill={b} />
            <circle cx="441" cy="144" r="7" fill={a} />
            <circle cx="346" cy="192" r="19" fill={c} />
          </g>
        </>
      )}
    </svg>
  );
}
