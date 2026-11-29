import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, lerp, smooth} from '../../lib/motion';
import {MotionBlurWhen} from '../../lib/shots';
import {
  Arm, Burst, C, Cap, CardsSign, Defs, EndCard, Far, FOLD_DUR, FoldCover, HAND, InkText, Ledge, MARKER, OpenCard, Panel, PenSprite, Person, Phone, Pose, Mouth, SANS, SERIF, Strip, VoteTile,
  fitSize, planeT, textW,
} from './world';
import spec from '../../../specs/stories/inside-ep1.json';

// Inside Is Blank, part 1 "Blank". Silent. Frame 1 is fully composed: ONE strip (the hook), two big faces, both phones lit mid-swipe,
// the big open card with the gold BLANK INSIDE seal on the rack ledge between them, his plum marker (cap in his teeth) hovering over the
// blank right panel. Then: he lifts the card, whole-frame panels (MERRY / CHRISTMAS., one real / thing?), his sweat, the CALL MUM sticky from
// his pocket (THU FRI SUN crossed out), her dad's card (mine's for dad. / also blank.), the shared laugh, phones into pockets, the rack browse,
// her pen held out, card-fold wipe to the vote board, end card.

export const INSIDE1_FPS = 60;
export const INSIDE1_FRAMES = Math.round(spec.duration * INSIDE1_FPS);
export type Hook = 'a' | 'b';
const B = spec.beats;
const WIPE_AT = B.beamWipe;
const VOTE_AT = WIPE_AT + FOLD_DUR;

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
const sealK = (t: number) => { const k = ((t + 0.9) % 3.4) / 1.0; return k < 1 ? k : 0; };

// ------------------------------------------------------------------------------------------ shots
type ShotId = 'D' | 'B1' | 'B2' | 'S' | 'F' | 'CAL' | 'L' | 'P' | 'M' | 'C' | 'vote' | 'end';
const SHOTS: [number, ShotId][] = [[0, 'D'], [3.1, 'B1'], [4.2, 'B2'], [5.3, 'S'], [10.3, 'F'], [11.0, 'CAL'], [13.0, 'S'], [15.1, 'L'], [16.2, 'P'], [18.5, 'M'], [20.8, 'C'], [VOTE_AT, 'vote'], [B.endcard, 'end']];
const shotAt = (t: number): ShotId => keyAt(SHOTS, t);
const FOLDS = [3.1, 5.3, 11.0, 13.0, 16.2, 18.5, 20.8];
const FOLD_SHORT = 0.22;

// ------------------------------------------------------------------------------------------ poses
const HIM_X = 270, HER_X = 810, PY = 990, PS = 1.12;

const himLook = (t: number, hook: Hook): [number, number] => {
  if (t < 2.1) {
    const keys: KF[] = hook === 'a' ? [[0, 0.1, 0.85], [1.55, 0.1, 0.85], [1.7, 0.5, 0.9]] : [[0, 0.1, 0.85], [0.95, 0.1, 0.85], [1.1, 0.9, 0.15], [1.65, 0.9, 0.15], [1.8, 0.5, 0.9]];
    const [a, b] = kf(keys, t); return [a, b];
  }
  const [a, b] = kf([[2.1, 0.5, 0.9], [3.2, 0.5, 0.9], [3.5, 0.1, 0.8], [4.0, 0.7, 0.3], [4.2, 0.1, 0.9], [5.3, 0.1, 0.9], [10.3, 0.2, 0.4], [10.7, 0.9, 0.3], [11.0, 0.6, 0.8], [13.0, 0.6, 0.8], [14.6, 0.8, 0.2], [15.1, 0.9, 0.1],
    [16.2, 0.2, 0.85], [17.2, 0.2, 0.85], [17.5, 0.9, 0.1], [18.5, 0.9, 0.1], [18.8, 0.2, 0.2], [19.3, 0.9, 0.1], [19.6, 0.2, 0.2], [20.2, 0.9, 0.1], [20.8, 0.3, 0.3], [21.4, 0.5, 0.9], [22.0, 0.1, 0.8], [22.7, 0.9, 0.2]], t);
  return [a, b];
};
const herLook = (t: number, hook: Hook): [number, number] => {
  if (t < 2.1) {
    const keys: KF[] = hook === 'a' ? [[0, -0.1, 0.8], [0.7, -0.1, 0.8], [0.9, -0.55, 0.85], [1.8, -0.55, 0.85], [2.0, -0.5, 0.9]]
      : [[0, -0.1, 0.8], [0.35, -0.1, 0.8], [0.5, -0.95, 0.3], [1.6, -0.95, 0.3], [1.75, -0.5, 0.9]];
    const [a, b] = kf(keys, t); return [a, b];
  }
  const [a, b] = kf([[2.1, -0.5, 0.9], [3.3, -0.5, 0.9], [3.6, -0.8, 0.5], [4.2, -0.7, 0.6], [5.3, -0.7, 0.6], [10.3, -0.8, 0.5], [11.0, -0.4, 0.8], [13.0, -0.4, 0.8], [14.6, -0.8, 0.2], [15.1, -0.9, 0.1],
    [16.2, -0.1, 0.85], [17.2, -0.1, 0.85], [17.5, -0.9, 0.1], [18.5, -0.9, 0.1], [18.8, -0.2, 0.2], [19.3, -0.9, 0.1], [19.6, -0.2, 0.2], [20.2, -0.9, 0.1], [20.8, -0.3, 0.3], [21.4, -0.5, 0.9], [22.0, -0.9, 0.2], [22.8, -0.9, 0.1]], t);
  return [a, b];
};

