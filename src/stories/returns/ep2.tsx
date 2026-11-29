import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, lerp, smooth} from '../../lib/motion';
import {MotionBlurWhen} from '../../lib/shots';
import {
  AcceptedStamp, ANTON, Arm, Barrier, BEAM_DUR, Beam, Burst, C, Chain, COUR, Defs, EndCard, Far, GiftBox, PaddleCard, PEN, PenSprite, PenText, Person, Phone, Pose, ReturnsSign,
  SANS, ShirtBag, Slip, SizeTag, Strip, TakeBadge, VoidStamp, VoteSlip, planeT, textW,
} from './world';
import type {Mouth} from './world';
import spec from '../../../specs/stories/returns-ep2.json';

// Reason for Return, part 2 "One line". Silent. Frame 1 fully drawn: ONE strip (hook), two big faces, BOTH phones lit mid-swipe (sharp, big,
// at the frame edges), the big yellow return slip between them. Take 1 (his safe line) fails: the clerk fetches the same shirt one size up.
// VOID stamp + the scanner beam running backwards = rewind, TAKE 2 badge. Take 2: the honest line, she writes back, ACCEPTED. Cliff: two cards.

export const RETURNS2_FPS = 60;
export const RETURNS2_FRAMES = Math.round(spec.duration * RETURNS2_FPS);
export type Hook = 'a' | 'b';
const B = spec.beats;
const WIPE_AT = B.beamWipe;
const VOTE_AT = WIPE_AT + BEAM_DUR;
const VOID_AT = B.voidStamp, REW_AT = B.beamBack, REW_END = REW_AT + BEAM_DUR;

type KF = number[];
const kf = (keys: KF[], t: number): number[] => {
  if (t <= keys[0][0]) return keys[0].slice(1);
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i][0]) { const a = keys[i - 1], b = keys[i], k = smooth(t, a[0], b[0]); return a.slice(1).map((v, j) => lerp(v, b[j + 1], k)); }
  }
  return keys[keys.length - 1].slice(1);
};
const keyAt = <T,>(list: [number, T][], t: number): T => { let v = list[0][1]; for (const [a, b] of list) if (t >= a) v = b; return v; };
const wp = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const pulse = (t: number, a: number, b: number) => Math.sin(wp(t, a, b) * Math.PI);
const blinkAt = (t: number, seed: number) => { const ph = (t + seed) % 3.7; return ph < 0.14 ? Math.sin((ph / 0.14) * Math.PI) : 0; };

// ------------------------------------------------------------------------------------------ shots
type ShotId = 'D' | 'C' | 'S' | 'K' | 'T' | 'F' | 'RW' | 'O' | 'CL' | 'TH' | 'CC' | 'vote' | 'end';
const SHOTS: [number, ShotId][] = [[0, 'D'], [B.ctx, 'C'], [B.slipIn1, 'S'], [B.clerkTurn, 'K'], [B.shirtBack, 'T'], [9.4, 'F'], [VOID_AT, 'S'], [REW_AT, 'RW'], [B.slipIn2, 'S'], [B.herLean, 'O'], [B.herWrite1, 'S'],
  [B.clerkRead, 'CL'], [B.shared, 'TH'], [B.paDing, 'CC'], [VOTE_AT, 'vote'], [B.endcard, 'end']];
const shotAt = (t: number): ShotId => keyAt(SHOTS, t);
type SlipMode = 'a' | 'b' | 'hers';
const slipMode = (t: number): SlipMode => (t < 12 ? 'a' : t < 16.5 ? 'b' : 'hers');

// ------------------------------------------------------------------------------------------ poses
const HIM_X = 270, HER_X = 810, PY = 940, PS = 1.12;

const himLook = (t: number, hook: Hook): [number, number] => {
  if (t < 2.6) {
    const keys: KF[] = hook === 'a' ? [[0, 0.1, 0.85], [1.55, 0.1, 0.85], [1.75, 0.95, 0.1], [2.1, 0.95, 0.1], [2.3, 0.3, 0.9]]
      : [[0, 0.1, 0.85], [0.95, 0.1, 0.85], [1.1, 0.95, 0.15], [1.6, 0.95, 0.15], [1.8, 0.3, 0.9]];
    const [a, b] = kf(keys, t); return [a, b];
  }
  const [a, b] = kf([[2.6, 0.3, 0.9], [3.0, 0.3, 0.85], [3.6, 0.6, 0.5], [4.4, 0.3, 0.8], [9.4, 0.3, 0.8], [9.9, 0.2, 0.5], [10.5, 0.9, 0.2], [11.0, 0.9, 0.2], [16.1, 0.2, 0.9],
    [21.4, 0.9, 0.1], [22.0, 0.9, 0.1], [22.5, 0.3, 0.3], [23.0, 0.7, 0.3], [25.4, 0.7, 0.3]], t);
  return [a, b];
};
const herLook = (t: number, hook: Hook): [number, number] => {
  if (t < 2.6) {
    const keys: KF[] = hook === 'a' ? [[0, -0.1, 0.8], [0.4, -0.1, 0.8], [0.55, -0.6, 0.85], [2.1, -0.6, 0.85], [2.3, -0.5, 0.5]]
      : [[0, -0.1, 0.8], [0.4, -0.1, 0.8], [0.55, -0.95, 0.6], [1.5, -0.95, 0.6], [1.7, -0.6, 0.85], [2.2, -0.6, 0.85], [2.4, -0.5, 0.5]];
    const [a, b] = kf(keys, t); return [a, b];
  }
  const [a, b] = kf([[2.6, -0.5, 0.5], [3.0, -0.7, 0.3], [4.4, -0.7, 0.3], [9.4, -0.9, 0.4], [11.0, -0.9, 0.4], [16.1, -0.6, 0.85], [16.9, -0.5, 0.85], [21.4, -0.9, 0.1], [22.0, -0.9, 0.1], [22.6, -0.6, 0.3],
    [23.0, -0.6, 0.3], [25.4, -0.6, 0.3]], t);
  return [a, b];
};

