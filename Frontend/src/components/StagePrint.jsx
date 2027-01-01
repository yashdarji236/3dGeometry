// The second plane sits behind the object. Strokes share its focal point.
const repeat = (n, draw) => Array.from({ length: n }, (_, i) => <g key={i}>{draw(i)}</g>);
function plate(theme) {
  switch (theme) {
    case 'sonic':
      return repeat(72, (i) => (
        <path
          transform={'rotate(' + i * 5 + ')'}
          d={'M0 -186v-' + (7 + 25 * Math.pow(Math.cos(i * 0.37), 4))}
          strokeWidth="5"
        />
      ));
    case 'desert':
      return repeat(32, (i) => (
        <path d={'M-380 ' + (142 + i * 4) + ' Q-110 ' + (-14 + i * 10) + ' 0 160 T410 ' + (144 + i * 3)} />
      ));
    case 'tempo':
      return repeat(60, (i) => (
        <path
          transform={'rotate(' + i * 6 + ')'}
          d={i % 5 ? 'M0 -204v-8' : 'M0 -187v-25'}
          strokeWidth={i % 5 ? 1 : 5}
        />
      ));
    case 'splash':
      return repeat(24, (i) => (
        <circle
          transform={'rotate(' + i * 137.508 + ')'}
          cy={-145 - ((i * 17) % 84)}
          r={(i % 4) * 3 + 4}
          strokeWidth="3"
        />
      ));
    case 'riviera':
      return repeat(23, (i) => (
        <path d={'M-360 ' + (40 + i * 8) + ' q60 -32 120 0t120 0t120 0t120 0t120 0t120 0'} />
      ));
    case 'dew':
      return repeat(11, (i) => <ellipse cy="159" rx={84 + i * 16} ry={16 + i * 4} strokeWidth="2" />);
    case 'portal':
      return repeat(17, (i) => (
        <rect
          width="430"
          height="310"
          x="-215"
          y="-155"
          rx="61"
          transform={'scale(' + (1 + i * 0.055) + ') rotate(' + i * 2 + ')'}
        />
      ));
    case 'arcade':
      return repeat(12, (i) => (
        <path d={'M' + (-330 + i * 28) + ' 210l275 -420'} strokeWidth={1 + (i % 4)} />
      ));
    case 'acoustic':
      return repeat(15, (i) => <circle r={136 + i * 8} strokeDasharray="36 7" strokeWidth="2" />);
    case 'draft':
      return (
        <>
          <path d="M-310 164H310M-310 -164H310M-150 -250V250M150 -250V250" strokeDasharray="6 6" />
          <path d="M-170 164h40M-170 -164h40M130 164h40M130 -164h40" strokeWidth="5" />
        </>
      );
    case 'summit':
      return repeat(15, (i) => (
        <path
          transform={'translate(0 ' + i * 7 + ')'}
          d="M-350 120L-201 -64 -110 62 79 -126 126 -33 178 -70 350 160"
        />
      ));
    case 'rouge':
      return repeat(10, (i) => (
        <path d={'M-230 ' + (170 + i * 3) + 'Q-150 -120 180 ' + (-173 + i * 8)} strokeWidth="7" />
      ));
    case 'citrus':
      return repeat(18, (i) => (
        <path
          transform={'rotate(' + 20 * i + ')'}
          d="M-3 -20L-32 -203Q-5 -217 32 -203L3 -20Z"
          strokeWidth="2"
        />
      ));
    case 'film':
      return repeat(4, (i) => (
        <path transform={'rotate(' + 90 * i + ')'} d="M-178 -104v-74h74M-170 -154v-16h16" strokeWidth="2" />
      ));
    case 'botanic':
      return repeat(9, (i) => (
        <ellipse transform={'rotate(' + 40 * i + ')'} cy="-116" rx="69" ry="133" strokeWidth="2" />
      ));
    case 'matrix':
      return repeat(7, (i) => (
        <rect x="-227" y={-151 + i * 47} width="454" height="39" rx="5" strokeDasharray="18 4" />
      ));
    case 'groove':
      return repeat(24, (i) => (
        <circle r={162 + i * 3.8} strokeDasharray="166 5" strokeWidth={i % 6 ? 1 : 3} />
      ));
    case 'pop':
      return repeat(37, (i) => (
        <path
          d={
            'M' +
            (-234 + i * 13) +
            ' -' +
            (6 + 83 * Math.pow(Math.cos(i * 0.63), 2)) +
            'V' +
            (8 + 99 * Math.pow(Math.sin(i * 0.7), 2))
          }
          strokeWidth="8"
          strokeLinecap="round"
        />
      ));
    case 'press':
      return repeat(8, (i) => (
        <rect x="-146" y="-190" width="292" height="380" transform={'rotate(' + (i * 4 - 16) + ')'} />
      ));
    case 'lunar':
      return repeat(9, (i) => <ellipse cx={-54 + 13 * i} rx="166" ry="196" strokeWidth="2" />);
    case 'track':
      return repeat(9, (i) => (
        <rect
          x={-230 + i * 8}
          y={-176 + i * 8}
          width={460 - i * 16}
          height={352 - i * 16}
          rx="140"
          strokeWidth="2"
        />
      ));
    case 'kiln':
      return repeat(22, (i) => <ellipse cy={180 - i * 4} rx={140 + i * 3} ry={19 + i * 0.8} />);
  }
}
export default function StagePrint({ theme }) {
  return (
    <svg
      aria-hidden="true"
      className="stage-print"
      viewBox="-250 -250 500 500"
      fill="none"
      stroke="currentColor"
    >
      {plate(theme)}
    </svg>
  );
}