const HIM_MOUTH: [number, Mouth][] = [[2.1, 'soft'], [3.1, 'flat'], [3.8, 'gulp'], [4.2, 'flat'], [10.3, 'gulp'], [10.9, 'grit'], [11.0, 'flat'], [14.6, 'o'], [15.1, 'laugh'], [16.2, 'smile'], [17.2, 'soft'], [17.5, 'smile'], [18.5, 'soft'], [19.3, 'smile'], [20.8, 'flat'],
  [21.8, 'grit'], [22.2, 'gulp'], [22.6, 'flat']];
const HER_MOUTH: [number, Mouth][] = [[2.1, 'smirk'], [4.2, 'smirk'], [10.3, 'smirk'], [11.0, 'smile'], [14.6, 'smile'], [15.1, 'laugh'], [16.2, 'smile'], [18.5, 'smile'], [20.8, 'flat'], [22.8, 'smirk']];

const shake = (t: number, a: number, b: number, amp = 7) => t >= a && t < b ? Math.sin((t - a) * 20) * amp * (1 - wp(t, a, b)) : 0;

const himPose = (t: number, hook: Hook): Pose => {
  const breath = 1 + 0.014 * Math.sin(t * 2.3);
  const mouth: Mouth = t < 2.1 ? (hook === 'a' ? 'flat' : t >= 1.1 && t < 1.65 ? 'grit' : t >= 1.8 ? 'soft' : 'flat') : keyAt(HIM_MOUTH, t);
  let sq = breath, bob = 0, tilt = Math.sin(t * 0.9) * 1.1, sweat = 0, brow = 0.1;
  let flush = 0.2 + 0.5 * smooth(t, 0.9, 1.8);
  if (hook === 'b' && t < 3) {
    sq += 0.07 * Math.sin(wp(t, 1.1, 1.35) * Math.PI);
    bob -= 20 * pulse(t, 1.1, 1.45);
    sweat = smooth(t, 1.2, 1.5) * (1 - smooth(t, 2.6, 3.0)) * 0.95;
    brow += 0.9 * (t > 1.1 && t < 1.7 ? 1 : 0);
    flush = Math.max(flush, smooth(t, 1.1, 1.6) * 0.8);
  }
  if (hook === 'a' && t > 1.7 && t < 2.5) brow += 0.5;
  if (t >= 3) flush = 0.6;
  if (t >= 3.4 && t < 4.4) sweat = 0.5 * pulse(t, 3.4, 4.4);
  if (t >= 10.3 && t < 11.0) { sweat = smooth(t, 10.3, 10.5) * 0.95; brow += 0.5; bob -= Math.abs(Math.sin((t - 10.3) * 14)) * 12 * (t < 10.8 ? 1 : 0); }
  if (t >= 20.8 && t < 24.6) sweat = smooth(t, 21.6, 22.0) * 0.8;
  const L = t >= B.laugh && t < 16.2;
  let happy = false;
  if (L) { happy = true; bob = -Math.abs(Math.sin(t * 22)) * 9; tilt = Math.sin(t * 22) * 3; sq = 1.05 - 0.09 * smooth(t, 15.25, 15.6); flush = 0.5; }
  const g = Math.sin(wp(t, B.gulp, B.gulp + 0.42) * Math.PI) + (t > 3.85 && t < 4.2 ? Math.sin(wp(t, 3.85, 4.2) * Math.PI) : 0);
  if (t > B.gulp - 0.1 && t < B.gulp + 0.4) sq += 0.04 * Math.sin(wp(t, B.gulp - 0.1, B.gulp + 0.4) * Math.PI);
  if (t >= 18.6 && t < 20.7) { bob -= 12 * Math.max(pulse(t, 18.6, 18.95), pulse(t, 19.4, 19.75), pulse(t, 20.2, 20.55)); tilt += shake(t, 18.8, 19.4) + shake(t, 20.3, 20.8); }
  return {look: himLook(t, hook), brow, worry: sweat * 0.8, mouth, happy, sweat, gulp: g, tilt, bob, sq, blink: happy ? 0 : blinkAt(t, 0.4), flush, cap: t < 2.1 ? 1 : 0};
};
const herPose = (t: number, hook: Hook): Pose => {
  const breath = 1 + 0.014 * Math.sin(t * 2.0 + 1.3);
  const mouth: Mouth = t < 2.1 ? (hook === 'a' ? (t >= 0.9 ? 'smirk' : 'flat') : t >= 1.5 ? 'smirk' : t >= 0.8 ? 'o' : 'flat') : keyAt(HER_MOUTH, t);
  const L = t >= B.laugh && t < 16.2;
  let bob = 0, tilt = Math.sin(t * 0.8 + 2) * 1.2, sq = breath;
  if (L) { bob = -Math.abs(Math.sin(t * 21 + 1)) * 9; tilt = Math.sin(t * 21 + 1) * 3; }
  let brow = 0.1 + (hook === 'b' && t < 2.1 ? 0.8 * pulse(t, 0.55, 1.4) : 0);
  if (t >= 3.4 && t < 4.6) brow += 0.45;
  if (t >= 22.3 && t < 24.6) brow = 0.1 + 0.95 * smooth(t, 22.55, 22.8);
  if (t >= 18.6 && t < 20.7) { bob -= 12 * Math.max(pulse(t, 18.6, 18.95), pulse(t, 19.4, 19.75), pulse(t, 20.2, 20.55)); tilt += shake(t, 19.6, 20.2) + shake(t, 20.4, 20.8); }
  return {look: herLook(t, hook), brow, worry: 0, mouth, happy: L, sweat: 0, gulp: 0, tilt, bob, sq, blink: L ? 0 : blinkAt(t, 1.9), flush: 0.15};
};

