import React from 'react';
import {clamp, lerp, smooth} from '../../lib/motion';
import {OPEN} from '../../lib/fonts';
import {textW, mixc} from '../whites/world';

export {camAt, planeT, textW} from '../whites/world';

// INSIDE IS BLANK (season 14): a drugstore holiday card aisle in cut cardstock. No outlines: every shape is a paper layer with a soft
// ink-tinted embossed shadow, deckled edges on the big papers, gold-foil glints. Far plane: berry wall of card racks, CARDS sign, plum
// wainscot, floor. Mid plane: the two shoppers behind the rack ledge. Strips are ivory shelf-tag stickers with a gold-foil border.
// Lines are handwritten: his plum Permanent Marker ALL CAPS, hers blue Caveat 700 lowercase. Transition: the card fold.

export const C = {
  plum: '#2A1245', berry: '#8E2F7A', berryDeep: '#6F2060', gold: '#F4B72C', goldDeep: '#C98A12', goldLite: '#FFE59A', pep: '#FF5F7E', ivory: '#FBF3E2', ivoryDeep: '#EFE2C6',
  pist: '#BFE07A', pistDeep: '#8FBA4A', frost: '#CFE6FF', frostDeep: '#9CC3EE', penBlue: '#2457D6', mustard: '#D9A21B', mustardDeep: '#B07F10', red: '#C9304A', redDeep: '#9C2038',
  skinHim: '#F3BC94', skinHer: '#B97B56', skinClerk: '#D9A27C', hairHim: '#6B4026', hairHer: '#3A2030', coral: '#FF7F6E', teal: '#2F8F8A', tealDeep: '#1F6E6A', denim: '#7FA3D6',
  floorA: '#4A2160', floorB: '#58296F', wallDeep: '#7A2668', flush: '#F2655A', white: '#FFFFFF',
};
export const MARKER = OPEN.marker;
export const HAND = OPEN.handwriting;
export const SERIF = OPEN.serif;
export const SANS = OPEN.humanist;
export const ANTON = OPEN.poster;

export const Defs: React.FC = () => <defs>
  <filter id="blurNear" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="12" /></filter>
  <filter id="blurSoft" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="14" /></filter>
  <filter id="blurSh" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="10" /></filter>
  <filter id="emb" x="-15%" y="-15%" width="130%" height="135%"><feDropShadow dx="0" dy="9" stdDeviation="8" floodColor="#2A1245" floodOpacity="0.38" /></filter>
  <filter id="embS" x="-15%" y="-15%" width="130%" height="135%"><feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#2A1245" floodOpacity="0.34" /></filter>
  <filter id="deck" x="-6%" y="-6%" width="112%" height="118%">
    <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="2" seed="4" result="n" />
    <feDisplacementMap in="SourceGraphic" in2="n" scale="7" xChannelSelector="R" yChannelSelector="G" result="d" />
    <feGaussianBlur in="d" stdDeviation="8" result="b" />
    <feColorMatrix in="b" type="matrix" values="0 0 0 0 0.165  0 0 0 0 0.07  0 0 0 0 0.27  0 0 0 0.42 0" result="s" />
    <feOffset in="s" dy="10" result="so" />
    <feMerge><feMergeNode in="so" /><feMergeNode in="d" /></feMerge>
  </filter>
  <linearGradient id="foil" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFE59A" /><stop offset="0.35" stopColor="#F4B72C" /><stop offset="0.7" stopColor="#D99A12" /><stop offset="1" stopColor="#FFD56A" /></linearGradient>
  <radialGradient id="haloPhone"><stop offset="0" stopColor="#FFFFFF" stopOpacity={0.95} /><stop offset="0.35" stopColor="#FFD9E4" stopOpacity={0.6} /><stop offset="1" stopColor="#FF5F7E" stopOpacity={0} /></radialGradient>
  <radialGradient id="haloGold"><stop offset="0" stopColor="#FFF6CC" stopOpacity={0.98} /><stop offset="0.45" stopColor="#FFD56A" stopOpacity={0.55} /><stop offset="1" stopColor="#F4B72C" stopOpacity={0} /></radialGradient>
  <linearGradient id="scr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFFFFF" /><stop offset="1" stopColor="#FFC9D6" /></linearGradient>
  <linearGradient id="wallg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9B3787" /><stop offset="1" stopColor="#7A2668" /></linearGradient>
  <linearGradient id="gutter" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#2A1245" stopOpacity={0} /><stop offset="0.5" stopColor="#2A1245" stopOpacity={0.3} /><stop offset="1" stopColor="#2A1245" stopOpacity={0} /></linearGradient>
  <linearGradient id="foldSh" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#2A1245" stopOpacity={0.55} /><stop offset="1" stopColor="#2A1245" stopOpacity={0} /></linearGradient>
  <linearGradient id="glintG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff" stopOpacity={0} /><stop offset="0.5" stopColor="#fff" stopOpacity={0.95} /><stop offset="1" stopColor="#fff" stopOpacity={0} /></linearGradient>
</defs>;

/** a diagonal foil glint that sweeps over its clip shape; k 0..1 */
const Glint: React.FC<{clip: string; k: number; w: number; h: number}> = ({clip, k, w, h}) => k <= 0 || k >= 1 ? null :
  <g clipPath={`url(#${clip})`}><g transform={`translate(${lerp(-w, w, k)} 0) skewX(-20)`}><rect x={-30} y={-h} width={60} height={h * 2} fill="url(#glintG)" /></g></g>;