const HIM_MOUTH: [number, Mouth][] = [[2.6, 'flat'], [3.8, 'gulp'], [4.2, 'flat'], [10.2, 'gulp'], [10.9, 'grit'], [16.1, 'soft'], [21.4, 'smile'], [22.6, 'soft'], [23.0, 'flat'], [24.2, 'gulp'], [24.9, 'grit']];
const HER_MOUTH: [number, Mouth][] = [[2.6, 'soft'], [3.4, 'smirk'], [11.0, 'smile'], [16.1, 'soft'], [21.4, 'smile'], [22.6, 'soft'], [23.0, 'smirk']];

const himPose = (t: number, hook: Hook): Pose => {
  const breath = 1 + 0.014 * Math.sin(t * 2.3);
  let mouth: Mouth = t < 2.6 ? (hook === 'a' ? (t >= 1.75 ? 'soft' : 'flat') : t >= 1.1 && t < 1.7 ? 'grit' : t >= 1.8 ? 'soft' : 'flat') : keyAt(HIM_MOUTH, t);
  let sq = breath, bob = 0, tilt = Math.sin(t * 0.9) * 1.1, sweat = 0, brow = 0.1;
  let flush = 0.2 + 0.5 * smooth(t, 0.9, 1.8);
  if (hook === 'b' && t < 3) {
    sq += 0.07 * Math.sin(wp(t, 1.1, 1.35) * Math.PI);
    bob -= 20 * pulse(t, 1.1, 1.45);
    sweat = smooth(t, 1.2, 1.5) * (1 - smooth(t, 2.6, 3.0)) * 0.95;
    brow += 0.9 * (t > 1.1 && t < 1.7 ? 1 : 0);
    flush = Math.max(flush, smooth(t, 1.1, 1.6) * 0.8);
  }
  if (hook === 'a' && t > 1.75 && t < 2.4) brow += 0.5;
  if (t >= 3) flush = 0.6;
  if (t >= 3.4 && t < 4.4) sweat = 0.5 * pulse(t, 3.4, 4.4);
  if (t >= 10.2 && t < 11.0) { sweat = smooth(t, 10.2, 10.4) * 0.95; brow += 0.5; bob -= Math.abs(Math.sin((t - 10.2) * 14)) * 12 * (t < 10.7 ? 1 : 0); }
  if (t >= 24.2 && t < 25.6) { sweat = smooth(t, 24.2, 24.5) * 0.85; brow += 0.5; }
  const g = Math.sin(wp(t, B.gulp1, B.gulp1 + 0.42) * Math.PI) + Math.sin(wp(t, B.gulp2, B.gulp2 + 0.42) * Math.PI) + (t > 3.85 && t < 4.2 ? Math.sin(wp(t, 3.85, 4.2) * Math.PI) : 0);
  if (t > B.gulp1 - 0.1 && t < B.gulp1 + 0.4) sq += 0.04 * Math.sin(wp(t, B.gulp1 - 0.1, B.gulp1 + 0.4) * Math.PI);
  if (t > B.gulp2 - 0.1 && t < B.gulp2 + 0.4) sq += 0.04 * Math.sin(wp(t, B.gulp2 - 0.1, B.gulp2 + 0.4) * Math.PI);
  return {look: himLook(t, hook), brow, worry: sweat * 0.8, mouth, happy: false, sweat, gulp: g, tilt, bob, sq, blink: blinkAt(t, 0.4), flush};
};
const herPose = (t: number, hook: Hook): Pose => {
  const breath = 1 + 0.014 * Math.sin(t * 2.0 + 1.3);
  const mouth: Mouth = t < 2.6 ? (hook === 'a' ? (t >= 0.9 ? 'soft' : 'flat') : t >= 1.5 ? 'smirk' : t >= 0.8 ? 'o' : 'flat') : keyAt(HER_MOUTH, t);
  let brow = 0.1 + (hook === 'b' && t < 2.1 ? 0.8 * pulse(t, 0.55, 1.4) : 0);
  if (t >= B.browHer && t < 11.0) brow += 0.9 * smooth(t, B.browHer, B.browHer + 0.2);
  if (t >= B.brow2 && t < 25.6) brow = 0.1 + 0.95 * smooth(t, B.brow2, B.brow2 + 0.2);
  return {look: herLook(t, hook), brow, worry: 0, mouth, happy: false, sweat: 0, gulp: 0, tilt: Math.sin(t * 0.8 + 2) * 1.2, bob: 0, sq: breath, blink: blinkAt(t, 1.9), flush: 0.15};
};
const clerkPose = (t: number, look: [number, number] = [0, 0.2], bob = 0, brow = 0): Pose => ({look, brow, worry: 0, mouth: 'flat', happy: false, sweat: 0, gulp: 0, tilt: 0, bob, sq: 1 + 0.01 * Math.sin(t * 2), blink: blinkAt(t, 0.9), flush: 0});