// ------------------------------------------------------------------------------------------ phones
const phoneSwipe = (ticks: number[], t: number, until: number) => {
  let idx = -1;
  for (let i = 0; i < ticks.length; i++) if (ticks[i] <= t && ticks[i] < until) idx = i;
  if (idx < 0) return {p: 0, dir: 1, on: false};
  const p = (t - ticks[idx]) / 0.26;
  if (p > 1) return {p: 0, dir: 1, on: false};
  return {p: clamp(p), dir: idx % 2 ? -1 : 1, on: true};
};
const HIM_TICKS = [-0.1, ...spec.audio.swipeTicks];
const HER_TICKS = [-0.12, 0.33, 0.62, 0.93, 1.22];
const HIM_KEYS: Record<Hook, KF[]> = {
  a: [[0, 100, 1010, -4, 1.15, 1], [1.7, 100, 1010, -4, 1.15, 1], [2.3, 140, 1100, 8, 1.15, 0.6], [3.0, 150, 1160, 6, 1.1, 0.35]],
  b: [[0, 100, 1010, -4, 1.15, 1], [1.1, 100, 1010, -4, 1.15, 1], [1.45, 120, 1190, 36, 0.85, 0.55], [2.3, 120, 1190, 36, 0.85, 0.55], [3.0, 150, 1160, 6, 1.1, 0.35]],
};
const HER_KEYS: Record<Hook, KF[]> = {
  a: [[0, 986, 1010, 4, 1.15, 1], [0.9, 986, 1010, 4, 1.15, 1], [1.3, 900, 1130, -30, 0.95, 1], [2.4, 900, 1130, -30, 0.95, 1], [3.0, 930, 1160, -6, 1.1, 0.35]],
  b: [[0, 986, 1010, 4, 1.15, 1], [2.4, 986, 1010, 4, 1.15, 1], [3.0, 930, 1160, -6, 1.1, 0.35]],
};
const himPhone = (t: number, hook: Hook) => {
  const [x, y, rot, s, lit] = kf(HIM_KEYS[hook], t);
  const sw = phoneSwipe(HIM_TICKS, t, hook === 'a' ? 1.7 : 1.05);
  return {x, y, rot, s, lit, p: sw.p, dir: sw.dir, thumb: sw.on ? 1 : 0};
};
const herPhone = (t: number, hook: Hook) => {
  const [x, y, rot, s, lit] = kf(HER_KEYS[hook], t);
  const sw = phoneSwipe(HER_TICKS, t, hook === 'a' ? 0.9 : 0.5);
  return {x, y, rot, s, lit, p: sw.p, dir: sw.dir, thumb: sw.on ? 1 : 0};
};

// ------------------------------------------------------------------------------------------ props
const InsertBG: React.FC<{t: number; dim?: number}> = ({t, dim = 0.45}) => <g>
  <g filter="url(#blurSoft)"><Far t={t} dim={dim} /></g>
</g>;

const Roll: React.FC<{x: number; y: number; rot?: number; s?: number}> = ({x, y, rot = 8, s = 1}) => <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} filter="url(#emb)">
  <rect x={-42} y={-250} width={84} height={500} rx={10} fill={C.pist} />
  {[-200, -120, -40, 40, 120, 200].map((yy, i) => <path key={i} d={`M -42 ${yy} L 42 ${yy - 36}`} stroke={i % 2 ? C.pep : C.ivory} strokeWidth={16} />)}
  <ellipse cx={0} cy={-250} rx={42} ry={14} fill={C.pistDeep} /><ellipse cx={0} cy={-250} rx={20} ry={6} fill={C.ivoryDeep} />
  <rect x={-42} y={80} width={84} height={22} fill={C.gold} opacity={0.85} />
</g>;

const Cover: React.FC<{kind: number; w?: number; h?: number; rot?: number; sk?: number}> = ({kind, w = 300, h = 400, rot = 0, sk = 0}) => {
  const bg = [C.pist, C.frost, C.pep, C.ivory][kind % 4];
  return <g transform={`rotate(${rot})`}>
    <g filter="url(#deck)"><rect x={-w / 2} y={-h / 2} width={w} height={h} fill={bg} /></g>
    <rect x={-w / 2 + 14} y={-h / 2 + 14} width={w - 28} height={h - 28} fill="none" stroke="url(#foil)" strokeWidth={5} />
    {kind % 3 === 0 && <path d={`M 0 ${-h * 0.28} L ${w * 0.26} ${-h * 0.02} L ${w * 0.1} ${-h * 0.02} L ${w * 0.3} ${h * 0.24} L ${-w * 0.3} ${h * 0.24} L ${-w * 0.1} ${-h * 0.02} L ${-w * 0.26} ${-h * 0.02} Z`} fill={kind % 2 ? C.berry : C.pistDeep} />}
    {kind % 3 === 1 && <path d="M 0 -80 L 22 -22 L 84 -22 L 34 14 L 52 76 L 0 40 L -52 76 L -34 14 L -84 -22 L -22 -22 Z" fill="url(#foil)" />}
    {kind % 3 === 2 && <g><circle cx={0} cy={-20} r={66} fill={C.red} /><circle cx={0} cy={-20} r={30} fill={C.ivory} /><rect x={-70} y={60} width={140} height={22} rx={8} fill="url(#foil)" /></g>}
    <Glint2 k={sk} w={w} h={h} />
  </g>;
};
const Glint2: React.FC<{k: number; w: number; h: number}> = ({k, w, h}) => k <= 0 || k >= 1 ? null : <g clipPath="url(#glint2c)"><clipPath id="glint2c"><rect x={-w / 2} y={-h / 2} width={w} height={h} /></clipPath><g transform={`translate(${lerp(-w, w, k)} 0) skewX(-20)`} opacity={0.7}><rect x={-22} y={-h / 2} width={44} height={h} fill="#fff" opacity={0.6} /></g></g>;