// ---------------------------------------------------------------------------------------- store (far plane)
const COVERS = [C.frost, C.pist, C.pep, C.gold, C.ivory];
const Rack: React.FC<{y: number; k?: number; cols?: number}> = ({y, k = 0, cols = 9}) => <g transform={`translate(0 ${y})`}>
  <rect x={-60} y={150} width={1200} height={22} fill={C.ivoryDeep} filter="url(#embS)" />
  <rect x={-60} y={150} width={1200} height={7} fill={C.gold} />
  {Array.from({length: cols}, (_, i) => {
    const col = COVERS[(i + Math.round(k * 5)) % 5], x = -20 + i * 128, sh = (i * 7 + Math.round(k * 9)) % 3;
    return <g key={i} transform={`translate(${x} ${sh * 6})`}>
      <rect x={0} y={0} width={104} height={152} rx={3} fill={col} filter="url(#embS)" />
      <rect x={6} y={6} width={92} height={140} rx={2} fill="none" stroke="#fff" strokeOpacity={0.5} strokeWidth={2} />
      {sh === 0 && <path d="M 52 28 L 78 78 L 26 78 Z M 52 54 L 82 108 L 22 108 Z" fill={C.pistDeep} opacity={col === C.pist ? 0.0 : 0.85} />}
      {sh === 1 && <circle cx={52} cy={70} r={26} fill={col === C.gold ? C.ivory : C.gold} opacity={0.95} />}
      {sh === 2 && <path d="M 52 30 L 60 58 L 90 58 L 66 76 L 76 106 L 52 88 L 28 106 L 38 76 L 14 58 L 44 58 Z" fill={col === C.ivory ? C.pep : C.ivory} opacity={0.95} />}
    </g>;
  })}
</g>;

export const Far: React.FC<{t: number; pan?: number; dim?: number}> = ({t, pan = 0, dim = 0}) => <g>
  <rect x={-300} y={-100} width={1680} height={1500} fill="url(#wallg)" />
  {/* ceiling garland of paper stars */}
  <path d={`M -40 150 Q 270 260 540 170 Q 810 80 1120 190`} stroke={C.gold} strokeWidth={5} fill="none" opacity={0.8} />
  {[110, 260, 410, 560, 710, 860, 1010].map((x, i) => <path key={i} transform={`translate(${x + pan * 0.3} ${190 + (i % 2) * 22 + Math.sin(i * 1.7) * 30}) scale(${0.9 + (i % 3) * 0.2})`} d="M 0 -28 L 8 -9 L 28 -9 L 12 4 L 18 24 L 0 12 L -18 24 L -12 4 L -28 -9 L -8 -9 Z" fill={i % 2 ? C.goldLite : C.frost} filter="url(#embS)" />)}
  <g transform={`translate(${pan * 0.6} 0)`}>
    <Rack y={590} k={0.2} />
    <Rack y={800} k={0.7} />
  </g>
  {/* wainscot + floor */}
  <rect x={-300} y={1010} width={1680} height={380} fill={C.berryDeep} filter="url(#embS)" />
  <rect x={-300} y={1010} width={1680} height={20} fill={C.gold} opacity={0.9} />
  <g transform={`translate(${pan} 0)`}>
    {Array.from({length: 16}, (_, i) => <path key={i} d={`M ${-260 + i * 120} 1070 l 60 90 l 60 -90 Z`} fill={C.berry} opacity={0.8} />)}
  </g>
  <rect x={-300} y={1380} width={1680} height={700} fill={C.floorA} />
  {Array.from({length: 9}, (_, r) => Array.from({length: 18}, (_, c) => ((r + c) % 2 ? <rect key={`${r}-${c}`} x={-300 + c * 100 + (pan * (1 + r * 0.3)) % 200} y={1380 + r * 90} width={100} height={90} fill={C.floorB} /> : null)))}
  <rect x={-300} y={1380} width={1680} height={10} fill={C.plum} opacity={0.5} />
  {dim > 0 && <rect x={-300} y={-100} width={1680} height={2200} fill={C.plum} opacity={dim} />}
</g>;

/** hanging CARDS sign */
export const CardsSign: React.FC<{x?: number; y?: number; s?: number; k?: number}> = ({x = 540, y = 540, s = 1, k = 0}) => <g transform={`translate(${x} ${y}) scale(${s})`}>
  <path d="M -150 -40 L -190 -300 M 150 -40 L 190 -300" stroke={C.gold} strokeWidth={5} />
  <g filter="url(#emb)">
    <rect x={-250} y={-60} width={500} height={130} rx={16} fill={C.ivory} />
    <rect x={-236} y={-46} width={472} height={102} rx={10} fill="none" stroke="url(#foil)" strokeWidth={6} />
  </g>
  <clipPath id="cardsTxt"><text x={0} y={34} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={92} letterSpacing={8}>CARDS</text></clipPath>
  <text x={0} y={34} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={92} letterSpacing={8} fill="url(#foil)">CARDS</text>
  <Glint clip="cardsTxt" k={k} w={260} h={80} />
</g>;

/** the rack ledge the card stands on (cream top, frost front, gold trim) */
export const Ledge: React.FC<{y?: number}> = ({y = 1250}) => <g>
  <g filter="url(#emb)">
    <rect x={-40} y={y} width={1160} height={44} rx={6} fill={C.ivory} />
    <rect x={-40} y={y + 44} width={1160} height={260} fill={C.frost} />
  </g>
  <rect x={-40} y={y + 44} width={1160} height={8} fill="url(#foil)" />
  <rect x={-40} y={y + 120} width={1160} height={5} fill={C.frostDeep} opacity={0.6} />
</g>;