// ------------------------------------------------------------------------------------------ phones
const phoneSwipe = (ticks: number[], t: number, until: number) => {
  let idx = -1;
  for (let i = 0; i < ticks.length; i++) if (ticks[i] <= t && ticks[i] < until) idx = i;
  if (idx < 0) return {p: 0, dir: 1, on: false};
  const p = (t - ticks[idx]) / 0.26;
  if (p > 1) return {p: 0, dir: 1, on: false};
  return {p: clamp(p), dir: idx % 2 ? -1 : 1, on: true};
};
const HIM_TICKS = spec.audio.swipeTicks;
const HER_TICKS = [0.0, 0.3, 0.62, 0.9, 1.2, 1.5];

const himPhone = (t: number, hook: Hook) => {
  const sw = phoneSwipe(HIM_TICKS, t, hook === 'a' ? 1.7 : 1.05);
  let pos = {x: 140, y: 1030, rot: -8, s: 1.5, lit: 1};
  if (hook === 'b' && t > 1.1) { const k = smooth(t, 1.1, 1.45); pos = {x: lerp(140, 250, k), y: lerp(1030, 1300, k), rot: lerp(-8, 40, k), s: lerp(1.5, 1.0, k), lit: lerp(1, 0.6, k)}; }
  if (hook === 'a' && t > 1.7) { const k = smooth(t, 1.7, 2.3); pos = {x: lerp(140, 170, k), y: lerp(1030, 1090, k), rot: lerp(-8, -4, k), s: lerp(1.5, 1.35, k), lit: lerp(1, 0.7, k)}; }
  const dn = smooth(t, 2.4, 2.8);
  return {...pos, y: pos.y + dn * 900, p: sw.p, dir: sw.dir, thumb: sw.on ? 1 : 0, out: t > 2.85};
};
const herPhone = (t: number, hook: Hook) => {
  const sw = phoneSwipe(HER_TICKS, t, 0.45);
  let pos = {x: 940, y: 1030, rot: 8, s: 1.5, lit: 1};
  if (hook === 'a' && t > 1.0) { const k = smooth(t, 1.0, 1.4); pos = {x: lerp(940, 930, k), y: lerp(1030, 1290, k), rot: lerp(8, -30, k), s: lerp(1.5, 1.0, k), lit: 1}; }
  const dn = smooth(t, 2.55, 2.95);
  return {...pos, y: pos.y + dn * 900, p: sw.p, dir: sw.dir, thumb: sw.on ? 1 : 0, out: t > 3.0};
};

// ------------------------------------------------------------------------------------------ slip faces
const SlipHead: React.FC<{h: number; size?: number}> = ({h, size = 60}) => <text x={0} y={-h / 2 + 95} textAnchor="middle" fontFamily={COUR} fontWeight={700} fontSize={size} fill={C.ink}>REASON FOR RETURN:</text>;
const SlipBox: React.FC<{h: number; bh?: number; blank?: boolean}> = ({h, bh = 160, blank = true}) => <g>
  <rect x={-350} y={-h / 2 + 150} width={700} height={bh} rx={8} fill="#FFFBE0" stroke={C.ink} strokeWidth={6} />
  {blank && <text x={0} y={-h / 2 + 150 + bh / 2 + 28} textAnchor="middle" fontFamily={COUR} fontWeight={700} fontSize={72} fill={C.ink} opacity={0.55}>____</text>}
</g>;
const penDrop = (t: number) => {
  const d = smooth(t, 2.0, 2.15);
  const bounce = t > 2.15 ? Math.sin(wp(t, 2.15, 2.4) * Math.PI) * 6 * (1 - wp(t, 2.15, 2.4)) : 0;
  return {y: lerp(1128, 1172, d) - bounce, tilt: lerp(-30, -18, d)};
};