// ------------------------------------------------------------------------------------------ the two-shot (frame 1)
const TwoShot: React.FC<{t: number; hook: Hook}> = ({t, hook}) => {
  const z = 1 + 0.03 * clamp(t / 3.1);
  const cam = {x: 540, y: 960, z};
  const him = himPose(t, hook), her = herPose(t, hook);
  const hp = himPhone(t, hook), rp = herPhone(t, hook);
  const down = smooth(t, 2.0, 2.2);
  const markerTip = {x: 622 + Math.sin(t * 2.2) * 3, y: lerp(1040, 1078, down) + Math.sin(t * 3) * 3 * (1 - down)};
  const capT = wp(t, 2.1, 2.55);
  const capY = 880 + 360 * capT * capT, capBounce = capT >= 1 ? 0 : 0;
  return <g>
    <g transform={planeT(cam, 0.3)}><Far t={t} /></g>
    <g transform={planeT(cam, 0.55)}><CardsSign x={540} y={560} s={0.82} k={sealK(t + 1.3)} /></g>
    <g transform={planeT(cam, 0.9)}>
      <ellipse cx={540} cy={1060} rx={720} ry={470} fill="url(#haloGold)" opacity={1} />
      <ellipse cx={540} cy={1000} rx={420} ry={260} fill="url(#haloGold)" opacity={0.9} />
      <ellipse cx={hp.x} cy={hp.y} rx={330 * hp.s} ry={330 * hp.s} fill="url(#haloPhone)" opacity={hp.lit} />
      <ellipse cx={rp.x} cy={rp.y} rx={330 * rp.s} ry={330 * rp.s} fill="url(#haloPhone)" opacity={rp.lit} />
      <Roll x={985} y={960} rot={14} s={0.95} />
      <Person who="him" x={HIM_X} y={PY} s={PS} pose={him} part="body" />
      <Person who="her" x={HER_X} y={PY} s={PS} pose={her} part="body" />
      <Person who="him" x={HIM_X} y={PY} s={PS} pose={him} part="head" />
      <Person who="her" x={HER_X} y={PY} s={PS} pose={her} part="head" />
      <Ledge y={1250} />
      <g transform="translate(540 1080)"><OpenCard w={740} h={340} glow={0} rim sealK={sealK(t)} pulse={0.5 + 0.5 * Math.sin(t * 2.4)} /></g>
      {t >= 2.1 && t < 3.2 && <g transform={`translate(${lerp(285, 330, capT)} 0)`}><Cap x={0} y={capY} rot={lerp(-6, 140, capT)} /></g>}
      <g transform={`translate(${markerTip.x} ${markerTip.y})`}><PenSprite color={C.plum} sleeve={C.red} skin={C.skinHim} cuff={C.ivory} tilt={-24} len={250} gold /></g>
      <Arm who="him" sx={-20} sy={1580} hx={hp.x + 14} hy={hp.y + 125 * hp.s} w={84} />
      <Arm who="her" sx={1100} sy={1580} hx={rp.x - 14} hy={rp.y + 125 * rp.s} w={84} />
      <Phone id="him" halo={0} x={hp.x} y={hp.y} rot={hp.rot} scale={hp.s} lit={hp.lit} p={hp.p} dir={hp.dir} thumb={hp.thumb} skin={C.skinHim} />
      <Phone id="her" halo={0} x={rp.x} y={rp.y} rot={rp.rot} scale={rp.s} lit={rp.lit} p={rp.p} dir={rp.dir} thumb={rp.thumb} caseColor={C.teal} skin={C.skinHer} />
      {hook === 'b' && t >= 0.8 && t < 2.0 && <Burst x={925} y={600} k={wp(t, 0.8, 1.2)} />}
    </g>
  </g>;
};

// ------------------------------------------------------------------------------------------ lift the card, close-up
const LiftMedium: React.FC<{t: number; hook: Hook}> = ({t, hook}) => {
  const k = smooth(t, B.bagUp, B.bagUp + 0.55);
  const him = himPose(t, hook), her = herPose(t, hook);
  const cam = {x: 540, y: 960, z: lerp(1.0, 1.05, wp(t, 3.1, 4.2))};
  const cy = lerp(1280, 1130, k), cx = 400;
  return <g>
    <g transform={planeT(cam, 0.3)}><Far t={t} /></g>
    <g transform={planeT(cam, 0.55)}><CardsSign x={540} y={560} s={0.82} /></g>
    <g transform={planeT(cam, 0.9)}>
      <ellipse cx={cx} cy={1040} rx={520} ry={440} fill="url(#haloGold)" opacity={0.8} />
      <Person who="her" x={830} y={980} s={0.88} pose={her} />
      <Person who="him" x={330} y={990} s={1.1} pose={him} />
      <Ledge y={1250} />
      <g transform={`translate(${cx} ${cy})`}>
        <Cover kind={1} w={320} h={380} rot={-2 + Math.sin(t * 5) * 1.2 * (1 - k)} sk={wp(t, 3.5, 4.1)} />
      </g>
      <Arm who="him" sx={-60} sy={1560} hx={cx - 150} hy={cy + 130} w={84} />
      <Arm who="him" sx={560} sy={1700} hx={cx + 150} hy={cy + 130} w={84} />
    </g>
  </g>;
};

const OpenClose: React.FC<{t: number}> = ({t}) => {
  const a = t - 4.2;
  const open = smooth(t, 4.2, 4.55);
  return <g>
    <InsertBG t={t} dim={0.35} />
    <g transform={`translate(540 800) scale(${lerp(0.9, 1.0, open) + 0.04 * wp(t, 4.2, 5.3)})`}>
      <ellipse cx={0} cy={0} rx={760} ry={460} fill="url(#haloGold)" opacity={0.9} />
      <OpenCard w={900} h={540} glow={0} sealK={wp(t, 4.3, 5.2)}>
        {/* the hovering marker over the blank right panel */}
        <g transform={`translate(${300 + Math.sin(a * 2) * 6} ${40 + Math.sin(a * 3) * 5})`}><PenSprite color={C.plum} sleeve={C.red} skin={C.skinHim} tilt={-24} len={250} gold /></g>
      </OpenCard>
    </g>
  </g>;
};