/** near plane: out-of-focus tinsel garland + card rack edge */
export const NearRack: React.FC<{x: number; y?: number}> = ({x, y = 1500}) => <g transform={`translate(${x} ${y})`} filter="url(#blurNear)" opacity={0.55}>
  <rect x={-18} y={-760} width={36} height={900} fill={C.plum} />
  {[-150, -60, 40, 130].map((dx, i) => <rect key={i} x={dx} y={-640 + i * 40} width={80} height={120} rx={4} fill={[C.pep, C.frost, C.pist, C.gold][i]} />)}
</g>;

// ---------------------------------------------------------------------------------------- people
export type Mouth = 'flat' | 'smirk' | 'o' | 'laugh' | 'smile' | 'gulp' | 'grit' | 'soft';
export type Pose = {look: [number, number]; brow: number; worry: number; mouth: Mouth; happy: boolean; sweat: number; gulp: number; tilt: number; bob: number; sq: number; blink: number; flush: number; cap?: number};

const MouthShape: React.FC<{m: Mouth}> = ({m}) => {
  const st = {fill: 'none', stroke: C.plum, strokeWidth: 7, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  switch (m) {
    case 'flat': return <path d="M -24 0 L 24 0" {...st} />;
    case 'smirk': return <path d="M -26 6 Q 6 10 32 -12" {...st} />;
    case 'o': return <ellipse cx={0} cy={6} rx={15} ry={20} fill="#5A1E3A" />;
    case 'smile': return <path d="M -36 -4 Q 0 34 36 -4" {...st} />;
    case 'soft': return <path d="M -22 2 Q 0 14 22 2" {...st} />;
    case 'gulp': return <path d="M -26 6 Q -13 -8 0 6 Q 13 20 26 6" {...st} />;
    case 'grit': return <g><rect x={-32} y={-10} width={64} height={26} rx={8} fill="#fff" /><path d="M -10 -10 L -10 16 M 10 -10 L 10 16" stroke={C.plum} strokeWidth={3} /></g>;
    case 'laugh': return <g><path d="M -44 -8 Q 0 -10 44 -8 Q 38 46 0 46 Q -38 46 -44 -8 Z" fill="#5A1E3A" /><ellipse cx={0} cy={34} rx={20} ry={11} fill="#F27B7B" /></g>;
  }
};

/** tiny cream reindeer for the knit */
const Deer: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = C.ivory}) => <g transform={`translate(${x} ${y}) scale(${s})`} fill={c} stroke={c}>
  <ellipse cx={0} cy={0} rx={26} ry={14} stroke="none" />
  <path d="M -16 8 L -16 28 M -6 10 L -6 28 M 8 10 L 8 28 M 18 8 L 18 28" strokeWidth={5} strokeLinecap="round" />
  <path d="M 18 -6 L 30 -26" strokeWidth={7} strokeLinecap="round" />
  <ellipse cx={34} cy={-30} rx={11} ry={9} stroke="none" />
  <path d="M 30 -38 L 26 -52 M 36 -38 L 42 -52 M 26 -46 L 18 -46 M 42 -46 L 50 -48" strokeWidth={3.5} fill="none" strokeLinecap="round" />
</g>;