// ------------------------------------------------------------------------------------------ the two-shot (frame 1)
const TwoShot: React.FC<{t: number; hook: Hook}> = ({t, hook}) => {
  const z = 1 + 0.03 * clamp(t / 3.0);
  const cam = {x: 540, y: 960, z};
  const him = himPose(t, hook), her = herPose(t, hook);
  const hp = himPhone(t, hook), rp = herPhone(t, hook);
  const pd = penDrop(t);
  const lean = hook === 'a' ? smooth(t, 1.0, 1.4) * (1 - smooth(t, 2.3, 2.6)) : 0;
  const herPoseL: Pose = {...her, tilt: her.tilt - 5 * lean};
  const slipSway = Math.sin(t * 1.6) * 0.5;
  const penK = hook === 'a' ? smooth(t, 1.0, 1.35) * (1 - smooth(t, 2.4, 2.8)) : 0;
  return <g>
    <g transform={planeT(cam, 0.3)}><Far t={t} /></g>
    <g transform={planeT(cam, 0.55)}><ReturnsSign x={540} y={512} s={0.7} /></g>
    <g transform={planeT(cam, 0.9)}>
      <Person who="him" x={HIM_X} y={PY} s={PS} pose={him} part="body" />
      <Person who="her" x={HER_X - 26 * lean} y={PY} s={PS} pose={herPoseL} part="body" />
      <Barrier y={1215} />
      {/* his clear garment bag hangs in the gap between them, shirt visible */}
      <g transform="translate(540 582)"><path d="M 0 0 L 0 40" stroke={C.ink} strokeWidth={6} /><g transform="translate(0 150)"><ShirtBag x={0} y={0} s={0.56} swing={Math.sin(t * 2.2) * 1.5} /></g></g>
      {/* clipboard + slip (the biggest, brightest thing) */}
      <g transform="translate(540 1160) scale(1.1)">
        <rect x={-412} y={-250} width={824} height={600} rx={16} fill={C.ink} opacity={0.3} transform="translate(12 20)" filter="url(#blurSh)" />
        <rect x={-400} y={-240} width={800} height={580} rx={16} fill={C.tealDeep} stroke={C.ink} strokeWidth={8} />
        <rect x={-76} y={-264} width={152} height={50} rx={10} fill={C.steel} stroke={C.ink} strokeWidth={7} />
        <g transform={`translate(0 10) scale(0.96) rotate(${slipSway})`}>
          <Slip w={780} h={540} glow={0.95}>
            <text x={0} y={-270 + 92} textAnchor="middle" fontFamily={COUR} fontWeight={700} fontSize={64} fill={C.ink}>REASON FOR</text>
            <text x={0} y={-270 + 172} textAnchor="middle" fontFamily={COUR} fontWeight={700} fontSize={64} fill={C.ink}>RETURN: ____</text>
            <rect x={-330} y={-270 + 200} width={660} height={190} rx={8} fill="#FFFBE0" stroke={C.ink} strokeWidth={6} />
          </Slip>
        </g>
      </g>
      <Person who="him" x={HIM_X} y={PY} s={PS} pose={him} part="head" />
      <Person who="her" x={HER_X - 26 * lean} y={PY} s={PS} pose={herPoseL} part="head" />
      <Chain x1={235} y1={1280} x2={440} y2={pd.y + 150} sag={55} jit={0.02 * Math.sin(t * 5)} />
      <g transform={`translate(445 ${pd.y})`}><PenSprite color={C.ink} sleeve={C.parka} skin={C.skinHim} hand={false} tilt={pd.tilt} len={230} /></g>
      {penK > 0 && <g transform={`translate(${lerp(1000, 650, penK)} ${lerp(1600, 1150, penK) + Math.sin(t * 9) * 3})`}><PenSprite color={C.penTeal} sleeve={C.char} skin={C.skinHer} tilt={-22} len={200} /></g>}
      {/* arms + phones: sharp, big, at the frame edges */}
      <Arm who="him" sx={-20} sy={1700} hx={hp.x + 14} hy={hp.y + 150 * hp.s * (hp.rot > 20 ? 0.6 : 1)} w={80} />
      {!rp.out && <Arm who="her" sx={1100} sy={1700} hx={rp.x - 14} hy={rp.y + 150 * rp.s * (rp.rot < -20 ? 0.6 : 1)} w={80} />}
      {!hp.out && <Phone id="him" x={hp.x} y={hp.y} rot={hp.rot} scale={hp.s} lit={hp.lit} p={hp.p} dir={hp.dir} thumb={hp.thumb} skin={C.skinHim} halo={0.55} />}
      {!rp.out && <Phone id="her" x={rp.x} y={rp.y} rot={rp.rot} scale={rp.s} lit={rp.lit} p={rp.p} dir={rp.dir} thumb={rp.thumb} caseColor={C.coral} skin={C.skinHer} halo={0.55} />}
      {hook === 'b' && t >= 0.8 && t < 2.0 && <Burst x={975} y={555} k={wp(t, 0.8, 1.2)} />}
    </g>
  </g>;
};

// ------------------------------------------------------------------------------------------ counter (open / cards)
const CounterTop: React.FC = () => <g>
  <rect x={-40} y={1100} width={1160} height={60} fill={C.cream} stroke={C.ink} strokeWidth={8} />
  <rect x={-40} y={1160} width={1160} height={230} fill={C.teal} stroke={C.ink} strokeWidth={8} />
  <rect x={-40} y={1214} width={1160} height={22} fill={C.tagRed} />
</g>;