// ------------------------------------------------------------------------------------------ whole-frame card panels
const CardInsert: React.FC<{t: number}> = ({t}) => {
  const W = 800, H = 700;
  const dad = t >= 13.0;
  const t0 = dad ? 13.0 : B.slipIn;
  const slideIn = smooth(t, t0, t0 + 0.28);
  const sx = lerp(1500, 540, slideIn);
  const rot = lerp(10, -1, slideIn);
  const jitter = (a: number, b: number) => (t >= a && t < b ? Math.sin(t * 70) * 3 * (1 - wp(t, a, b)) : 0);
  const L1 = 'MERRY', L2 = 'CHRISTMAS.';
  const hs = Math.min(fitSize(L1, MARKER, 400, 700, 128, 96), fitSize(L2, MARKER, 400, 700, 128, 96));
  const r1 = 'one real', r2 = 'thing?';
  const rs = Math.min(fitSize(r1, HAND, 700, 700, 150, 96), fitSize(r2, HAND, 700, 700, 150, 96));
  const d1 = 'mine\'s for dad.', d2 = 'also blank.';
  const ds = Math.min(fitSize(d1, HAND, 700, 690, 140, 96), fitSize(d2, HAND, 700, 690, 140, 96));
  return <g>
    <InsertBG t={t} />
    <g transform={`translate(${sx} 790)`}>
      <Panel w={W} h={H} rot={rot} paper={dad ? C.frost : C.ivory}>
        {!dad && <g>
          <InkText txt={L1} x={0} y={-176} size={hs} color={C.plum} p={wp(t, B.write1, B.write1 + 0.8)} id="m1" sleeve={C.red} skin={C.skinHim} jit={jitter(5.6, 6.0)} penColor={C.plum} />
          <InkText txt={L2} x={0} y={-48} size={hs} color={C.plum} p={wp(t, B.write1 + 0.8, 7.4)} id="m2" sleeve={C.red} skin={C.skinHim} />
          {t >= 8.0 && <g>
            <InkText txt={r1} x={0} y={126} size={rs} color={C.penBlue} font={HAND} weight={700} p={wp(t, B.write2, B.write2 + 0.7)} id="h1" rot={-2} sleeve={C.mustard} skin={C.skinHer} cuff={C.mustardDeep} jit={jitter(8.5, 8.9)} />
            <InkText txt={r2} x={10} y={244} size={rs} color={C.penBlue} font={HAND} weight={700} p={wp(t, B.write2 + 0.7, 9.9)} id="h2" rot={-1.5} sleeve={C.mustard} skin={C.skinHer} cuff={C.mustardDeep} />
          </g>}
        </g>}
        {dad && <g>
          <g opacity={0.5} transform="translate(-300 -260)">{[0, 60, 120].map((r) => <path key={r} d="M 0 -50 L 0 50" stroke={C.frostDeep} strokeWidth={8} strokeLinecap="round" transform={`rotate(${r})`} />)}</g>
          <g opacity={0.5} transform="translate(300 270) scale(0.7)">{[0, 60, 120].map((r) => <path key={r} d="M 0 -50 L 0 50" stroke={C.frostDeep} strokeWidth={8} strokeLinecap="round" transform={`rotate(${r})`} />)}</g>
          <InkText txt={d1} x={0} y={-50} size={ds} color={C.penBlue} font={HAND} weight={700} p={wp(t, B.write3, 14.0)} id="d1" rot={-1.5} sleeve={C.mustard} skin={C.skinHer} cuff={C.mustardDeep} jit={jitter(13.1, 13.5)} />
          <InkText txt={d2} x={0} y={96} size={ds} color={C.penBlue} font={HAND} weight={700} p={wp(t, 14.0, 14.5)} id="d2" rot={-1} sleeve={C.mustard} skin={C.skinHer} cuff={C.mustardDeep} />
        </g>}
      </Panel>
    </g>
  </g>;
};

// ------------------------------------------------------------------------------------------ his face, sticky
const FaceClose: React.FC<{t: number; hook: Hook}> = ({t, hook}) => {
  const him = himPose(t, hook);
  return <g>
    <InsertBG t={t} dim={0.3} />
    <g transform={`translate(540 1090) scale(${1 + 0.02 * wp(t, 10.3, 11)}) translate(-540 -1090)`}>
      <Person who="him" x={540} y={1090} s={1.75} pose={him} />
    </g>
    <Ledge y={1420} />
  </g>;
};