export const Person: React.FC<{who: 'him' | 'her' | 'clerk'; x: number; y: number; s?: number; pose: Pose; part?: 'all' | 'body' | 'head'}> = ({who, x, y, s = 1, pose, part = 'all'}) => {
  const showBody = part !== 'head', showHead = part !== 'body';
  const him = who === 'him', clerk = who === 'clerk';
  const skin = him ? C.skinHim : clerk ? C.skinClerk : C.skinHer;
  const earC = him ? mixc(skin, C.flush, pose.flush) : skin;
  const [lx, ly] = pose.look;
  return <g transform={`translate(${x} ${y + pose.bob}) scale(${s / Math.sqrt(pose.sq)} ${s * pose.sq})`}>
    {showBody && him && <g filter="url(#emb)">
      <clipPath id="himTorso"><path d="M -240 270 L -240 120 Q -236 -10 -100 -34 L 100 -34 Q 236 -10 240 120 L 240 270 Z" /></clipPath>
      <path d="M -240 270 L -240 120 Q -236 -10 -100 -34 L 100 -34 Q 236 -10 240 120 L 240 270 Z" fill={C.red} />
      <g clipPath="url(#himTorso)">
        <rect x={-260} y={10} width={520} height={48} fill={C.ivory} />
        {Array.from({length: 14}, (_, i) => <path key={i} d={`M ${-250 + i * 38} 58 L ${-231 + i * 38} 12 L ${-212 + i * 38} 58 Z`} fill={C.red} />)}
        <rect x={-260} y={118} width={520} height={10} fill={C.ivory} />
        {[-175, -60, 60, 175].map((xx, i) => <Deer key={i} x={xx} y={188} s={1.15} />)}
        {[-118, 0, 118, -232, 232].map((xx, i) => <circle key={i} cx={xx} cy={142} r={5} fill={C.ivory} />)}
        <rect x={-260} y={246} width={520} height={30} fill={C.redDeep} />
      </g>
      <path d="M -112 -30 Q 0 24 112 -30 L 96 -52 Q 0 -4 -96 -52 Z" fill={C.ivoryDeep} />
    </g>}
    {showBody && !him && !clerk && <g filter="url(#emb)">
      <path d="M -230 270 L -230 120 Q -226 -8 -96 -32 L 96 -32 Q 226 -8 230 120 L 230 270 Z" fill={C.mustard} />
      <path d="M 0 -20 L 0 270" stroke={C.mustardDeep} strokeWidth={7} />
      <ellipse cx={0} cy={-26} rx={124} ry={46} fill={C.mustardDeep} />
      <path d="M -88 -30 Q 0 -4 88 -30" fill="none" stroke={C.mustard} strokeWidth={8} opacity={0.7} />
      {[70, 140, 210].map((yy) => <g key={yy}>
        {[-1, 1].map((sd) => <path key={sd} d={`M ${sd * 8} ${yy} q ${sd * 22} -18 ${sd * 44} 0`} stroke="#6B4A22" strokeWidth={6} fill="none" strokeLinecap="round" />)}
        <rect x={-34} y={yy - 12} width={68} height={24} rx={12} fill={C.ivory} /><path d="M -10 " />
      </g>)}
    </g>}
    {showBody && clerk && <g filter="url(#emb)">
      <path d="M -220 270 L -220 120 Q -216 -8 -94 -32 L 94 -32 Q 216 -8 220 120 L 220 270 Z" fill={C.frost} />
      <path d="M -150 -10 L -190 270 L 190 270 L 150 -10 L 80 -26 L 0 50 L -80 -26 Z" fill={C.teal} />
      <rect x={-60} y={120} width={120} height={70} rx={8} fill={C.tealDeep} />
    </g>}
    {showHead && <g transform={`rotate(${pose.tilt} 0 -40)`}>
      {!him && !clerk && <g filter="url(#embS)"><ellipse cx={0} cy={-205} rx={140} ry={150} fill={C.hairHer} /></g>}
      <rect x={-42} y={-80} width={84} height={64} fill={skin} />
      <ellipse cx={0} cy={-34 + pose.gulp * 14} rx={20} ry={10 + pose.gulp * 8} fill={mixc(skin, '#000000', 0.12)} opacity={0.35 + pose.gulp * 0.5} />
      {[-1, 1].map((sd) => <g key={sd}>
        <ellipse cx={sd * 126} cy={-166} rx={24} ry={36} fill={earC} />
        {pose.flush > 0.3 && him && <ellipse cx={sd * 126} cy={-166} rx={11} ry={20} fill={C.flush} opacity={pose.flush * 0.7} />}
      </g>)}
      <g filter="url(#embS)"><ellipse cx={0} cy={-178} rx={126} ry={140} fill={skin} /></g>
      <ellipse cx={-64} cy={-120} rx={26} ry={18} fill={C.flush} opacity={pose.flush * 0.55 + 0.1} />
      <ellipse cx={64} cy={-120} rx={26} ry={18} fill={C.flush} opacity={pose.flush * 0.55 + 0.1} />
      {him && <g filter="url(#embS)">
        <path d="M -128 -196 L -150 -262 L -110 -246 L -108 -330 L -60 -280 L -40 -366 L 0 -296 L 40 -372 L 60 -300 L 110 -340 L 112 -262 L 150 -270 L 128 -196 C 110 -250 40 -266 -10 -258 C -62 -262 -110 -246 -128 -196 Z" fill={C.hairHim} />
        <path d="M 30 -300 L 70 -400 L 84 -290" fill={C.hairHim} />
      </g>}
      {!him && !clerk && <g>
        <g filter="url(#embS)">
          <circle cx={0} cy={-352} r={58} fill={C.hairHer} />
          <path d="M -128 -180 C -140 -300 -50 -318 0 -310 C 50 -318 140 -300 128 -180 C 100 -240 50 -250 0 -246 C -50 -250 -100 -240 -128 -180 Z" fill={C.hairHer} />
        </g>
        {/* coral earmuffs: band over the crown + pads */}
        <path d="M -142 -176 C -150 -330 150 -330 142 -176" fill="none" stroke={C.coral} strokeWidth={16} strokeLinecap="round" />
        {[-1, 1].map((sd) => <g key={sd} filter="url(#embS)"><circle cx={sd * 142} cy={-170} r={46} fill={C.coral} /><circle cx={sd * 142} cy={-170} r={30} fill="#FFB0A4" /></g>)}
        {/* side braid */}
        <g filter="url(#embS)">{Array.from({length: 6}, (_, i) => <ellipse key={i} cx={108 + i * 5} cy={-120 + i * 44} rx={20 - i * 1.5} ry={26} fill={i % 2 ? '#2C1722' : C.hairHer} transform={`rotate(${-8 + i * 3} ${108 + i * 5} ${-120 + i * 44})`} />)}
          <circle cx={134} cy={110} r={10} fill={C.pep} /></g>
      </g>}
      {clerk && <g filter="url(#embS)"><path d="M -124 -196 C -134 -300 -50 -318 0 -314 C 50 -318 134 -300 124 -196 C 100 -250 50 -262 0 -260 C -50 -262 -100 -250 -124 -196 Z" fill="#8E93A3" /></g>}
      {[-1, 1].map((sd) => <g key={sd} transform={`translate(${sd * 50} -176)`}>
        {pose.happy ? <path d="M -28 8 Q 0 -28 28 8" fill="none" stroke={C.plum} strokeWidth={9} strokeLinecap="round" /> : <g transform={`scale(1 ${1 - pose.blink * 0.92})`}>
          <ellipse cx={0} cy={0} rx={30} ry={37} fill="#fff" />
          <circle cx={lx * 12} cy={ly * 13} r={16} fill={C.plum} />
          <circle cx={lx * 12 + 5} cy={ly * 13 - 6} r={5} fill="#fff" />
          {clerk && <path d="M -32 -42 L 32 -42 L 32 -6 L -32 -6 Z" fill={skin} />}
        </g>}
        <path d={`M -30 ${-58 - pose.brow * 16 + sd * pose.worry * 10} L 30 ${-58 - pose.brow * 16 - sd * pose.worry * 10}`} fill="none" stroke={him ? C.hairHim : C.plum} strokeWidth={him ? 13 : 10} strokeLinecap="round" />
      </g>)}
      <path d="M -8 -150 Q 0 -132 12 -146" fill="none" stroke={C.plum} strokeWidth={5} strokeLinecap="round" opacity={0.5} />
      {clerk && <path d="M -52 -108 Q -26 -124 0 -112 Q 26 -124 52 -108 Q 26 -100 0 -102 Q -26 -100 -52 -108 Z" fill="#6E7384" />}
      <g transform={`translate(0 ${clerk ? -66 : -92})`}>
        <MouthShape m={pose.mouth} />
        {him && (pose.cap ?? 0) > 0.5 && <g transform="rotate(-6)" filter="url(#embS)"><rect x={-46} y={-12} width={92} height={24} rx={9} fill={C.plum} /><rect x={22} y={-12} width={9} height={24} fill="url(#foil)" /><rect x={-40} y={-8} width={50} height={5} rx={2} fill="#fff" opacity={0.35} /></g>}
      </g>
      {pose.sweat > 0.02 && <g transform={`translate(${him ? 118 : -118} ${-290 + pose.sweat * 70}) scale(${0.5 + pose.sweat * 0.6})`} opacity={clamp(pose.sweat * 2)}>
        <path d="M 0 -34 Q 26 8 0 26 Q -26 8 0 -34 Z" fill="#9FDCF7" /><path d="M -6 -4 Q -10 8 -2 14" stroke="#fff" strokeWidth={4} fill="none" strokeLinecap="round" />
      </g>}
    </g>}
  </g>;
};