const Counter: React.FC<{t: number; hook: Hook; cards?: boolean}> = ({t, hook, cards = false}) => {
  const him = himPose(t, hook), her = herPose(t, hook);
  const bagK = smooth(t, B.bagUp, B.bagUp + 0.55);
  const paddleUp = smooth(t, B.ctx - 0.05, B.ctx + 0.25) * (1 - smooth(t, 4.2, 4.6));
  const cardK = cards ? t - B.cards : -1;
  const z = 1 + 0.03 * wp(t, B.ctx, 4.8) + (cards ? 0.04 * wp(t, B.paDing, 25.4) : 0);
  const cam = {x: 540, y: 980, z};
  const HX = cards ? 200 : 230, CX = 540, RX = cards ? 880 : 850;
  const ding = cards ? pulse(t, 23.0, 23.5) : 0;
  const clerk = clerkPose(t, cards ? [0, 0.2] : [-0.2, 0.3], 0, cards ? 0.1 : 0);
  return <g>
    <g transform={planeT(cam, 0.3)}><Far t={t} dim={0.1} /></g>
    <g transform={planeT(cam, 0.55)}><ReturnsSign x={540} y={512} s={0.7} />
      {cards && <g transform="translate(900 380)" opacity={0.9 * (1 - wp(t, 24.0, 24.6))}>{[0, 1, 2].map((i) => <path key={i} d={`M ${-30 - i * 22} ${-18 - i * 14} Q ${-60 - i * 22} 0 ${-30 - i * 22} ${18 + i * 14}`} stroke={C.ink} strokeWidth={8} fill="none" strokeLinecap="round" opacity={ding} />)}</g>}
    </g>
    <g transform={planeT(cam, 0.8)}>
      <Person who="clerk" x={CX} y={990} s={0.78} pose={clerk} />
    </g>
    <g transform={planeT(cam, 0.95)}>
      <Person who="him" x={HX} y={PY} s={PS} pose={him} />
      <Person who="her" x={RX} y={PY} s={PS} pose={her} />
      {/* NEXT paddle */}
      {!cards && paddleUp > 0.01 && <g transform={`translate(${CX + 85} ${lerp(1190, 1010, paddleUp)})`}>
        <Arm who="clerk" sx={0} sy={260} hx={0} hy={130} w={70} />
        <rect x={-6} y={40} width={12} height={110} fill={C.steel} stroke={C.ink} strokeWidth={5} />
        <rect x={-120 + 8} y={-60 + 12} width={240} height={110} rx={14} fill={C.ink} opacity={0.4} />
        <rect x={-120} y={-60} width={240} height={110} rx={14} fill={C.tagRed} stroke={C.ink} strokeWidth={8} />
        <text x={0} y={30} textAnchor="middle" fontFamily={ANTON} fontSize={88} fill="#fff" letterSpacing={5}>NEXT</text>
      </g>}
      <CounterTop />
      {/* ONE LINE ONLY sign (left, in front of him) */}
      {!cards && <g transform="translate(150 1055)">
        <rect x={-135 + 8} y={-70 + 12} width={270} height={150} rx={12} fill={C.ink} opacity={0.4} />
        <rect x={-135} y={-70} width={270} height={150} rx={12} fill={C.slip} stroke={C.ink} strokeWidth={8} />
        <text x={0} y={-8} textAnchor="middle" fontFamily={ANTON} fontSize={62} fill={C.ink} letterSpacing={2}>ONE LINE</text>
        <text x={0} y={56} textAnchor="middle" fontFamily={ANTON} fontSize={62} fill={C.ink} letterSpacing={2}>ONLY</text>
      </g>}
      {/* his bag */}
      {!cards && <g>
        <Arm who="him" sx={300} sy={1420} hx={440} hy={lerp(1300, 915, bagK)} w={80} />
        <g transform={`translate(440 ${lerp(1480, 1060, bagK)})`}><ShirtBag x={0} y={0} s={0.55} swing={Math.sin(t * 5) * 3 * (1 - 0.5 * wp(t, 3.9, 4.2))} /></g>
      </g>}
      {cards && <g transform="translate(160 1040)"><ShirtBag x={0} y={0} s={0.5} /></g>}
      {/* her gift, held in both arms (cards: set on the counter) */}
      {!cards ? <g>
        <GiftBox x={850} y={1070} />
        <Arm who="her" sx={640} sy={1420} hx={722} hy={1110} w={80} />
        <Arm who="her" sx={1060} sy={1420} hx={978} hy={1110} w={80} />
      </g> : <GiftBox x={930} y={1015} rot={4} s={0.8} />}
      {cards && <g>
        <PaddleCard x={285} y={1010} text="EXCHANGE" w={410} size={58} age={cardK} rot={-2} />
        <PaddleCard x={780} y={1010} text="STORE CREDIT" w={500} size={58} age={cardK - 0.05} rot={2} />
        {cardK > 0 && <g>
          <Arm who="clerk" sx={420} sy={1320} hx={285} hy={1098} w={74} />
          <Arm who="clerk" sx={660} sy={1320} hx={780} hy={1098} w={74} />
        </g>}
      </g>}
    </g>
  </g>;
};

// ------------------------------------------------------------------------------------------ clerk fetches the shirt
const ClerkFetch: React.FC<{t: number}> = ({t}) => {
  const away = smooth(t, B.clerkTurn, B.clerkTurn + 0.4) * (1 - smooth(t, 7.85, 8.25));
  const x = lerp(540, 800, away);
  const look: [number, number] = t < 7.5 ? [0, 0.2] : t < 7.9 ? [0.9, 0.1] : [-0.4, 0.4];
  const walk = Math.abs(Math.sin(t * 12)) * 8 * (t > 7.3 && t < 8.25 && (away > 0.05 && away < 0.95) ? 1 : 0);
  const clerk = clerkPose(t, look, -walk);
  const hasBag = t > 7.9;
  const cx = 540 - (540 - x) * 0;
  return <g>
    <g filter="url(#blurSoft)"><Far t={t} dim={0.25} /></g>
    {/* rack of bagged shirts */}
    <g transform="translate(880 1000)">
      <rect x={-8} y={-300} width={16} height={560} fill={C.ink} /><rect x={-170} y={-300} width={340} height={14} rx={7} fill={C.steel} stroke={C.ink} strokeWidth={5} />
      {[-110, -40, 40, 110].map((dx, i) => <g key={i} transform={`translate(${dx} -150) scale(0.32)`}><ShirtBag x={0} y={0} s={1} tags={false} /></g>)}
    </g>
    <Person who="clerk" x={cx} y={1020} s={1.15} pose={clerk} />
    {hasBag && <g>
      <Arm who="clerk" sx={cx - 300} sy={1500} hx={cx - 150} hy={1000} w={90} />
      <g transform={`translate(${cx - 150} ${1000 + 250 * 0.7 + 10})`}><ShirtBag x={0} y={0} s={0.7} /></g>
    </g>}
    <rect x={-40} y={1250} width={1160} height={60} fill={C.cream} stroke={C.ink} strokeWidth={8} />
  </g>;
};