const Sticky: React.FC<{t: number}> = ({t}) => {
  const rise = smooth(t, 11.0, 11.5);
  const settle = smooth(t, 11.4, 11.6);
  const slap = (() => { const k = clamp((t - 11.4) / 0.3); return k <= 0 ? 1 : 1 + Math.sin(k * Math.PI * 1.5) * Math.exp(-k * 4.2) * 0.12; })();
  const x1 = wp(t, 11.6, 11.85), x2 = wp(t, 11.95, 12.2), x3 = wp(t, 12.3, 12.55);
  const nx = lerp(540, 540, rise), ny = lerp(1380, 780, rise);
  const sc = lerp(0.55, 1, rise) * slap, rot = lerp(-16, -2, rise);
  const crumple = 1 - settle;
  const words = ['THU', 'FRI', 'SUN'];
  const ws = words.map((w) => textW(w, `400 84px ${MARKER}`));
  const gap = 56, total = ws.reduce((a, b) => a + b, 0) + gap * 2;
  let cx0 = -total / 2;
  const slots = ws.map((w) => { const c = cx0 + w / 2; cx0 += w + gap; return c; });
  const xs = [x1, x2, x3];
  const nibI = xs.findIndex((x) => x > 0 && x < 1);
  const jit = t > 11.6 && t < 12.6 ? Math.sin(t * 60) * 2 : 0;
  return <g>
    <InsertBG t={t} dim={0.5} />
    {/* generic calendar page */}
    <g transform="translate(540 760)">
      <g filter="url(#deck)"><rect x={-430} y={-330} width={860} height={700} fill={C.ivory} /></g>
      <rect x={-430} y={-330} width={860} height={90} fill={C.berry} />
      {[-300, 0, 300].map((x) => <circle key={x} cx={x} cy={-330} r={16} fill={C.gold} />)}
      {[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => <rect key={`${r}${c}`} x={-410 + c * 205} y={-220 + r * 195} width={195} height={185} fill="none" stroke={C.frostDeep} strokeWidth={3} />))}
    </g>
    {/* his denim pocket, the note comes out of it */}
    {rise < 1 && <g opacity={1 - smooth(t, 11.4, 11.6)}>
      <g filter="url(#emb)"><rect x={170} y={1400} width={740} height={540} rx={30} fill={C.denim} /></g>
      <path d="M 260 1440 L 820 1440" stroke={C.ivory} strokeWidth={5} strokeDasharray="14 10" opacity={0.8} />
    </g>}
    <g transform={`translate(${nx} ${ny}) rotate(${rot}) scale(${sc})`}>
      <g filter="url(#deck)"><rect x={-380} y={-290} width={760} height={600} fill="#FFE680" /></g>
      <rect x={-380} y={-290} width={760} height={70} fill="#FFD84A" />
      {crumple > 0.05 && <g opacity={crumple}><path d="M -380 -60 L 380 -20 M -200 -290 L -240 310 M 160 -290 L 220 310" stroke={C.goldDeep} strokeWidth={5} opacity={0.6} /></g>}
      <text x={0} y={-90} textAnchor="middle" fontFamily={MARKER} fontSize={Math.min(120, fitSize('CALL MUM', MARKER, 400, 700, 120, 96))} fill={C.plum}>CALL MUM</text>
      {words.map((w, i) => <g key={w}>
        <text x={slots[i]} y={150} textAnchor="middle" fontFamily={MARKER} fontSize={84} fill={C.plum}>{w}</text>
        <path d={`M ${slots[i] - ws[i] / 2 - 12} 122 L ${slots[i] + ws[i] / 2 + 12} 100`} stroke={C.plum} strokeWidth={15} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - xs[i]} opacity={xs[i] > 0 ? 1 : 0} />
      </g>)}
      {nibI >= 0 && <g transform={`translate(${lerp(slots[nibI] - ws[nibI] / 2 - 12, slots[nibI] + ws[nibI] / 2 + 12, xs[nibI]) + jit} ${lerp(122, 100, xs[nibI])})`}><PenSprite color={C.plum} sleeve={C.red} skin={C.skinHim} tilt={-24} len={250} gold /></g>}
    </g>
    {/* his hand lets go of the note */}
    <Arm who="him" sx={-80} sy={1700} hx={lerp(nx - 130, -220, smooth(t, 11.5, 11.75))} hy={lerp(ny + 340, 1950, smooth(t, 11.5, 11.75))} w={90} />
  </g>;
};

// ------------------------------------------------------------------------------------------ shared laugh
const Laugh: React.FC<{t: number; hook: Hook}> = ({t, hook}) => {
  const him = himPose(t, hook), her = herPose(t, hook);
  const z = 1 + 0.03 * wp(t, 15.1, 16.2);
  const cam = {x: 540, y: 1000, z};
  return <g>
    <g transform={planeT(cam, 0.3)}><Far t={t} dim={0.1} /></g>
    <g transform={planeT(cam, 0.9)}>
      <Person who="him" x={255} y={1020} s={1.4} pose={him} />
      <Person who="her" x={835} y={1020} s={1.4} pose={her} />
      <Arm who="her" sx={1180} sy={1500} hx={880 + Math.sin(t * 21) * 4} hy={888 + her.bob} w={110} />
      <Ledge y={1400} />
      {[-1, 1].map((sd) => <path key={sd} d={`M ${540 + sd * 56} 600 q ${sd * 24} -26 ${sd * 6} -52`} stroke={C.gold} strokeWidth={9} fill="none" strokeLinecap="round" opacity={0.9 * (0.5 + 0.5 * Math.sin(t * 22))} />)}
    </g>
  </g>;
};