/** knit / coat sleeve + hand */
export const Arm: React.FC<{who: 'him' | 'her' | 'clerk'; sx: number; sy: number; hx: number; hy: number; w?: number}> = ({who, sx, sy, hx, hy, w = 96}) => {
  const skin = who === 'him' ? C.skinHim : who === 'her' ? C.skinHer : C.skinClerk;
  const sleeve = who === 'him' ? C.red : who === 'her' ? C.mustard : C.teal;
  const cuff = who === 'him' ? C.ivory : who === 'her' ? C.mustardDeep : C.tealDeep;
  const mx = (sx + hx) / 2 + (hx > sx ? 24 : -24), my = (sy + hy) / 2 + 30;
  const d = `M ${sx} ${sy} Q ${mx} ${my} ${hx} ${hy}`;
  const ang = Math.atan2(hy - my, hx - mx) * 180 / Math.PI;
  return <g filter="url(#embS)">
    <path d={d} fill="none" stroke={sleeve} strokeWidth={w} strokeLinecap="round" />
    <g transform={`translate(${hx} ${hy}) rotate(${ang})`}><rect x={-w * 0.32} y={-w / 2} width={w * 0.2} height={w} rx={8} fill={cuff} transform="translate(-28 0)" /></g>
    <circle cx={hx} cy={hy} r={46} fill={skin} />
    {[-16, 0, 16].map((xx, i) => <path key={i} d={`M ${hx + xx} ${hy - 14} q 4 -22 0 -30`} fill="none" stroke={C.plum} strokeWidth={4} opacity={0.2} strokeLinecap="round" />)}
  </g>;
};