// ------------------------------------------------------------------------------------------ hang-tag close-up
const TagClose: React.FC<{t: number}> = ({t}) => {
  const a = t - B.shirtBack;
  const shake = a < 0.4 ? Math.sin(a * 90) * 8 * (1 - a / 0.4) : 0;
  const lk = clamp(a / 0.3);
  const sp = lk <= 0 ? 0.01 : 1 + Math.sin(lk * Math.PI * 1.5) * Math.exp(-lk * 4.2) * 0.3;
  return <g transform={`translate(${shake} ${shake * 0.5})`}>
    <g filter="url(#blurSoft)"><Far t={t} dim={0.4} /></g>
    <g transform="translate(540 1280) scale(2.2)"><ShirtBag x={0} y={0} s={1} tags={false} /></g>
    <rect x={-40} y={1220} width={1160} height={60} fill={C.cream} opacity={0} />
    <SizeTag x={300} y={900} letter="M" s={1.5} rot={-6 + Math.sin(a * 6) * 2} />
    <g transform={`translate(790 880) scale(${sp})`}><SizeTag x={0} y={0} letter="L" s={2.1} rot={5 + Math.sin(a * 6) * 1.5} /></g>
  </g>;
};

// ------------------------------------------------------------------------------------------ close two-shots
const CloseTwo: React.FC<{t: number; hook: Hook; hold?: boolean}> = ({t, hook, hold = false}) => {
  const him = himPose(t, hook), her = herPose(t, hook);
  const cam = {x: 540, y: 1000, z: 1 + 0.03 * wp(t, 9.4, 11)};
  return <g>
    <g transform={planeT(cam, 0.3)}><Far t={t} dim={0.1} /></g>
    <g transform={planeT(cam, 0.9)}>
      <Person who="him" x={255} y={1060} s={1.4} pose={him} />
      <Person who="her" x={835} y={1060} s={1.4} pose={her} />
      <Barrier y={1330} />
      {hold && <g>
        <Arm who="him" sx={-60} sy={1750} hx={130} hy={1170} w={90} />
        <g transform="translate(130 1450)"><ShirtBag x={0} y={0} s={0.75} swing={Math.sin(t * 8) * 2} /></g>
      </g>}
    </g>
  </g>;
};

const Shared: React.FC<{t: number; hook: Hook}> = ({t, hook}) => {
  const him = himPose(t, hook), her = herPose(t, hook);
  const cam = {x: 540, y: 1000, z: 1 + 0.03 * wp(t, 21.4, 23)};
  return <g>
    <g transform={planeT(cam, 0.3)}><Far t={t} dim={0.1} /></g>
    <g transform={planeT(cam, 0.9)}>
      <Person who="him" x={290} y={1060} s={1.4} pose={{...him, mouth: 'smile', brow: 0.2, sweat: 0}} />
      <Person who="her" x={800} y={1060} s={1.4} pose={{...her, mouth: 'smile'}} />
      <Barrier y={1330} />
    </g>
  </g>;
};

// ------------------------------------------------------------------------------------------ whole-frame slips
const SW_ = 800, SH_ = 800, SY_ = 850;
const SlipShot: React.FC<{t: number}> = ({t}) => {
  const mode = slipMode(t);
  const inT = mode === 'a' ? B.slipIn1 : mode === 'b' ? B.slipIn2 : -9;
  const slideIn = smooth(t, inT, inT + 0.28);
  const sx = mode === 'hers' ? 540 : lerp(1500, 540, slideIn);
  const rot = mode === 'hers' ? -1 : lerp(10, -1, slideIn);
  const jit = (a: number, b: number) => (t >= a && t < b ? Math.sin(t * 70) * 3 * (1 - wp(t, a, b)) : 0);
  const boxTop = -SH_ / 2 + 150;
  const BH = 260;
  const L1 = mode === 'a' ? spec.cards.his_a_l1 : spec.cards.his_b_l1, L2 = mode === 'a' ? spec.cards.his_a_l2 : spec.cards.his_b_l2;
  const w1 = mode === 'a' ? [B.write1a, B.write1b] : mode === 'b' ? [B.write2a, B.write2b] : [0, 0];
  const w2 = mode === 'a' ? [B.write1b, 6.9] : mode === 'b' ? [B.write2b, 15.5] : [0, 0];
  const p1 = mode === 'hers' ? 1 : wp(t, w1[0], w1[1]), p2 = mode === 'hers' ? 1 : wp(t, w2[0], w2[1]);
  const chainJ = Math.max(pulse(t, 5.0, 5.4), pulse(t, 13.6, 14.0));
  const hp1 = wp(t, B.herWrite1, B.herWrite2), hp2 = wp(t, B.herWrite2, 19.3);
  const showHers = mode === 'hers';
  const stampAge = mode === 'a' ? t - VOID_AT : -1;
  const acc = t >= B.accepted;
  return <g>
    <g filter="url(#blurSoft)"><Far t={t} dim={0.45} /></g>
    <rect x={-100} y={-100} width={1300} height={2200} fill={C.cream} opacity={0.2} />
    <g transform={`translate(${sx} ${SY_})`}>
      <Slip w={SW_} h={SH_} rot={rot} glow={0.5}>
        <SlipHead h={SH_} />
        <SlipBox h={SH_} bh={BH} blank={p1 <= 0} />
        <PenText txt={L1} x={0} y={boxTop + 112} size={100} color={C.ink} p={p1} id={`a1${mode}`} sleeve={C.parka} skin={C.skinHim} jit={jit(5.4, 5.8)} />
        <PenText txt={L2} x={0} y={boxTop + 228} size={100} color={C.ink} p={p2} id={`a2${mode}`} sleeve={C.parka} skin={C.skinHim} />
        {showHers && <g>
          <PenText txt={spec.cards.hers_l1} x={-10} y={boxTop + 385} size={104} color={C.penTeal} p={hp1} id="h1" rot={-2.5} sleeve={C.char} skin={C.skinHer} />
          <PenText txt={spec.cards.hers_l2} x={-10} y={boxTop + 500} size={104} color={C.penTeal} p={hp2} id="h2" rot={-2} sleeve={C.char} skin={C.skinHer} />
        </g>}
        {mode !== 'hers' && <Chain x1={-SW_ / 2 + 40} y1={SH_ / 2 - 4} x2={-SW_ / 2 + 70} y2={SH_ / 2 + 330} sag={40} jit={chainJ} />}
      </Slip>
    </g>
    {stampAge >= 0 && <VoidStamp age={stampAge} x={540} y={900} />}
    {mode === 'hers' && acc && null}
  </g>;
};