// ------------------------------------------------------------------------------------------ phones into pockets
const Pockets: React.FC<{t: number; hook: Hook}> = ({t, hook}) => {
  const him = himPose(t, hook), her = herPose(t, hook);
  const dropHer = wp(t, 16.2, 16.55), dropHis = wp(t, 16.65, 17.0);
  const hHer = {x: lerp(930, 800, smooth(dropHer, 0, 0.6)), y: lerp(960, 1040, smooth(dropHer, 0, 0.6)) + lerp(0, 150, smooth(dropHer, 0.6, 1))};
  const hHis = {x: lerp(150, 290, smooth(dropHis, 0, 0.6)), y: lerp(960, 1040, smooth(dropHis, 0, 0.6)) + lerp(0, 150, smooth(dropHis, 0.6, 1))};
  const litHer = 0.35 * (1 - smooth(dropHer, 0.3, 1)), litHis = 0.35 * (1 - smooth(dropHis, 0.3, 1));
  const handHer = {x: lerp(hHer.x + 10, 1150, wp(t, B.phoneHers + 0.15, B.phoneHers + 0.55)), y: lerp(hHer.y + 110, 1600, wp(t, B.phoneHers + 0.15, B.phoneHers + 0.55))};
  const handHis = {x: lerp(hHis.x - 10, -150, wp(t, B.phoneHis + 0.15, B.phoneHis + 0.55)), y: lerp(hHis.y + 110, 1600, wp(t, B.phoneHis + 0.15, B.phoneHis + 0.55))};
  return <g>
    <Far t={t} dim={0.1} />
    <g transform="translate(0 0)">
      <Person who="him" x={300} y={880} s={1.0} pose={him} />
      <Person who="her" x={790} y={880} s={1.0} pose={her} />
    </g>
    {/* phones slide into the pockets (pocket fronts drawn over them) */}
    <Phone id="ph1" x={hHer.x} y={hHer.y} rot={lerp(-8, 0, smooth(dropHer, 0, 0.6))} scale={lerp(0.9, 0.62, smooth(dropHer, 0, 0.8))} lit={litHer} thumb={0} caseColor={C.teal} skin={C.skinHer} halo={0.9} />
    <Phone id="ph2" x={hHis.x} y={hHis.y} rot={lerp(6, 0, smooth(dropHis, 0, 0.6))} scale={lerp(0.9, 0.62, smooth(dropHis, 0, 0.8))} lit={litHis} thumb={0} skin={C.skinHim} halo={0.9} />
    <Arm who="her" sx={1140} sy={1560} hx={handHer.x} hy={handHer.y} />
    <Arm who="him" sx={-60} sy={1560} hx={handHis.x} hy={handHis.y} />
    <g filter="url(#embS)">
      <path d="M 180 1130 L 420 1130 L 430 1260 L 170 1260 Z" fill={C.ivory} /><path d="M 180 1130 L 420 1130" stroke={C.red} strokeWidth={14} />
      <path d="M 670 1130 L 910 1130 L 920 1260 L 660 1260 Z" fill={C.mustardDeep} /><path d="M 670 1130 L 910 1130" stroke={C.mustard} strokeWidth={10} />
      <ellipse cx={790} cy={1190} rx={32} ry={14} fill={C.ivory} />
    </g>
    <Ledge y={1330} />
  </g>;
};

// ------------------------------------------------------------------------------------------ rack browse
const Browse: React.FC<{t: number; hook: Hook}> = ({t, hook}) => {
  const steps = [B.lineMove1, B.lineMove2, B.lineMove3];
  const st = steps.reduce((acc, s) => acc + smooth(t, s, s + 0.4), 0);
  const him = himPose(t, hook), her = herPose(t, hook);
  const pan = -st * 120;
  const ca = wp(t, 18.6, 19.5), cb = wp(t, 19.4, 20.3), cc = wp(t, 20.2, 20.8);
  const up = (k: number) => k <= 0 || k >= 1 ? 0 : smooth(k, 0, 0.35) * (1 - smooth(k, 0.75, 1));
  const clerkX = lerp(1350, -250, wp(t, 18.5, 20.8));
  const clerk: Pose = {look: [-0.6, 0.1], brow: 0, worry: 0, mouth: 'flat', happy: false, sweat: 0, gulp: 0, tilt: 0, bob: Math.abs(Math.sin(t * 7)) * -6, sq: 1, blink: blinkAt(t, 0.9), flush: 0};
  return <g>
    <g transform={`translate(${pan * 0.5} 0)`}><Far t={t} /></g>
    <g transform={planeT({x: 540, y: 960, z: 1}, 0.55)}><CardsSign x={540 + pan * 0.4} y={560} s={0.82} /></g>
    <g transform={`translate(${clerkX} 0)`}>
      <Person who="clerk" x={0} y={900} s={0.5} pose={clerk} />
      {/* price gun */}
      <g transform="translate(-70 1010)" filter="url(#embS)"><rect x={-30} y={-18} width={70} height={36} rx={8} fill={C.gold} /><rect x={-8} y={10} width={22} height={40} rx={6} fill={C.goldDeep} /></g>
    </g>
    <Person who="him" x={HIM_X} y={PY} s={PS} pose={him} />
    <Person who="her" x={HER_X} y={PY} s={PS} pose={her} />
    <Roll x={1030} y={1010} rot={12} />
    <Ledge y={1250} />
    {up(ca) > 0 && <g transform={`translate(${340} ${lerp(1330, 1060, up(ca))})`}><Cover kind={0} w={250} h={340} rot={-4} /></g>}
    {up(cb) > 0 && <g transform={`translate(${740} ${lerp(1330, 1060, up(cb))})`}><Cover kind={2} w={250} h={340} rot={4} /></g>}
    {up(cc) > 0 && <g transform={`translate(${540} ${lerp(1330, 1040, up(cc))})`}><Cover kind={3} w={270} h={360} rot={0} /></g>}
  </g>;
};