// ---------------------------------------------------------------------------------------- phone (generic glowing profile card, no UI)
export const Phone: React.FC<{x: number; y: number; rot?: number; scale?: number; lit?: number; p?: number; dir?: number; thumb?: number; caseColor?: string; id: string; skin?: string; halo?: number}> = ({x, y, rot = 0, scale = 1, lit = 1, p = 0, dir = 1, thumb = 1, caseColor = '#3A1D5C', id, skin = C.skinHim, halo = 1}) => {
  const off = dir * p * 130, rr = dir * p * 18;
  return <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`}>
    <ellipse cx={0} cy={0} rx={400} ry={400} fill="url(#haloPhone)" opacity={lit * halo} />
    <g filter="url(#embS)"><rect x={-80} y={-146} width={160} height={292} rx={30} fill={caseColor} /></g>
    <clipPath id={`scr${id}`}><rect x={-66} y={-132} width={132} height={264} rx={20} /></clipPath>
    <g clipPath={`url(#scr${id})`}>
      <rect x={-66} y={-132} width={132} height={264} fill={lit > 0.3 ? 'url(#scr)' : '#4A3A6A'} opacity={0.4 + 0.6 * lit} />
      <g transform={`scale(${0.92 + 0.08 * p})`}><rect x={-48} y={-88} width={96} height={176} rx={14} fill="#FFF0F4" /><circle cx={0} cy={-38} r={28} fill="#FFB8C8" /><rect x={-34} y={14} width={68} height={10} rx={5} fill="#FFC9D6" /><rect x={-34} y={34} width={44} height={10} rx={5} fill="#FFDCE5" /></g>
      <g transform={`translate(${off} ${p * -10}) rotate(${rr} 0 90)`} opacity={1 - p * 0.5}>
        <rect x={-48} y={-90} width={96} height={176} rx={14} fill="#fff" />
        <circle cx={0} cy={-40} r={30} fill="#FF9FB6" /><circle cx={0} cy={-48} r={11} fill="#fff" /><path d="M -22 -24 Q 0 -6 22 -24" fill="#fff" />
        <rect x={-34} y={12} width={68} height={10} rx={5} fill="#FFB8C8" /><rect x={-34} y={32} width={46} height={10} rx={5} fill="#FFD3DE" /><rect x={-34} y={52} width={56} height={10} rx={5} fill="#FFD3DE" />
      </g>
    </g>
    <path d="M 36 -118 L 36 80" stroke="#fff" strokeWidth={7} opacity={0.25 * lit} strokeLinecap="round" />
    {thumb > 0.01 && <g transform={`translate(${off * 0.5 + 6} ${52 + p * -10})`} opacity={thumb}><ellipse cx={0} cy={0} rx={22} ry={34} fill={skin} transform="rotate(-14)" filter="url(#embS)" /></g>}
  </g>;
};

// ---------------------------------------------------------------------------------------- cards, seal, pens
/** scalloped gold foil seal with BLANK / INSIDE */
export const Seal: React.FC<{x: number; y: number; r?: number; rot?: number; k?: number; pulse?: number; halo?: boolean}> = ({x, y, r = 130, rot = -8, k = 0, pulse = 0, halo = false}) => {
  const n = 22;
  const pts = Array.from({length: n * 2}, (_, i) => { const a = (i / (n * 2)) * Math.PI * 2, rr = i % 2 ? r * 0.93 : r; return `${Math.cos(a) * rr},${Math.sin(a) * rr}`; }).join(' ');
  const fs = Math.round(r * 0.38);
  return <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${1 + 0.03 * pulse})`}>
    {halo && <ellipse cx={0} cy={0} rx={r * 2.6} ry={r * 2.1} fill="url(#haloGold)" opacity={0.85} />}
    <g filter="url(#emb)"><polygon points={pts} fill="url(#foil)" /></g>
    <clipPath id={`sealc${Math.round(x)}`}><polygon points={pts} /></clipPath>
    <circle cx={0} cy={0} r={r * 0.82} fill="none" stroke={C.goldLite} strokeWidth={4} opacity={0.9} />
    <circle cx={0} cy={0} r={r * 0.76} fill="none" stroke={C.goldDeep} strokeWidth={2} opacity={0.7} />
    <text x={0} y={-fs * 0.1} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={fs} fill={C.plum} letterSpacing={2}>BLANK</text>
    <text x={0} y={fs * 0.95} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={fs} fill={C.plum} letterSpacing={2}>INSIDE</text>
    <Glint clip={`sealc${Math.round(x)}`} k={k} w={r * 2} h={r * 2} />
  </g>;
};

/** an open card: left panel + right panel (blank unless children), gutter shading, deckled paper */
export const OpenCard: React.FC<{w?: number; h?: number; rot?: number; glow?: number; seal?: boolean; sealK?: number; paper?: string; children?: React.ReactNode; pulse?: number; rim?: boolean}> = ({w = 720, h = 350, rot = 0, glow = 1, seal = true, sealK = 0, paper = C.ivory, children, pulse = 0, rim = false}) => <g transform={`rotate(${rot})`}>
  {glow > 0 && <ellipse cx={0} cy={0} rx={w * 0.95} ry={h * 1.15} fill="url(#haloGold)" opacity={glow * 0.9} />}
  {rim && <g filter="url(#emb)"><rect x={-w / 2 - 22} y={-h / 2 - 34} width={w + 44} height={h + 34} rx={10} fill="url(#foil)" /></g>}
  <g filter="url(#deck)">
    <rect x={-w / 2} y={-h / 2} width={w / 2 - 2} height={h} fill={paper} />
    <rect x={2} y={-h / 2} width={w / 2 - 2} height={h} fill={mixc(paper, '#FFFFFF', 0.45)} />
  </g>
  <rect x={-w / 2 + 14} y={-h / 2 + 14} width={w / 2 - 30} height={h - 28} fill="none" stroke={C.gold} strokeWidth={3} opacity={0.55} />
  <rect x={16} y={-h / 2 + 14} width={w / 2 - 30} height={h - 28} fill="none" stroke={C.gold} strokeWidth={3} opacity={0.55} />
  <rect x={-28} y={-h / 2} width={56} height={h} fill="url(#gutter)" />
  {seal && <Seal x={-w / 4 - 4} y={0} r={Math.min(130, h * 0.37)} k={sealK} pulse={pulse} />}
  {children}
</g>;

/** whole-frame card panel (the blank right panel), ~800 px wide */
export const Panel: React.FC<{w?: number; h?: number; rot?: number; paper?: string; children?: React.ReactNode}> = ({w = 800, h = 700, rot = 0, paper = C.ivory, children}) => <g transform={`rotate(${rot})`}>
  <ellipse cx={0} cy={0} rx={w * 0.8} ry={h * 0.75} fill="url(#haloGold)" opacity={0.5} />
  <g filter="url(#deck)"><rect x={-w / 2} y={-h / 2} width={w} height={h} fill={paper} /></g>
  <rect x={-w / 2 + 22} y={-h / 2 + 22} width={w - 44} height={h - 44} fill="none" stroke={C.gold} strokeWidth={4} opacity={0.6} />
  <rect x={-w / 2} y={-h / 2} width={14} height={h} fill="url(#gutter)" opacity={0.6} />
  {children}
</g>;

/** a pen / marker (tip at origin, body goes down-right, rotated by tilt) */
export const PenSprite: React.FC<{color: string; sleeve: string; skin: string; cuff?: string; jit?: number; tilt?: number; hand?: boolean; len?: number; gold?: boolean}> = ({color, sleeve, skin, cuff = C.ivory, jit = 0, tilt = -24, hand = true, len = 270, gold = false}) => <g transform={`translate(${jit} 0) rotate(${tilt})`}>
  {hand && <g filter="url(#embS)"><path d={`M 0 ${len - 20} L 0 ${len + 420}`} stroke={sleeve} strokeWidth={102} strokeLinecap="butt" /><rect x={-51} y={len + 30} width={102} height={36} fill={cuff} /></g>}
  <g filter="url(#embS)">
    <rect x={-13} y={30} width={26} height={len} rx={10} fill={color} />
    <rect x={-6} y={46} width={7} height={len * 0.55} rx={3} fill="#fff" opacity={0.35} />
    <path d="M -13 30 L 0 0 L 13 30 Z" fill="#E8DDF0" />
    {gold && <rect x={-15} y={70} width={30} height={10} fill="url(#foil)" />}
  </g>
  {hand && <circle cx={0} cy={len - 34} r={50} fill={skin} filter="url(#embS)" />}
</g>;

/** handwritten text that reveals left to right with the pen riding the edge */
export const InkText: React.FC<{txt: string; x: number; y: number; size: number; color: string; p: number; id: string; font?: string; rot?: number; sleeve: string; skin: string; cuff?: string; jit?: number; penColor?: string; weight?: number; pen?: boolean}> = ({txt, x, y, size, color, p, id, font = MARKER, rot = 0, sleeve, skin, cuff, jit = 0, penColor, weight = 400, pen = true}) => {
  const w = textW(txt, `${weight} ${size}px ${font}`);
  const q = clamp(p);
  if (q <= 0) return null;
  const tx = -w / 2 + w * q;
  return <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <clipPath id={`pt${id}`}><rect x={-w / 2 - 20} y={-size * 1.1} width={(w + 40) * q} height={size * 1.8} /></clipPath>
    <text x={-w / 2} y={0} fontFamily={font} fontWeight={weight} fontSize={size} fill={color} clipPath={`url(#pt${id})`}>{txt}</text>
    {pen && q < 1 && <g transform={`translate(${tx + 6} ${-size * 0.12 + Math.sin(q * 60) * 3})`}><PenSprite color={penColor ?? color} sleeve={sleeve} skin={skin} cuff={cuff} jit={jit} tilt={-24} /></g>}
  </g>;
};

/** fit a handwritten line into a width (size never below min) */
export const fitSize = (txt: string, font: string, weight: number, maxW: number, size: number, min = 96) => { let s = size; while (s > min && textW(txt, `${weight} ${s}px ${font}`) > maxW) s -= 2; return s; };

// ---------------------------------------------------------------------------------------- strips
export const Strip: React.FC<{text: string; y: number; age: number; out?: number; size?: number; maxW?: number; hot?: boolean; glintK?: number}> = ({text, y, age, out = 0, size = 56, maxW = 1000, hot = false, glintK = 0}) => {
  const font = (s: number) => `900 ${s}px ${SANS}`;
  const inner = maxW - 96;
  const width = (ls: string[], s: number) => Math.max(...ls.map((l) => textW(l, font(s))));
  let lines = [text];
  let s = size;
  if (width(lines, s) > inner) {
    const ws = text.split(' ');
    let best = Infinity;
    for (let i = 1; i < ws.length; i++) {
      const ls = [ws.slice(0, i).join(' '), ws.slice(i).join(' ')];
      const w = width(ls, s);
      if (w < best) { best = w; lines = ls; }
    }
    while (s > 44 && width(lines, s) > inner) s -= 2;
  }
  const lh = s * 1.16, h = lines.length * lh + 46, w = Math.min(maxW, width(lines, s) + 96);
  if (y < 600) y = Math.max(y, 290 + h / 2);
  const pop = smooth(age, 0, 0.1) * (1 + 0.05 * Math.sin(clamp(age / 0.32) * Math.PI));
  const x0 = 540 - w / 2, y0 = y - h / 2;
  const cid = `stripc${Math.round(y)}`;
  return <g opacity={1 - out} transform={`translate(540 ${y - out * 14}) scale(${pop}) translate(-540 ${-y})`}>
    <g filter="url(#deck)"><rect x={x0} y={y0} width={w} height={h} rx={16} fill={hot ? C.pep : C.ivory} /></g>
    {!hot && <rect x={x0 + 7} y={y0 + 7} width={w - 14} height={h - 14} rx={10} fill="none" stroke="url(#foil)" strokeWidth={7} />}
    {hot && <rect x={x0 + 7} y={y0 + 7} width={w - 14} height={h - 14} rx={10} fill="none" stroke="url(#foil)" strokeWidth={6} />}
    <circle cx={x0 + 30} cy={y} r={7} fill={C.plum} opacity={0.18} />
    <clipPath id={cid}><rect x={x0} y={y0} width={w} height={h} rx={16} /></clipPath>
    <g transform={`translate(${x0} ${y0})`}><Glint clip={cid} k={glintK} w={w} h={h} /></g>
    {lines.map((l, i) => <text key={i} x={540} y={y0 + 23 + lh * (i + 0.78)} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={s} fill={hot ? C.ivory : C.plum}>{l}</text>)}
  </g>;
};

// ---------------------------------------------------------------------------------------- the card fold
export const FOLD_DUR = 0.5;
/** draws the old frame as a card cover hinged at the left edge, swinging open over the new frame (k 0..1). */
export const FoldCover: React.FC<{k: number; old: React.ReactNode; fresh: React.ReactNode}> = ({k, old, fresh}) => {
  const e = smooth(k, 0, 1);
  const c = Math.cos(e * Math.PI / 2);   // cover width factor, 1 -> 0
  const edge = 1080 * c;
  return <g>
    {fresh}
    <rect x={edge} y={0} width={190 * (0.35 + 0.65 * c)} height={1920} fill="url(#foldSh)" opacity={0.9 * Math.sin(Math.PI * clamp(e * 1.0)) + 0.1} />
    <clipPath id="foldClip"><rect x={0} y={0} width={Math.max(1, edge)} height={1920} /></clipPath>
    <g clipPath="url(#foldClip)"><g transform={`scale(${c} 1)`}>{old}</g>
      <rect x={0} y={0} width={edge} height={1920} fill={C.plum} opacity={0.35 * (1 - c)} />
    </g>
    {/* foil glint along the leading edge */}
    <rect x={edge - 8} y={0} width={16} height={1920} fill="url(#foil)" opacity={Math.min(1, 1.4 * Math.sin(Math.PI * e) + 0.2)} />
    <g clipPath="url(#foldClip)"><rect x={edge - 70} y={0} width={70} height={1920} fill="#fff" opacity={0.5 * Math.sin(Math.PI * e)} /></g>
  </g>;
};

// ---------------------------------------------------------------------------------------- vote tiles + end card
const pop3 = (age: number) => { const k = clamp(age / 0.35); return k <= 0 ? 0.01 : Math.max(0.01, 1 + Math.sin(k * Math.PI * 1.5) * Math.exp(-k * 4.2) * 0.4 - Math.exp(-k * 9) * (1 - k)); };

export const VoteTile: React.FC<{letter: string; l1: string; l2: string; y: number; age: number; rot: number; id: string}> = ({letter, l1, l2, y, age, rot, id}) => {
  if (age < 0) return null;
  const k = clamp(age / 0.35);
  const x = 540 + (1 - Math.min(1, k * 1.4)) * 900;
  const W = 990, H = 230;
  const maxW = 440;
  const sz = Math.min(fitSize(l1, MARKER, 400, maxW, 64, 44), fitSize(l2, MARKER, 400, maxW, 64, 44));
  return <g transform={`translate(${x} ${y}) scale(${pop3(age)})`}>
    <OpenCard w={W} h={H} rot={rot} glow={0} seal={false}>
      <circle cx={-W / 4 - 4} cy={0} r={84} fill="url(#foil)" filter="url(#emb)" />
      <circle cx={-W / 4 - 4} cy={0} r={70} fill="none" stroke={C.goldLite} strokeWidth={3} />
      <text x={-W / 4 - 4} y={46} textAnchor="middle" fontFamily={ANTON} fontSize={124} fill={C.plum}>{letter}</text>
      <InkText txt={l1} x={W / 4 + 4} y={-12} size={sz} color={C.plum} p={(age - 0.05) / 0.2} id={`${id}1`} sleeve={C.red} skin={C.skinHim} pen={false} />
      <InkText txt={l2} x={W / 4 + 4} y={58} size={sz} color={C.plum} p={(age - 0.15) / 0.2} id={`${id}2`} sleeve={C.red} skin={C.skinHim} pen={false} />
    </OpenCard>
  </g>;
};

export const EndCard: React.FC<{a: number; t: number; soft: number; glintK?: number}> = ({a, t, soft, glintK = 0}) => {
  const pop = (d: number) => { const k = clamp((a - d) / 0.3); return k <= 0 ? 0 : 1 + Math.sin(k * Math.PI * 1.5) * Math.exp(-k * 4.2) * 0.4 - Math.exp(-k * 9) * (1 - k); };
  const pillT = 'part 2 · A or B';
  const pw = textW(pillT, `900 62px ${SANS}`) + 96;
  const l1 = 'tired of swiping?', l2 = 'noswipe.app · link in bio';
  const sw = Math.max(textW(l1, `800 46px ${SANS}`), textW(l2, `800 46px ${SANS}`)) + 90;
  return <g>
    <Far t={t} dim={0.25} />
    <g transform={`translate(540 560) scale(${pop(0)})`}>
      <OpenCard w={900} h={340} rot={-1.5} glow={0.8} seal={false}>
        <text x={0} y={44} textAnchor="middle" fontFamily={ANTON} fontSize={126} fill={C.plum} letterSpacing={2}>inside is blank</text>
      </OpenCard>
      <Seal x={400} y={150} r={86} rot={10} k={glintK} />
    </g>
    <g transform={`translate(540 850) scale(${pop(0.2)})`}>
      <g filter="url(#deck)"><rect x={-pw / 2} y={-54} width={pw} height={108} rx={20} fill={C.ivory} /></g>
      <rect x={-pw / 2 + 7} y={-47} width={pw - 14} height={94} rx={14} fill="none" stroke="url(#foil)" strokeWidth={6} />
      <text x={0} y={22} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={62} fill={C.plum}>{pillT}</text>
    </g>
    <g opacity={soft}>
      <rect x={540 - sw / 2} y={930} width={sw} height={150} rx={42} fill={C.plum} opacity={0.88} filter="url(#embS)" />
      <rect x={540 - sw / 2 + 6} y={936} width={sw - 12} height={138} rx={36} fill="none" stroke="url(#foil)" strokeWidth={4} />
      <text x={540} y={992} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={46} fill={C.ivory}>{l1}</text>
      <text x={540} y={1050} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={46} fill={C.ivory}>{l2}</text>
    </g>
  </g>;
};

export const Burst: React.FC<{x: number; y: number; k: number}> = ({x, y, k}) => {
  const sp = k <= 0 ? 0 : 1 + Math.sin(clamp(k) * Math.PI * 1.5) * Math.exp(-clamp(k) * 4.2) * 0.45;
  const pts = Array.from({length: 16}, (_, i) => { const a = (i / 16) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 46 : 78; return `${Math.cos(a) * r},${Math.sin(a) * r}`; }).join(' ');
  return <g transform={`translate(${x} ${y}) scale(${sp}) rotate(8)`}>
    <g filter="url(#emb)"><polygon points={pts} fill={C.pep} /></g>
    <text x={0} y={34} textAnchor="middle" fontFamily={ANTON} fontSize={92} fill={C.ivory}>!</text>
  </g>;
};

/** marker cap */
export const Cap: React.FC<{x: number; y: number; rot: number}> = ({x, y, rot}) => <g transform={`translate(${x} ${y}) rotate(${rot})`} filter="url(#embS)">
  <rect x={-46} y={-12} width={92} height={24} rx={9} fill={C.plum} /><rect x={22} y={-12} width={9} height={24} fill="url(#foil)" />
</g>;

export {lerp};