// ------------------------------------------------------------------------------------------ over his shoulder
const OverShoulder: React.FC<{t: number; hook: Hook}> = ({t, hook}) => {
  const her = herPose(t, hook);
  const sc = kf([[B.herLean, -0.95, 0.75], [16.5, -0.95, 0.75], [17.0, -0.45, 0.8], [17.5, -0.25, 0.8]], t);
  const pose: Pose = {...her, look: [sc[0], sc[1]], brow: 0.3, mouth: 'soft'};
  const k = smooth(t, B.herLean, B.herLean + 0.4);
  return <g>
    <g filter="url(#blurSoft)"><Far t={t} dim={0.3} /></g>
    <g transform={`translate(${lerp(780, 740, k)} 1000)`}><Person who="her" x={0} y={0} s={1.5} pose={pose} /></g>
    {/* his shoulder + back of head, foreground */}
    <g transform={`translate(${lerp(-40, 0, k)} 0)`}>
      <path d="M -200 1700 L -200 1470 Q -150 1340 40 1320 L 380 1320 Q 560 1350 600 1500 L 640 1700 Z" fill={C.parka} stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />
      <ellipse cx={220} cy={1290} rx={150} ry={50} fill={C.parkaDeep} stroke={C.ink} strokeWidth={9} />
      <rect x={130} y={1230} width={150} height={100} fill={C.skinHim} stroke={C.ink} strokeWidth={9} />
      <ellipse cx={200} cy={1020} rx={235} ry={300} fill={C.hairHim} stroke={C.ink} strokeWidth={9} />
      <path d="M -20 800 L -70 700 L 40 740 L 60 620 L 140 720 L 200 600 L 260 720 L 360 640 L 380 760 L 450 720 L 430 830" fill={C.hairHim} stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />
      <ellipse cx={444} cy={1090} rx={30} ry={52} fill={C.flush} stroke={C.ink} strokeWidth={8} />
      <path d="M 60 980 Q 200 930 340 980 M 40 1080 Q 200 1020 360 1080" stroke={C.parkaDeep} strokeWidth={7} fill="none" opacity={0.4} strokeLinecap="round" />
    </g>
  </g>;
};

const ClerkReads: React.FC<{t: number}> = ({t}) => {
  const sc = kf([[19.6, -0.8, 0.7], [19.8, -0.8, 0.7], [20.4, 0.8, 0.7]], t);
  const nod = pulse(t, 20.5, 20.8) * 34;
  const clerk = clerkPose(t, [sc[0], t < 20.5 ? sc[1] : 0.2], nod);
  const age = t - B.accepted;
  const shk = age > 0 && age < 0.4 ? Math.sin(age * 80) * 6 * (1 - age / 0.4) : 0;
  return <g transform={`translate(${shk} ${shk * 0.6})`}>
    <g filter="url(#blurSoft)"><Far t={t} dim={0.25} /></g>
    <Person who="clerk" x={540} y={1010} s={1.4} pose={clerk} />
    <g transform="translate(540 1190) rotate(-2)"><Slip w={560} h={330} glow={0.4}>
      <text x={0} y={-90} textAnchor="middle" fontFamily={COUR} fontWeight={700} fontSize={26} fill={C.ink}>REASON FOR RETURN:</text>
      <rect x={-250} y={-60} width={500} height={150} rx={6} fill="#FFFBE0" stroke={C.ink} strokeWidth={4} />
    </Slip></g>
    <Arm who="clerk" sx={200} sy={1480} hx={290} hy={1200} w={90} />
    <Arm who="clerk" sx={880} sy={1480} hx={790} hy={1200} w={90} />
    <AcceptedStamp age={age} x={540} y={1090} />
  </g>;
};

// ------------------------------------------------------------------------------------------ rewind (counter running backwards)
const Rewind: React.FC<{t: number; hook: Hook}> = ({t, hook}) => {
  const tt = Math.max(B.ctx, 4.7 - (t - REW_AT) * 1.0);
  const scan = t < 12.9;
  return <g>
    <Counter t={tt} hook={hook} />
    {scan && <g opacity={0.18}>{Array.from({length: 14}, (_, i) => <rect key={i} x={-20} y={((i * 150 + t * 900) % 2100) - 100} width={1120} height={36} fill={C.teal} />)}</g>}
    <TakeBadge age={t - B.rewindBadge} x={540} y={600} />
  </g>;
};