// ------------------------------------------------------------------------------------------ her pen
const PenOut: React.FC<{t: number; hook: Hook}> = ({t, hook}) => {
  const him = himPose(t, hook), her = herPose(t, hook);
  const clerk: Pose = {look: [-0.6, 0.1], brow: 0, worry: 0, mouth: 'flat', happy: false, sweat: 0, gulp: 0, tilt: 0, bob: 0, sq: 1 + 0.01 * Math.sin(t * 2), blink: blinkAt(t, 0.9), flush: 0};
  const z = 1 + 0.04 * wp(t, 20.8, 24.6);
  const cam = {x: 540, y: 980, z};
  const out = smooth(t, 21.3, 21.75);
  const capK = wp(t, 21.5, 22.0);
  const ding = wp(t, 20.8, 21.4);
  return <g>
    <g transform={planeT(cam, 0.3)}><Far t={t} dim={0.05} /></g>
    <g transform={planeT(cam, 0.55)}><CardsSign x={540} y={560} s={0.82} /></g>
    <g transform={planeT(cam, 0.7)}>
      <Person who="clerk" x={540} y={880} s={0.5} pose={clerk} />
      {ding > 0 && ding < 1 && <g opacity={1 - ding}><circle cx={540} cy={640} r={40 + ding * 150} fill="none" stroke={C.goldLite} strokeWidth={8} /></g>}
    </g>
    <g transform={planeT(cam, 0.95)}>
      <ellipse cx={540} cy={1080} rx={680} ry={440} fill="url(#haloGold)" opacity={0.9} />
      <Person who="him" x={HIM_X} y={PY} s={PS} pose={him} />
      <Person who="her" x={HER_X} y={PY} s={PS} pose={her} />
      <Ledge y={1250} />
      <g transform="translate(540 1080)"><OpenCard w={740} h={340} glow={0} rim sealK={sealK(t)} /></g>
      {/* her blue pen held out over the blank panel */}
      <g transform={`translate(${lerp(1100, 560, out)} ${lerp(1500, 1096, out)})`}>
        <PenSprite color={C.penBlue} sleeve={C.mustard} cuff={C.mustardDeep} skin={C.skinHer} tilt={lerp(-30, -76, out)} len={250} gold />
        {capK > 0 && capK < 1 && <g transform={`translate(${220 + capK * 80} ${-capK * 200 + capK * capK * 260}) rotate(${capK * 360})`}><Cap x={0} y={0} rot={0} /></g>}
      </g>
    </g>
  </g>;
};

// ------------------------------------------------------------------------------------------ vote board
const VoteScene: React.FC<{t: number}> = ({t}) => {
  const z = 1 + 0.02 * clamp((t - VOTE_AT) / 6);
  const a = smooth(t, B.cardA - 0.1, B.cardA + 0.3);
  const hw = textW(spec.cards.vote_header, `900 72px ${SANS}`) + 100;
  return <g transform={`translate(540 960) scale(${z}) translate(-540 -960)`}>
    <Far t={t} dim={0.3} />
    <g transform={`translate(540 545) scale(${a})`} opacity={clamp(a * 2)}>
      <g filter="url(#deck)"><rect x={-hw / 2} y={-62} width={hw} height={124} rx={18} fill={C.ivory} /></g>
      <rect x={-hw / 2 + 8} y={-54} width={hw - 16} height={108} rx={12} fill="none" stroke="url(#foil)" strokeWidth={7} />
      <text x={0} y={24} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={72} fill={C.plum}>{spec.cards.vote_header}</text>
    </g>
    <VoteTile letter="A" l1={spec.choices.A.l1} l2={spec.choices.A.l2} y={790} age={t - B.cardA} rot={-1.5} id="va" />
    <VoteTile letter="B" l1={spec.choices.B.l1} l2={spec.choices.B.l2} y={1015} age={t - B.cardB} rot={1.5} id="vb" />
  </g>;
};

const renderShot = (t: number, hook: Hook): React.ReactNode => {
  const id = shotAt(t);
  if (id === 'B1') return <LiftMedium t={t} hook={hook} />;
  if (id === 'B2') return <OpenClose t={t} />;
  if (id === 'S') return <CardInsert t={t} />;
  if (id === 'F') return <FaceClose t={t} hook={hook} />;
  if (id === 'CAL') return <Sticky t={t} />;
  if (id === 'L') return <Laugh t={t} hook={hook} />;
  if (id === 'P') return <Pockets t={t} hook={hook} />;
  if (id === 'M') return <Browse t={t} hook={hook} />;
  if (id === 'C') return <PenOut t={t} hook={hook} />;
  if (id === 'vote') return <VoteScene t={t} />;
  if (id === 'end') return <EndCard a={t - B.endcard} t={t} soft={smooth(t, B.endSoft, B.endSoft + 0.3)} glintK={((t - B.endcard) % 3) / 1.2} />;
  return <TwoShot t={t} hook={hook} />;
};

const Scene: React.FC<{hook: Hook}> = ({hook}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const inWipe = t >= WIPE_AT && t < VOTE_AT;
  const fold = FOLDS.find((f) => t >= f && t < f + FOLD_SHORT);
  const shuffleFast = (t >= 18.6 && t < 19.05) || (t >= 19.4 && t < 19.85) || (t >= 20.2 && t < 20.65);
  const fast = inWipe || fold !== undefined || shuffleFast;
  let body: React.ReactNode;
  if (inWipe) body = <FoldCover k={(t - WIPE_AT) / FOLD_DUR} old={renderShot(WIPE_AT - 0.01, hook)} fresh={<VoteScene t={t} />} />;
  else if (fold !== undefined) body = <FoldCover k={(t - fold) / FOLD_SHORT} old={renderShot(fold - 0.02, hook)} fresh={renderShot(t, hook)} />;
  else body = renderShot(t, hook);
  return <>
    <MotionBlurWhen fast={fast} samples={5} shutter={220}>
      <AbsoluteFill>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, background: C.berry}}>
          <Defs />
          {body}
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
          const age = t - s.from + (isHook ? 1 : 0.06);
          return <Strip key={i} text={s.text} y={s.y} age={age} out={isHook ? smooth(t, 2.8, 3.0) : smooth(t, s.to - 0.12, s.to)} size={comment ? 60 : 56} hot={comment} maxW={comment ? 760 : 1000} glintK={isHook ? 0 : (age - 0.3) / 0.7} />;
        })}
      </svg>
    </AbsoluteFill>
  </>;
};

export const Inside1: React.FC<{hook?: Hook}> = ({hook = 'a'}) => (
  <AbsoluteFill style={{background: C.berry}}>
    <Audio src={staticFile('audio/inside-ep1.wav')} volume={0.9} />
    <Scene hook={hook} />
  </AbsoluteFill>
);