// ------------------------------------------------------------------------------------------ vote board
const VoteScene: React.FC<{t: number}> = ({t}) => {
  const z = 1 + 0.02 * clamp((t - VOTE_AT) / 6);
  const a = smooth(t, B.cardA - 0.1, B.cardA + 0.3);
  return <g transform={`translate(540 960) scale(${z}) translate(-540 -960)`}>
    <Far t={t} dim={0.2} />
    <g transform={`translate(540 545) scale(${a})`} opacity={clamp(a * 2)}>
      <rect x={-380 + 10} y={-70 + 14} width={760} height={130} rx={18} fill={C.ink} opacity={0.4} />
      <rect x={-380} y={-70} width={760} height={130} rx={18} fill={C.teal} stroke={C.ink} strokeWidth={8} />
      <text x={0} y={22} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={76} fill="#fff" stroke={C.ink} strokeWidth={8} paintOrder="stroke">{spec.cards.vote_header}</text>
    </g>
    <VoteSlip letter="A" l1={spec.choices.A.l1} l2={spec.choices.A.l2} y={765} age={t - B.cardA} rot={-1.5} id="va" />
    <VoteSlip letter="B" l1={spec.choices.B.l1} l2={spec.choices.B.l2} y={975} age={t - B.cardB} rot={1.5} id="vb" />
  </g>;
};

const renderShot = (t: number, hook: Hook, force?: ShotId): React.ReactNode => {
  const id = force ?? shotAt(t);
  if (id === 'C') return <Counter t={t} hook={hook} />;
  if (id === 'S') return <SlipShot t={t} />;
  if (id === 'K') return <ClerkFetch t={t} />;
  if (id === 'T') return <TagClose t={t} />;
  if (id === 'F') return <CloseTwo t={t} hook={hook} hold />;
  if (id === 'RW') return <Rewind t={t} hook={hook} />;
  if (id === 'O') return <OverShoulder t={t} hook={hook} />;
  if (id === 'CL') return <ClerkReads t={t} />;
  if (id === 'TH') return <Shared t={t} hook={hook} />;
  if (id === 'CC') return <Counter t={t} hook={hook} cards />;
  if (id === 'vote') return <VoteScene t={t} />;
  if (id === 'end') return <EndCard a={t - B.endcard} t={t} soft={smooth(t, B.endSoft, B.endSoft + 0.3)} pill={spec.cards.end_card} softLines={[spec.cards.end_soft_l1, spec.cards.end_soft_l2]} />;
  return <TwoShot t={t} hook={hook} />;
};

const Scene: React.FC<{hook: Hook}> = ({hook}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const inWipe = t >= WIPE_AT && t < VOTE_AT;
  const inRew = t >= REW_AT && t < REW_END;
  const k = inWipe ? (t - WIPE_AT) / BEAM_DUR : inRew ? (t - REW_AT) / BEAM_DUR : 0;
  const fast = inWipe || inRew;
  const bx = lerp(-30, 1110, smooth(k, 0, 1));
  const rbx = lerp(1110, -30, smooth(k, 0, 1));
  return <>
    <MotionBlurWhen fast={fast} samples={5} shutter={220}>
      <AbsoluteFill>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, background: C.cream}}>
          <Defs />
          {inWipe ? <>
            <Counter t={WIPE_AT - 0.01} hook={hook} cards />
            <defs><clipPath id="beamNew"><rect x={0} y={0} width={Math.max(0, bx)} height={1920} /></clipPath></defs>
            <g clipPath="url(#beamNew)"><VoteScene t={t} /></g>
            <Beam k={k} />
          </> : inRew ? <>
            <SlipShot t={REW_AT - 0.01} />
            <defs><clipPath id="beamRew"><rect x={Math.min(1080, Math.max(0, rbx))} y={0} width={1080} height={1920} /></clipPath></defs>
            <g clipPath="url(#beamRew)"><Rewind t={t} hook={hook} /></g>
            <Beam k={k} rev />
          </> : renderShot(t, hook)}
        </svg>
      </AbsoluteFill>
    </MotionBlurWhen>
    <AbsoluteFill>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
        <Defs />
        {spec.strips.map((s, i) => {
          const isHook = (s as {hook?: boolean}).hook;
          if (isHook && (s as {hookProp?: string}).hookProp !== hook) return null;
          if (t >= s.to || t < s.from) return null;
          const comment = s.text.startsWith('comment');
          return <Strip key={i} text={s.text} y={s.y} age={t - s.from + (isHook ? 1 : 0.06)} out={isHook ? smooth(t, 2.8, 3.0) : smooth(t, s.to - 0.12, s.to)} size={comment ? 60 : 52} hot={comment} maxW={comment ? 760 : 1000} />;
        })}
      </svg>
    </AbsoluteFill>
  </>;
};

export const Returns2: React.FC<{hook?: Hook}> = ({hook = 'a'}) => (
  <AbsoluteFill style={{background: C.cream}}>
    <Audio src={staticFile('audio/returns-ep2.wav')} volume={0.9} />
    <Scene hook={hook} />
  </AbsoluteFill>
);
