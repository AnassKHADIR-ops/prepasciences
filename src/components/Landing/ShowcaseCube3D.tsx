"use client";

import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { getImageProps, type StaticImageData } from "next/image";

export type CubeScreen = { img: StaticImageData; title: string };
export type CubeAccent = "violet" | "sapphire";

type CubeFaces = { faces: number[]; seen: number[]; cursor: number };
type Mode = "auto" | "drag" | "inertia" | "settle";
type Axis = "x" | "y" | "z";
type Layer = -1 | 0 | 1;
type Dir = 1 | -1;

type SpinSlice = {
  axis: Axis;
  layer: Layer;
  deg: number;
  delay: number;
  duration: number;
  elapsed: number;
};

type StepMove = {
  axis: Axis;
  layer: Layer;
  dir: Dir;
  duration: number;
  isUnwind?: boolean;
  reversing?: boolean;
};

type Vec3 = [number, number, number];
type Mat3 = [number, number, number, number, number, number, number, number, number];

const PER_FACE = 6.4;
const RESUME_DELAY = 2.8;
const TILT_X = -10;
const TILT_Y = -16;

const OPPOSITE = [2, 3, 0, 1, 5, 4];
const NORMALS: readonly (readonly [number, number, number])[] = [
  [0, 0, 1],
  [1, 0, 0],
  [0, 0, -1],
  [-1, 0, 0],
  [0, -1, 0],
  [0, 1, 0],
];

const CAP_UP_VECS: Record<4 | 5, readonly (readonly [number, number, number])[]> = {
  4: [
    [0, 0, -1],
    [-1, 0, 0],
    [0, 0, 1],
    [1, 0, 0],
  ],
  5: [
    [0, 0, 1],
    [1, 0, 0],
    [0, 0, -1],
    [-1, 0, 0],
  ],
};

const IDENTITY_MAT: Mat3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];

const mod = (a: number, b: number) => ((a % b) + b) % b;
const nearest = (deg: number, step: number) => Math.round(deg / step) * step;
const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
const smootherstep = (x: number) => x * x * x * (x * (x * 6 - 15) + 10);

const sideOf = (yaw: number) => mod(Math.round(-yaw / 90), 4);
const frontOf = (yaw: number, pitch: number) =>
  pitch <= -45 ? 4 : pitch >= 45 ? 5 : sideOf(yaw);

function readabilityEase(f: number) {
  const twoPi = 2 * Math.PI;
  return f - (0.8 * Math.sin(twoPi * f)) / twoPi + (0.08 * Math.sin(2 * twoPi * f)) / (2 * twoPi);
}

function yawToTurns(yaw: number, autoDir: 1 | -1) {
  const target = (-autoDir * yaw) / 90;
  const base = Math.floor(target);
  const frac = target - base;
  let f = frac;
  for (let i = 0; i < 6; i++) {
    const val = readabilityEase(f) - frac;
    const deriv = 1 - 0.8 * Math.cos(2 * Math.PI * f) + 0.08 * Math.cos(4 * Math.PI * f);
    f = clamp(f - val / Math.max(deriv, 0.15), 0, 1);
  }
  return base + f;
}

function yawOfFace(face: number, fromYaw: number) {
  const base = nearest(fromYaw, 90);
  const turns = Math.round((-face * 90 - base) / 90);
  return base + (mod(turns + 2, 4) - 2) * 90;
}

function rotVec90(axis: Axis, dir: Dir, v: Vec3): Vec3 {
  const [x, y, z] = v;
  if (axis === "x") return [x, -dir * z, dir * y];
  if (axis === "y") return [dir * z, y, -dir * x];
  return [-dir * y, dir * x, z];
}

function rotVecDeg(axis: Axis, angleDeg: number, v: Vec3): Vec3 {
  const r = (angleDeg * Math.PI) / 180;
  const c = Math.cos(r);
  const s = Math.sin(r);
  const [x, y, z] = v;
  if (axis === "x") return [x, y * c - z * s, y * s + z * c];
  if (axis === "y") return [x * c + z * s, y, -x * s + z * c];
  return [x * c - y * s, x * s + y * c, z];
}

function leftMulRot90(axis: Axis, dir: Dir, m: Mat3): Mat3 {
  const c0 = rotVec90(axis, dir, [m[0], m[3], m[6]]);
  const c1 = rotVec90(axis, dir, [m[1], m[4], m[7]]);
  const c2 = rotVec90(axis, dir, [m[2], m[5], m[8]]);
  return [c0[0], c1[0], c2[0], c0[1], c1[1], c2[1], c0[2], c1[2], c2[2]];
}

function matToCss(m: Mat3) {
  return `matrix3d(${m[0]},${m[3]},${m[6]},0,${m[1]},${m[4]},${m[7]},0,${m[2]},${m[5]},${m[8]},0,0,0,0,1)`;
}

function axisRotateCss(axis: Axis, deg: number) {
  if (axis === "x") return `rotateX(${deg.toFixed(2)}deg)`;
  if (axis === "y") return `rotateY(${deg.toFixed(2)}deg)`;
  return `rotateZ(${deg.toFixed(2)}deg)`;
}

function mulMatVec(m: Mat3, v: readonly [number, number, number]): Vec3 {
  return [
    m[0] * v[0] + m[1] * v[1] + m[2] * v[2],
    m[3] * v[0] + m[4] * v[1] + m[5] * v[2],
    m[6] * v[0] + m[7] * v[1] + m[8] * v[2],
  ];
}

function bestCapAlign(face: 4 | 5, yaw: number, pitch: number, lightSide: 1 | -1): number {
  let best = 0;
  let bestY = Infinity;
  const vecs = CAP_UP_VECS[face];
  for (let a = 0; a < 4; a++) {
    let v: Vec3 = [vecs[a][0], vecs[a][1], vecs[a][2]];
    v = rotVecDeg("y", yaw, v);
    v = rotVecDeg("x", pitch, v);
    v = rotVecDeg("y", TILT_Y * lightSide, v);
    v = rotVecDeg("x", TILT_X, v);
    if (v[1] < bestY) {
      bestY = v[1];
      best = a;
    }
  }
  return best;
}

function capMapping(face: 4 | 5, ix: number, iy: number, iz: number, alignSide: number) {
  if (face === 4) {
    if (alignSide === 1) return { col: 1 - iz, row: ix + 1, rot: -90 };
    if (alignSide === 2) return { col: 1 - ix, row: 1 - iz, rot: 180 };
    if (alignSide === 3) return { col: iz + 1, row: 1 - ix, rot: 90 };
    return { col: ix + 1, row: iz + 1, rot: 0 };
  }
  if (alignSide === 1) return { col: 1 - iz, row: 1 - ix, rot: 90 };
  if (alignSide === 2) return { col: 1 - ix, row: iz + 1, rot: 180 };
  if (alignSide === 3) return { col: iz + 1, row: ix + 1, rot: -90 };
  return { col: ix + 1, row: 1 - iz, rot: 0 };
}

// Au repos, le cube est dessiné en 6 faces pleines : même aspect que les 26 petits cubes, pour beaucoup moins de travail.
const CAP_ROT: Record<4 | 5, readonly number[]> = { 4: [0, -90, 180, 90], 5: [0, 90, 180, -90] };
// Les rainures : un liseré d'un pixel autour de chacune des 9 cases.
const GROOVES = ["to right", "to bottom"]
  .map((dir) => `linear-gradient(${dir}, rgba(255,255,255,0.06) 1px, transparent 1px, transparent calc(100% - 1px), rgba(255,255,255,0.06) calc(100% - 1px))`)
  .join(", ");

function capBorderRadius(col: number, row: number) {
  const tl = col === 0 && row === 0 ? "10px" : "0px";
  const tr = col === 2 && row === 0 ? "10px" : "0px";
  const bl = col === 0 && row === 2 ? "10px" : "0px";
  const br = col === 2 && row === 2 ? "10px" : "0px";
  return `${tl} ${tr} ${br} ${bl}`;
}

/** Éclairage studio avec reflet spéculaire pour la brillance projetée façon Resend. */
function computeLighting(normal: Vec3, yaw: number, pitch: number, lightSide: 1 | -1) {
  let v: Vec3 = rotVecDeg("y", yaw, normal);
  v = rotVecDeg("x", pitch, v);
  v = rotVecDeg("y", TILT_Y * lightSide, v);
  v = rotVecDeg("x", TILT_X, v);
  const lx = lightSide * -0.42;
  const ly = -0.5;
  const lz = 0.76;
  const key = Math.max(0, lx * v[0] + ly * v[1] + lz * v[2]);
  const shade = clamp((0.92 - key) * 0.56, 0, 0.52);
  // Éclat spéculaire doux lorsque la face passe sous le projecteur
  const sheen = Math.pow(key, 5) * 0.22;
  const shift = clamp(v[0] * 42, -32, 32);
  return { shade, sheen, shift };
}

type StickerDef = { face: number; col: number; row: number; transform: string };
type CubieDef = { id: string; home: Vec3; stickers: StickerDef[] };
type CubieState = { pos: Vec3; mat: Mat3 };

function buildCubies(): CubieDef[] {
  const list: CubieDef[] = [];
  for (let ix = -1; ix <= 1; ix++) {
    for (let iy = -1; iy <= 1; iy++) {
      for (let iz = -1; iz <= 1; iz++) {
        if (ix === 0 && iy === 0 && iz === 0) continue;
        const stickers: StickerDef[] = [];
        if (iz === 1) stickers.push({ face: 0, col: ix + 1, row: iy + 1, transform: "translateZ(calc(var(--u) / 2))" });
        if (ix === 1) stickers.push({ face: 1, col: 1 - iz, row: iy + 1, transform: "rotateY(90deg) translateZ(calc(var(--u) / 2))" });
        if (iz === -1) stickers.push({ face: 2, col: 1 - ix, row: iy + 1, transform: "rotateY(180deg) translateZ(calc(var(--u) / 2))" });
        if (ix === -1) stickers.push({ face: 3, col: iz + 1, row: iy + 1, transform: "rotateY(-90deg) translateZ(calc(var(--u) / 2))" });
        if (iy === -1) stickers.push({ face: 4, col: ix + 1, row: iz + 1, transform: "rotateX(90deg) translateZ(calc(var(--u) / 2))" });
        if (iy === 1) stickers.push({ face: 5, col: ix + 1, row: 1 - iz, transform: "rotateX(-90deg) translateZ(calc(var(--u) / 2))" });
        list.push({ id: `${ix},${iy},${iz}`, home: [ix, iy, iz], stickers });
      }
    }
  }
  return list;
}

const CUBIES = buildCubies();

const SHELL_FACES: { key: string; transform: string }[] = [
  { key: "f", transform: "translateZ(calc(var(--u) / 2 - 0.5px))" },
  { key: "r", transform: "rotateY(90deg) translateZ(calc(var(--u) / 2 - 0.5px))" },
  { key: "b", transform: "rotateY(180deg) translateZ(calc(var(--u) / 2 - 0.5px))" },
  { key: "l", transform: "rotateY(-90deg) translateZ(calc(var(--u) / 2 - 0.5px))" },
  { key: "u", transform: "rotateX(90deg) translateZ(calc(var(--u) / 2 - 0.5px))" },
  { key: "d", transform: "rotateX(-90deg) translateZ(calc(var(--u) / 2 - 0.5px))" },
];

const initialCubieStates = (): CubieState[] =>
  CUBIES.map((c) => ({ pos: [c.home[0], c.home[1], c.home[2]], mat: [...IDENTITY_MAT] as Mat3 }));

const isSolved = (states: CubieState[]) =>
  states.every(
    (st, i) =>
      st.pos[0] === CUBIES[i].home[0] &&
      st.pos[1] === CUBIES[i].home[1] &&
      st.pos[2] === CUBIES[i].home[2] &&
      st.mat[0] === 1 &&
      st.mat[4] === 1 &&
      st.mat[8] === 1
  );

const layerIndex = (axis: Axis): 0 | 1 | 2 => (axis === "x" ? 0 : axis === "y" ? 1 : 2);

type AnimPreset =
  | { kind: "fan"; slices: { axis: Axis; layer: Layer; deg: number; delay: number; duration: number }[] }
  | { kind: "cross"; seq: { axis: Axis; layer: Layer; dir: Dir }[] };

const ANIM_PRESETS: AnimPreset[] = [
  // Trio 3 axes : haut + droite + avant
  { kind: "cross", seq: [{ axis: "y", layer: -1, dir: -1 }, { axis: "x", layer: 1, dir: 1 }, { axis: "z", layer: 1, dir: 1 }] },
  // Éventail horizontal ample (3 rangées fluides)
  { kind: "fan", slices: [{ axis: "y", layer: -1, deg: -90, delay: 0, duration: 1.5 }, { axis: "y", layer: 0, deg: -64, delay: 0.12, duration: 1.5 }, { axis: "y", layer: 1, deg: -36, delay: 0.24, duration: 1.5 }] },
  // Trio 3 axes : colonne centrale + bas + arrière
  { kind: "cross", seq: [{ axis: "x", layer: 0, dir: -1 }, { axis: "y", layer: 1, dir: 1 }, { axis: "z", layer: -1, dir: -1 }] },
  // Éventail vertical ample (3 colonnes fluides)
  { kind: "fan", slices: [{ axis: "x", layer: -1, deg: 88, delay: 0, duration: 1.5 }, { axis: "x", layer: 0, deg: 62, delay: 0.12, duration: 1.5 }, { axis: "x", layer: 1, deg: 36, delay: 0.24, duration: 1.5 }] },
  // Trio 3 axes : gauche + tranche centrale Z + haut
  { kind: "cross", seq: [{ axis: "x", layer: -1, dir: 1 }, { axis: "z", layer: 0, dir: 1 }, { axis: "y", layer: -1, dir: 1 }] },
  // Contre-mouvement ample des 3 rangées
  { kind: "fan", slices: [{ axis: "y", layer: -1, deg: 84, delay: 0, duration: 1.6 }, { axis: "y", layer: 0, deg: -58, delay: 0.08, duration: 1.6 }, { axis: "y", layer: 1, deg: 84, delay: 0.16, duration: 1.6 }] },
  // Trio 3 axes : avant + rangée centrale + droite
  { kind: "cross", seq: [{ axis: "z", layer: 1, dir: -1 }, { axis: "y", layer: 0, dir: 1 }, { axis: "x", layer: 1, dir: -1 }] },
  // Éventail en profondeur ample (3 tranches Z)
  { kind: "fan", slices: [{ axis: "z", layer: 1, deg: 88, delay: 0, duration: 1.5 }, { axis: "z", layer: 0, deg: 62, delay: 0.12, duration: 1.5 }, { axis: "z", layer: -1, deg: 36, delay: 0.24, duration: 1.5 }] },
  // Trio 3 axes : bas + gauche + tranche centrale Z
  { kind: "cross", seq: [{ axis: "y", layer: 1, dir: -1 }, { axis: "x", layer: -1, dir: -1 }, { axis: "z", layer: 0, dir: -1 }] },
  // Contre-mouvement ample des 3 colonnes
  { kind: "fan", slices: [{ axis: "x", layer: -1, deg: -82, delay: 0, duration: 1.6 }, { axis: "x", layer: 0, deg: 56, delay: 0.08, duration: 1.6 }, { axis: "x", layer: 1, deg: -82, delay: 0.16, duration: 1.6 }] },
];

function buildRoundTrip(seq: { axis: Axis; layer: Layer; dir: Dir }[], moveDur: number): StepMove[] {
  const forward: StepMove[] = seq.map((m) => ({ ...m, duration: moveDur, isUnwind: false }));
  const backward: StepMove[] = [...seq]
    .reverse()
    .map((m) => ({ axis: m.axis, layer: m.layer, dir: (m.dir === 1 ? -1 : 1) as Dir, duration: moveDur, isUnwind: true }));
  return [...forward, ...backward];
}

function shuffledBag(length: number, avoidFirst: number): number[] {
  const bag = Array.from({ length }, (_, i) => i);
  for (let i = bag.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [bag[i], bag[j]] = [bag[j], bag[i]];
  }
  if (bag[0] === avoidFirst && bag.length > 1) {
    [bag[0], bag[1]] = [bag[1], bag[0]];
  }
  return bag;
}

const ACCENT_STYLES: Record<
  CubeAccent,
  {
    beamPrimary: string;
    beamSecondary: string;
    halo: string;
    floorGlow: string;
    pillBorder: string;
    pillText: string;
    glint: string;
    glintColor: string;
  }
> = {
  violet: {
    beamPrimary: "bg-[radial-gradient(ellipse_50%_55%_at_50%_20%,rgba(139,92,246,0.22),rgba(192,132,252,0.08)_45%,transparent_75%)]",
    beamSecondary: "bg-[radial-gradient(ellipse_45%_50%_at_50%_25%,rgba(129,140,248,0.16),transparent_72%)]",
    halo: "bg-[radial-gradient(circle,rgba(124,58,237,0.16)_0%,rgba(91,33,182,0.05)_46%,transparent_72%)]",
    floorGlow: "bg-[radial-gradient(ellipse_at_center,rgba(22,42,74,0.34)_0%,rgba(22,42,74,0.12)_45%,transparent_72%)]",
    pillBorder: "ring-1 ring-[#5B21B6]/15 bg-white/95 shadow-[0_8px_24px_-10px_rgba(91,33,182,0.22)]",
    pillText: "from-[#162A4A] via-[#5B21B6] to-[#162A4A]",
    glint: "via-violet-100/80",
    glintColor: "rgba(237,233,254,0.8)",
  },
  sapphire: {
    beamPrimary: "bg-[radial-gradient(ellipse_50%_55%_at_50%_20%,rgba(56,189,248,0.22),rgba(96,165,250,0.08)_45%,transparent_75%)]",
    beamSecondary: "bg-[radial-gradient(ellipse_45%_50%_at_50%_25%,rgba(251,191,36,0.15),transparent_72%)]",
    halo: "bg-[radial-gradient(circle,rgba(37,99,235,0.15)_0%,rgba(56,189,248,0.05)_46%,transparent_72%)]",
    floorGlow: "bg-[radial-gradient(ellipse_at_center,rgba(22,42,74,0.34)_0%,rgba(22,42,74,0.12)_45%,transparent_72%)]",
    pillBorder: "ring-1 ring-blue-600/15 bg-white/95 shadow-[0_8px_24px_-10px_rgba(29,78,216,0.2)]",
    pillText: "from-[#162A4A] via-[#1D4ED8] to-[#162A4A]",
    glint: "via-sky-100/80",
    glintColor: "rgba(224,242,254,0.8)",
  },
};

type ShowcaseCube3DProps = {
  screens: CubeScreen[];
  accent: CubeAccent;
  /** Côté d'où arrive le faisceau lumineux de studio ("left" ou "right"). */
  lightFrom?: "left" | "right";
  /** Décalage initial du sac de chorégraphies pour que les deux cubes ne fassent pas le même mouvement en même temps. */
  initialBagOffset?: number;
  label: string;
};

export function ShowcaseCube3D({
  screens,
  accent,
  lightFrom = "left",
  initialBagOffset = 0,
  label,
}: ShowcaseCube3DProps) {
  const N = screens.length;
  const styles = ACCENT_STYLES[accent];
  const lightSide: 1 | -1 = lightFrom === "left" ? 1 : -1;

  const [cube, setCube] = useState<CubeFaces>({
    faces: [0, 1, 2, 3, 4, 5],
    seen: [],
    // 4 et non 6 : les images du dessus et du dessous sont les premières à rejoindre les côtés
    cursor: 4,
  });
  const [frontFace, setFrontFace] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const screenIndex = cube.faces[frontFace] % N;
  const screen = screens[screenIndex];

  const faceUrls = useMemo(() => {
    return cube.faces.map((sIdx) => {
      const { props } = getImageProps({
        src: screens[sIdx % N].img,
        alt: "",
        width: 512,
        height: 512,
        quality: 75,
      });
      return props.src;
    });
  }, [cube.faces, screens, N]);

  const stageRef = useRef<HTMLDivElement>(null);
  const floatRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const cubeRef = useRef<HTMLDivElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);
  const cubieRefs = useRef<(HTMLDivElement | null)[]>([]);
  const hullRef = useRef<HTMLDivElement>(null);
  const cubiesRef = useRef<HTMLDivElement>(null);
  const hullCapRefs = useRef<(HTMLDivElement | null)[]>([]);
  const shadeRefs = useRef<Map<string, HTMLSpanElement>>(new Map());
  const sheenRefs = useRef<Map<string, HTMLSpanElement>>(new Map());
  const lastLitRef = useRef<Map<string, string>>(new Map());
  const lastFloatRef = useRef("");
  const lastHoverRef = useRef("");
  const capOuterRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const capBgRefs = useRef<Map<string, HTMLSpanElement>>(new Map());
  const capDecoRefs = useRef<Map<string, HTMLSpanElement[]>>(new Map());

  const phys = useRef({
    mode: "auto" as Mode,
    yaw: 0,
    pitch: 0,
    velYaw: 0,
    velPitch: 0,
    targetYaw: 0,
    targetPitch: 0,
    dragStartYaw: 0,
    dragStartPitch: 0,
    hoverX: 0,
    hoverY: 0,
    hoverTargetX: 0,
    hoverTargetY: 0,
    floatClock: initialBagOffset * 1.4,
    autoClock: 0,
    turnsOffset: 0,
    lastTurnIndex: -1,
    presetBag: Array.from(
      { length: ANIM_PRESETS.length },
      (_, i) => mod(i * 3 + initialBagOffset, ANIM_PRESETS.length)
    ),
    lastPresetIdx: -1,
    resumeTimer: 0,
    entrance: 0,
    visible: false,
    docVisible: true,
    hasEntered: false,
    lastFront: 0,
    lastCapAlignTop: -1,
    lastCapAlignBot: -1,
    cubiesDirty: true,
    solidShown: true,
    cubies: initialCubieStates(),
    spins: [] as SpinSlice[],
    spinSpeedBoost: 1,
    queue: [] as StepMove[],
    history: [] as { axis: Axis; layer: Layer; dir: Dir }[],
    activeMove: null as (StepMove & { elapsed: number }) | null,
  });

  const dragRef = useRef<{
    pointerId: number;
    x: number;
    y: number;
    lastX: number;
    lastY: number;
    lastTime: number;
    fromYaw: number;
    fromPitch: number;
    vx: number;
    vy: number;
    moved: boolean;
    gain: number;
  } | null>(null);
  const draggingRef = useRef(false);

  const pausedRef = useRef(paused);
  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  const reducedRef = useRef(reducedMotion);
  useEffect(() => {
    reducedRef.current = reducedMotion;
  }, [reducedMotion]);

  const snapSolved = useCallback(() => {
    const p = phys.current;
    p.cubies = initialCubieStates();
    p.spins = [];
    p.spinSpeedBoost = 1;
    p.queue = [];
    p.history = [];
    p.activeMove = null;
    p.cubiesDirty = true;
  }, []);

  const unwindToSolved = useCallback((fast = false) => {
    const p = phys.current;
    if (p.spins.length > 0) p.spinSpeedBoost = fast ? 3.2 : 2.0;

    const dur = fast ? 0.22 : 0.32;
    const toUnwind = (list: { axis: Axis; layer: Layer; dir: Dir }[]): StepMove[] =>
      [...list].reverse().map((m) => ({
        axis: m.axis,
        layer: m.layer,
        dir: (m.dir === 1 ? -1 : 1) as Dir,
        duration: dur,
        isUnwind: true,
      }));

    if (p.activeMove) {
      const mv = p.activeMove;
      const progress = clamp(mv.elapsed / mv.duration, 0, 1);
      if (mv.isUnwind) {
        mv.duration = dur;
        mv.elapsed = progress * dur;
        p.queue = p.queue.map((q) => ({ ...q, duration: dur }));
        return;
      }
      if (mv.reversing) {
        p.queue = toUnwind(p.history);
        return;
      }
      if (progress < 0.5) {
        mv.reversing = true;
        mv.duration = dur;
        mv.elapsed = progress * dur;
        p.queue = toUnwind(p.history);
      } else {
        mv.duration = dur;
        mv.elapsed = progress * dur;
        p.queue = toUnwind([...p.history, { axis: mv.axis, layer: mv.layer, dir: mv.dir }]);
      }
    } else if (p.history.length > 0) {
      p.queue = toUnwind(p.history);
    } else {
      p.queue = [];
    }
  }, []);

  const hasActiveAnim = () => {
    const p = phys.current;
    return p.spins.length > 0 || p.activeMove !== null || p.queue.length > 0;
  };

  const paint = useCallback(() => {
    const p = phys.current;
    const reduced = reducedRef.current;

    const floatWave = reduced ? 0 : Math.sin((2 * Math.PI * p.floatClock) / 6.4);
    const floatY = -7 * floatWave;
    const floatStr = floatY.toFixed(2);
    if (floatStr !== lastFloatRef.current) {
      lastFloatRef.current = floatStr;
      if (floatRef.current) {
        floatRef.current.style.transform = `translate3d(0, ${floatStr}px, 0)`;
      }
      if (shadowRef.current) {
        const s = 1 - 0.08 * floatWave;
        const o = 0.78 - 0.16 * floatWave;
        shadowRef.current.style.transform = `scale3d(${s.toFixed(3)}, ${s.toFixed(3)}, 1)`;
        shadowRef.current.style.opacity = o.toFixed(3);
      }
    }

    const hoverStr = `${p.hoverX.toFixed(2)},${p.hoverY.toFixed(2)}`;
    if (hoverStr !== lastHoverRef.current) {
      lastHoverRef.current = hoverStr;
      if (tiltRef.current) {
        tiltRef.current.style.transform = `translateZ(calc(var(--s) / -2)) rotateX(${p.hoverX.toFixed(2)}deg) rotateY(${p.hoverY.toFixed(2)}deg)`;
      }
    }

    const enterEase = reduced ? 1 : smootherstep(p.entrance);
    const scale = 0.94 + 0.06 * enterEase;
    const enterYaw = (lightSide === 1 ? -20 : 20) * (1 - enterEase);
    const totalYaw = p.yaw + enterYaw;
    if (cubeRef.current) {
      cubeRef.current.style.transform = `scale3d(${scale.toFixed(4)}, ${scale.toFixed(4)}, ${scale.toFixed(4)}) rotateX(${TILT_X}deg) rotateY(${TILT_Y * lightSide}deg) rotateX(${p.pitch.toFixed(2)}deg) rotateY(${totalYaw.toFixed(2)}deg)`;
    }

    const mv = p.activeMove;
    const mvAngle = mv ? mv.dir * 90 * smootherstep(clamp(mv.elapsed / mv.duration, 0, 1)) : 0;
    const mvIdx: 0 | 1 | 2 | null = mv ? layerIndex(mv.axis) : null;
    const spins = p.spins;
    const movingCubies = mv !== null || spins.length > 0;
    const litCache = lastLitRef.current;

    const applyStickerLight = (key: string, shade: number, sheen: number, shift: number) => {
      const shadeStr = shade.toFixed(3);
      const sheenZero = sheen < 0.01;
      const sheenStr = sheenZero ? "0" : sheen.toFixed(3);
      const shiftStr = sheenZero ? "" : shift.toFixed(1);
      const sig = `${shadeStr}|${sheenStr}|${shiftStr}`;
      const solid = key.startsWith("hull:");
      if (litCache.get(key) === sig) return;
      litCache.set(key, sig);

      const shadeEl = shadeRefs.current.get(key);
      if (shadeEl) shadeEl.style.opacity = shadeStr;
      const sheenEl = sheenRefs.current.get(key);
      if (sheenEl) {
        sheenEl.style.opacity = sheenStr;
        if (!sheenZero) {
          // le reflet de la coque est 6,7 fois plus large que celui d'une petite case
          sheenEl.style.transform = `translate3d(${solid ? (shift * 0.15).toFixed(2) : shiftStr}%, 0, 0)`;
        }
      }
    };

    const solid = !movingCubies && p.queue.length === 0 && isSolved(p.cubies);
    if (solid !== p.solidShown) {
      p.solidShown = solid;
      if (hullRef.current) hullRef.current.style.visibility = solid ? "visible" : "hidden";
      if (cubiesRef.current) cubiesRef.current.style.visibility = solid ? "hidden" : "visible";
      p.cubiesDirty = true;
    }

    if (solid) {
      NORMALS.forEach((n, face) => {
        const lit = computeLighting([n[0], n[1], n[2]], totalYaw, p.pitch, lightSide);
        applyStickerLight(`hull:${face}`, lit.shade, lit.sheen, lit.shift);
      });
    } else if (movingCubies || p.cubiesDirty) {
      for (let i = 0; i < CUBIES.length; i++) {
        const def = CUBIES[i];
        const st = p.cubies[i];
        const el = cubieRefs.current[i];

        let activeAxis: Axis | null = null;
        let activeAngle = 0;

        if (mv !== null && mvIdx !== null && st.pos[mvIdx] === mv.layer) {
          activeAxis = mv.axis;
          activeAngle = mvAngle;
        } else if (spins.length > 0) {
          for (let k = 0; k < spins.length; k++) {
            const sp = spins[k];
            if (st.pos[layerIndex(sp.axis)] === sp.layer) {
              const localT = clamp((sp.elapsed - sp.delay) / sp.duration, 0, 1);
              const wave = Math.sin(Math.PI * localT);
              activeAxis = sp.axis;
              activeAngle = sp.deg * wave * wave * (3 - 2 * wave);
              break;
            }
          }
        }

        if (el) {
          const prefix = activeAxis ? `${axisRotateCss(activeAxis, activeAngle)} ` : "";
          el.style.transform = `${prefix}translate3d(calc(var(--u) * ${st.pos[0]}), calc(var(--u) * ${st.pos[1]}), calc(var(--u) * ${st.pos[2]})) ${matToCss(st.mat)}`;
        }

        for (const sticker of def.stickers) {
          let normal = mulMatVec(st.mat, NORMALS[sticker.face]);
          if (activeAxis) normal = rotVecDeg(activeAxis, activeAngle, normal);
          const lit = computeLighting(normal, totalYaw, p.pitch, lightSide);
          applyStickerLight(`${def.id}:${sticker.face}`, lit.shade, lit.sheen, lit.shift);
        }
      }
      p.cubiesDirty = movingCubies;
    } else {
      // Entre deux mouvements d'une même séquence : les petits cubes restent, seule la lumière bouge.
      const faceLit = NORMALS.map((n) => computeLighting([n[0], n[1], n[2]], totalYaw, p.pitch, lightSide));
      for (let i = 0; i < CUBIES.length; i++) {
        const def = CUBIES[i];
        for (const sticker of def.stickers) {
          const mat = p.cubies[i].mat;
          const lit = isSolved(p.cubies)
            ? faceLit[sticker.face]
            : computeLighting(mulMatVec(mat, NORMALS[sticker.face]), totalYaw, p.pitch, lightSide);
          applyStickerLight(`${def.id}:${sticker.face}`, lit.shade, lit.sheen, lit.shift);
        }
      }
    }

    const alignTop = bestCapAlign(4, totalYaw, p.pitch, lightSide);
    const alignBot = bestCapAlign(5, totalYaw, p.pitch, lightSide);
    if (alignTop !== p.lastCapAlignTop || alignBot !== p.lastCapAlignBot) {
      p.lastCapAlignTop = alignTop;
      p.lastCapAlignBot = alignBot;
      ([4, 5] as const).forEach((face) => {
        const el = hullCapRefs.current[face];
        const rot = CAP_ROT[face][face === 4 ? alignTop : alignBot];
        if (el) el.style.transform = `${SHELL_FACES[face].transform.replace(/var\(--u\) \/ 2 - 0.5px/, "var(--s) / 2")} rotate(${rot}deg)`;
      });
      for (let i = 0; i < CUBIES.length; i++) {
        const def = CUBIES[i];
        for (const st of def.stickers) {
          if (st.face !== 4 && st.face !== 5) continue;
          const align = st.face === 4 ? alignTop : alignBot;
          const map = capMapping(st.face, def.home[0], def.home[1], def.home[2], align);
          const key = `${def.id}:${st.face}`;
          const radius = capBorderRadius(map.col, map.row);
          const outerEl = capOuterRefs.current.get(key);
          if (outerEl) {
            outerEl.style.transform = `${st.transform} rotate(${map.rot}deg)`;
            outerEl.style.borderRadius = radius;
          }
          const bgEl = capBgRefs.current.get(key);
          if (bgEl) bgEl.style.backgroundPosition = `${map.col * 50}% ${map.row * 50}%`;
          const decos = capDecoRefs.current.get(key);
          if (decos) {
            for (let d = 0; d < decos.length; d++) decos[d].style.borderRadius = radius;
          }
        }
      }
    }

    const f = frontOf(p.yaw, p.pitch);
    if (f !== p.lastFront) {
      p.lastFront = f;
      setFrontFace(f);
    }
  }, [lightSide]);

  const triggerNextPreset = useCallback(() => {
    const p = phys.current;
    if (p.presetBag.length === 0) {
      p.presetBag = shuffledBag(ANIM_PRESETS.length, p.lastPresetIdx);
    }
    const idx = p.presetBag.shift()!;
    p.lastPresetIdx = idx;
    const preset = ANIM_PRESETS[idx];

    if (preset.kind === "fan") {
      p.spinSpeedBoost = 1;
      p.spins = preset.slices.map((s) => ({ ...s, elapsed: 0 }));
    } else {
      const totalSteps = preset.seq.length * 2;
      const moveDur = clamp(2.1 / totalSteps, 0.32, 0.42);
      p.queue = buildRoundTrip(preset.seq, moveDur);
      p.history = [];
    }
  }, []);

  const stepCubeMoves = useCallback(
    (dt: number, allowNewAuto: boolean) => {
      const p = phys.current;

      if (p.spins.length > 0) {
        const effDt = dt * p.spinSpeedBoost;
        let allDone = true;
        for (let k = 0; k < p.spins.length; k++) {
          const sp = p.spins[k];
          sp.elapsed += effDt;
          if (sp.elapsed < sp.delay + sp.duration) allDone = false;
        }
        if (allDone) {
          p.spins = [];
          p.spinSpeedBoost = 1;
          p.cubiesDirty = true;
        }
      }

      if (!p.activeMove && p.queue.length > 0) {
        const next = p.queue.shift()!;
        p.activeMove = { ...next, elapsed: 0 };
        p.cubiesDirty = true;
      }

      if (p.activeMove) {
        if (p.activeMove.reversing) {
          p.activeMove.elapsed -= dt;
          if (p.activeMove.elapsed <= 0) {
            p.activeMove = null;
            p.cubiesDirty = true;
            if (isSolved(p.cubies)) p.history = [];
          }
        } else {
          p.activeMove.elapsed += dt;
          if (p.activeMove.elapsed >= p.activeMove.duration) {
            const { axis, layer, dir, isUnwind } = p.activeMove;
            const idx = layerIndex(axis);
            for (let i = 0; i < p.cubies.length; i++) {
              const st = p.cubies[i];
              if (st.pos[idx] === layer) {
                st.pos = rotVec90(axis, dir, st.pos);
                st.mat = leftMulRot90(axis, dir, st.mat);
              }
            }
            if (isUnwind) p.history.pop();
            else p.history.push({ axis, layer, dir });
            p.activeMove = null;
            p.cubiesDirty = true;
            if (isSolved(p.cubies)) p.history = [];
          }
        }
      }

      if (!allowNewAuto) return;
      const turns = p.turnsOffset + p.autoClock / PER_FACE;
      const n = Math.floor(turns);
      const f = turns - n;

      if (f >= 0.78 && hasActiveAnim()) {
        if (p.spins.length > 0 && p.spinSpeedBoost < 2.5) {
          p.spinSpeedBoost = 2.6;
        } else if (
          (p.activeMove && !p.activeMove.isUnwind && !p.activeMove.reversing) ||
          (!p.activeMove && p.history.length > 0)
        ) {
          unwindToSolved(true);
        }
        return;
      }

      if (f >= 0.22 && f < 0.4 && n !== p.lastTurnIndex && !hasActiveAnim()) {
        p.lastTurnIndex = n;
        triggerNextPreset();
      } else if ((f < 0.18 || f > 0.85) && !hasActiveAnim() && !isSolved(p.cubies)) {
        snapSolved();
      }
    },
    [snapSolved, triggerNextPreset, unwindToSolved]
  );

  const glideTo = useCallback(
    (targetYaw: number, targetPitch = 0, resumeLater = true) => {
      const p = phys.current;
      p.mode = "settle";
      p.velYaw = 0;
      p.velPitch = 0;
      p.targetYaw = targetYaw;
      p.targetPitch = clamp(targetPitch, -90, 90);
      p.resumeTimer = resumeLater ? RESUME_DELAY : 0;
      if (reducedRef.current) {
        snapSolved();
        p.yaw = targetYaw;
        p.pitch = p.targetPitch;
        paint();
      } else {
        unwindToSolved(true);
      }
    },
    [paint, snapSolved, unwindToSolved]
  );

  const syncAutoFromCurrent = useCallback(() => {
    const p = phys.current;
    p.autoClock = 0;
    p.turnsOffset = yawToTurns(p.yaw, lightSide);
    p.lastTurnIndex = Math.floor(p.turnsOffset);
    p.mode = "auto";
  }, [lightSide]);

  const stepFace = useCallback(
    (dir: 1 | -1) => {
      const p = phys.current;
      glideTo(yawOfFace(mod(sideOf(p.yaw) + dir, 4), p.yaw), 0);
    },
    [glideTo]
  );

  const togglePause = useCallback(() => {
    setPaused((prev) => {
      const nextPaused = !prev;
      if (!nextPaused && !reducedRef.current) {
        syncAutoFromCurrent();
      } else if (nextPaused) {
        const p = phys.current;
        p.mode = "settle";
        p.targetYaw = nearest(p.yaw, 90);
        p.targetPitch = 0;
        p.velYaw = 0;
        unwindToSolved(true);
      }
      return nextPaused;
    });
  }, [syncAutoFromCurrent, unwindToSolved]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      setReducedMotion(mq.matches);
      reducedRef.current = mq.matches;
      if (mq.matches) {
        const p = phys.current;
        p.entrance = 1;
        p.hoverX = 0;
        p.hoverY = 0;
        snapSolved();
        p.yaw = nearest(p.yaw, 90);
        p.pitch = 0;
        paint();
      }
    };
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [paint, snapSolved]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        phys.current.visible = entry.isIntersecting;
        if (entry.isIntersecting && !phys.current.hasEntered) {
          phys.current.hasEntered = true;
          if (reducedRef.current) phys.current.entrance = 1;
        }
      },
      { threshold: 0.12 }
    );
    observer.observe(el);
    const onVis = () => {
      phys.current.docVisible = !document.hidden;
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  useEffect(() => {
    if (draggingRef.current) return;
    const timer = window.setTimeout(() => {
      if (draggingRef.current) return;
      setCube((c) => {
        const curScreen = c.faces[frontFace];
        const seen = c.seen.includes(curScreen) ? c.seen : [...c.seen, curScreen];
        const hidden = OPPOSITE[frontFace];
        if (!seen.includes(c.faces[hidden])) {
          return seen === c.seen ? c : { ...c, seen };
        }
        let nextCursor = c.cursor;
        let guard = 0;
        // seuls les 4 côtés comptent : le dessus et le dessous ne viennent jamais devant d'eux-mêmes
        const sides = c.faces.slice(0, 4);
        while (sides.includes(mod(nextCursor, N)) && guard < N) {
          nextCursor++;
          guard++;
        }
        const nextScreen = mod(nextCursor, N);
        if (c.faces[hidden] === nextScreen) {
          return seen === c.seen ? c : { ...c, seen };
        }
        const faces = [...c.faces];
        faces[hidden] = nextScreen;
        return { faces, seen, cursor: nextCursor + 1 };
      });
    }, 850);
    return () => window.clearTimeout(timer);
  }, [frontFace, N]);

  // Peinture synchrone avant le premier affichage (zéro flash / zéro saut de transform)
  useLayoutEffect(() => {
    paint();
  }, [paint]);

  useEffect(() => {
    paint();
    let raf = 0;
    let last = 0;

    const tick = (now: number) => {
      const p = phys.current;
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0.016;
      last = now;

      if (p.visible && p.docVisible) {
        if (p.hasEntered && p.entrance < 1) {
          p.entrance = reducedRef.current ? 1 : Math.min(1, p.entrance + dt / 1.0);
        }

        const hoverK = 1 - Math.exp(-dt * 8);
        p.hoverX += (p.hoverTargetX - p.hoverX) * hoverK;
        p.hoverY += (p.hoverTargetY - p.hoverY) * hoverK;

        if (!reducedRef.current && p.mode !== "drag") p.floatClock += dt;

        if (p.mode === "drag") {
          // Déroule en douceur toute tranche encore ouverte pendant que le doigt tient le cube
          stepCubeMoves(dt, false);
        } else if (p.mode === "auto") {
          if (!pausedRef.current && !reducedRef.current && p.hasEntered) {
            p.autoClock += dt;
            const turns = p.turnsOffset + p.autoClock / PER_FACE;
            const n = Math.floor(turns);
            const f = turns - n;
            // Le sens de rotation s'ouvre naturellement vers le centre de la page pour chaque cube !
            const targetYaw = -lightSide * 90 * (n + readabilityEase(f));
            const targetPitch = 9 * Math.sin((2 * Math.PI * p.autoClock) / 16.5);
            p.yaw = targetYaw;
            p.pitch += (targetPitch - p.pitch) * (1 - Math.exp(-dt * 10));
            stepCubeMoves(dt, true);
          }
        } else if (p.mode === "inertia") {
          p.yaw += p.velYaw * dt;
          p.pitch = clamp(p.pitch + p.velPitch * dt, -90, 90);
          // Freinage plus souple façon Resend : chaque glisser file avec élégance
          const damping = Math.exp(-dt * 3.6);
          p.velYaw *= damping;
          p.velPitch *= damping;
          stepCubeMoves(dt, false);

          if (Math.hypot(p.velYaw, p.velPitch) < 26) {
            const snapTarget = (val: number, start: number) => {
              const t = nearest(val, 90);
              const delta = val - start;
              return t === nearest(start, 90) && Math.abs(delta) > 16
                ? t + Math.sign(delta) * 90
                : t;
            };
            p.targetYaw = snapTarget(p.yaw, p.dragStartYaw);
            p.targetPitch = clamp(snapTarget(p.pitch, p.dragStartPitch), -90, 90);
            p.mode = "settle";
            p.resumeTimer = RESUME_DELAY;
          }
        } else if (p.mode === "settle") {
          const sk = 1 - Math.exp(-dt * 6.5);
          p.yaw += (p.targetYaw - p.yaw) * sk;
          p.pitch += (p.targetPitch - p.pitch) * sk;
          stepCubeMoves(dt, false);

          const settled =
            Math.abs(p.targetYaw - p.yaw) < 0.08 &&
            Math.abs(p.targetPitch - p.pitch) < 0.08 &&
            !hasActiveAnim();
          if (settled && !pausedRef.current && !reducedRef.current) {
            p.yaw = p.targetYaw;
            p.pitch = p.targetPitch;
            p.resumeTimer -= dt;
            if (p.resumeTimer <= 0) {
              syncAutoFromCurrent();
            }
          }
        }

        paint();
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [lightSide, paint, stepCubeMoves, syncAutoFromCurrent]);

  const onPointerDown = (e: React.PointerEvent) => {
    // Ignore un second doigt si une interaction est déjà en cours
    if (dragRef.current !== null) return;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* ignore sur Safari iOS si le pointeur vient d'être annulé */
    }
    const p = phys.current;
    // Transfère l'angle résiduel d'entrée dans p.yaw pour zéro saut visuel si saisi dès l'arrivée
    if (p.entrance < 1) {
      const enterEase = reducedRef.current ? 1 : smootherstep(p.entrance);
      p.yaw += (lightSide === 1 ? -20 : 20) * (1 - enterEase);
      p.entrance = 1;
    }
    p.mode = "drag";
    p.hasEntered = true;
    p.visible = true; // garantit la boucle rAF active même en bord d'écran mobile
    p.velYaw = 0;
    p.velPitch = 0;
    p.resumeTimer = RESUME_DELAY;
    draggingRef.current = true;
    e.currentTarget.classList.remove("cursor-grab");
    e.currentTarget.classList.add("cursor-grabbing");
    dragRef.current = {
      pointerId: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY,
      lastTime: performance.now(),
      fromYaw: p.yaw,
      fromPitch: p.pitch,
      vx: 0,
      vy: 0,
      moved: false,
      // Un point de la face avant (à s/2 du centre) se déplace alors comme le doigt.
      gain: 115 / (cubeRef.current?.offsetWidth || 240),
    };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const p = phys.current;
    const d = dragRef.current;

    if (!d) {
      if (e.pointerType !== "mouse" || reducedRef.current) return;
      const r = e.currentTarget.getBoundingClientRect();
      p.hoverTargetX = -((e.clientY - r.top) / r.height - 0.5) * 8;
      p.hoverTargetY = ((e.clientX - r.left) / r.width - 0.5) * 12;
      return;
    }

    if (e.pointerId !== d.pointerId) return;

    const now = performance.now();
    const dt = Math.max((now - d.lastTime) / 1000, 0.008);
    // 100 % naturel : glisser gauche → droite tourne la face avant vers la droite avec le doigt.
    const gain = d.gain;
    const instVx = ((e.clientX - d.lastX) * gain) / dt;
    const instVy = (-(e.clientY - d.lastY) * gain) / dt;
    d.vx = d.vx * 0.5 + instVx * 0.5;
    d.vy = d.vy * 0.5 + instVy * 0.5;
    d.lastX = e.clientX;
    d.lastY = e.clientY;
    d.lastTime = now;

    const totalDx = e.clientX - d.x;
    const totalDy = e.clientY - d.y;
    d.moved ||= Math.abs(totalDx) + Math.abs(totalDy) > 5;

    // Mise à jour instantanée des refs UNIQUEMENT : le rAF unique peint une seule fois par image (0 lag mobile !)
    p.yaw = d.fromYaw + totalDx * gain;
    p.pitch = clamp(d.fromPitch - totalDy * gain, -89, 89);
  };

  const finishDrag = (e: React.PointerEvent, cancelled: boolean) => {
    const d = dragRef.current;
    if (!d || e.pointerId !== d.pointerId) return;
    dragRef.current = null;
    draggingRef.current = false;
    e.currentTarget.classList.remove("cursor-grabbing");
    e.currentTarget.classList.add("cursor-grab");

    const p = phys.current;
    if (cancelled) {
      glideTo(nearest(p.yaw, 90), clamp(nearest(p.pitch, 90), -90, 90));
      return;
    }
    if (!d.moved) {
      stepFace(1);
      return;
    }

    unwindToSolved(true);
    const idleMs = performance.now() - d.lastTime;
    const decay = idleMs > 110 ? 0 : 1;
    p.dragStartYaw = d.fromYaw;
    p.dragStartPitch = d.fromPitch;
    p.velYaw = clamp(d.vx * decay, -540, 540);
    p.velPitch = clamp(d.vy * decay, -420, 420);
    p.mode = "inertia";
  };

  const onPointerUp = (e: React.PointerEvent) => finishDrag(e, false);
  const onPointerCancel = (e: React.PointerEvent) => finishDrag(e, true);
  const onLostPointerCapture = (e: React.PointerEvent) => finishDrag(e, true);

  const onPointerLeave = () => {
    phys.current.hoverTargetX = 0;
    phys.current.hoverTargetY = 0;
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const p = phys.current;
    if (e.key === " ") {
      e.preventDefault();
      togglePause();
      return;
    }
    if (e.key === "ArrowRight") {
      e.preventDefault();
      stepFace(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      stepFace(-1);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      glideTo(nearest(p.yaw, 90), clamp(nearest(p.pitch, 90) + 90, -90, 90));
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      glideTo(nearest(p.yaw, 90), clamp(nearest(p.pitch, 90) - 90, -90, 90));
    }
  };

  const beamAnim =
    lightFrom === "left"
      ? "motion-safe:animate-[apercu-beam_8s_ease-in-out_infinite]"
      : "motion-safe:animate-[apercu-beam-right_8s_ease-in-out_infinite]";

  return (
    <div className="relative flex flex-col items-center justify-center py-6 sm:py-8">
      {/* Lumière de studio douce en pur dégradé radial (zéro filter: blur coûteux pour le GPU) */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -top-10 h-[115%] w-72 sm:w-96 ${styles.beamPrimary} ${
          lightFrom === "left" ? "left-0 sm:left-4 origin-top-left" : "right-0 sm:right-4 origin-top-right"
        } ${beamAnim}`}
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute top-0 h-[100%] w-60 sm:w-72 ${styles.beamSecondary} ${
          lightFrom === "left" ? "left-12 -rotate-6" : "right-12 rotate-6"
        }`}
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[380px] w-[380px] sm:h-[580px] sm:w-[580px] rounded-full ${styles.halo}`}
      />

      {/* Capsule éditoriale claire du titre de la face active AU-DESSUS du cube */}
      <div className="relative z-10 mb-8 sm:mb-10 min-h-11 flex items-center justify-center" aria-live="polite">
        <span
          key={screenIndex}
          className={`inline-flex items-center rounded-full px-5 py-1.5 sm:py-2 ${styles.pillBorder} motion-safe:animate-[apercu-in_0.45s_cubic-bezier(0.22,1,0.36,1)]`}
        >
          <span
            className={`font-display text-base sm:text-xl font-bold tracking-[-0.02em] bg-linear-to-r ${styles.pillText} bg-clip-text text-transparent`}
          >
            {screen.title}
          </span>
        </span>
      </div>

      {/* Scène 3D interactive agrandie */}
      <div
        ref={stageRef}
        role="group"
        tabIndex={0}
        aria-label={`${label} — ${screen.title}. Glissez pour tourner sur les 6 faces, flèches clavier, Espace pour mettre en pause.`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        onLostPointerCapture={onLostPointerCapture}
        onPointerLeave={onPointerLeave}
        onKeyDown={onKeyDown}
        className="relative z-10 w-fit select-none touch-none cursor-grab rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-[#5B21B6] [--s:clamp(220px,min(64vw,48vh),480px)] sm:[--s:clamp(280px,min(70vw,54vh),480px)] lg:[--s:clamp(400px,38vw,520px)] [--u:calc(var(--s)/3)]"
        style={{ perspective: "2000px", touchAction: "none", WebkitUserSelect: "none" }}
      >
        <div ref={floatRef} className="transform-3d">
          <div ref={tiltRef} className="transform-3d">
            {/* IMPORTANT : ne pas mettre `transform` en prop React sur les éléments pilotés par paint()
                sinon chaque re-rendu (setFrontFace / setCube) réinitialise brutalement l'angle sous le doigt ! */}
            <div
              ref={cubeRef}
              className="relative grid place-items-center transform-3d will-change-transform"
              style={{
                width: "var(--s)",
                height: "var(--s)",
              }}
            >
              <div ref={hullRef} className="absolute inset-0 transform-3d">
                {SHELL_FACES.map((sf, face) => (
                  <div
                    key={sf.key}
                    ref={(el) => {
                      hullCapRefs.current[face] = el;
                    }}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 overflow-hidden rounded-[10px] bg-[#080F24] backface-hidden"
                    style={{ transform: sf.transform.replace("var(--u) / 2 - 0.5px", "var(--s) / 2") }}
                  >
                    <span className="block h-full w-full bg-cover" style={{ backgroundImage: `url("${faceUrls[face]}")` }} />
                    <span className="absolute inset-0" style={{ backgroundImage: GROOVES, backgroundSize: "calc(100% / 3) calc(100% / 3)" }} />
                    <span
                      ref={(el) => {
                        if (el) shadeRefs.current.set(`hull:${face}`, el);
                        else shadeRefs.current.delete(`hull:${face}`);
                      }}
                      className="absolute inset-0 bg-[#04060F]"
                    />
                    <span className="absolute inset-0 overflow-hidden">
                      <span
                        ref={(el) => {
                          if (el) sheenRefs.current.set(`hull:${face}`, el);
                          else sheenRefs.current.delete(`hull:${face}`);
                        }}
                        className="absolute inset-y-0 -left-1/3 w-[166.667%]"
                        style={{
                          backgroundImage: `linear-gradient(90deg, transparent, ${styles.glintColor} 37.5%, transparent 75%)`,
                          backgroundSize: "20% 100%",
                        }}
                      />
                    </span>
                  </div>
                ))}
              </div>

              <div ref={cubiesRef} className="absolute inset-0 grid place-items-center transform-3d" style={{ visibility: "hidden" }}>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute rounded-full bg-[#050711]"
                style={{ width: "calc(var(--s) * 0.62)", height: "calc(var(--s) * 0.62)" }}
              />

              {CUBIES.map((def, i) => (
                <div
                  key={def.id}
                  ref={(el) => {
                    cubieRefs.current[i] = el;
                  }}
                  className="absolute transform-3d"
                  style={{
                    width: "var(--u)",
                    height: "var(--u)",
                  }}
                >
                  {/* seulement les côtés intérieurs : les extérieurs sont cachés sous les images */}
                  {SHELL_FACES.filter((_, face) => !def.stickers.some((st) => st.face === face)).map((sf) => (
                    <span
                      key={sf.key}
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-[#0B0E1D] ring-1 ring-inset ring-white/[0.06] backface-hidden"
                      style={{ transform: sf.transform }}
                    />
                  ))}

                  {def.stickers.map((st) => {
                    const key = `${def.id}:${st.face}`;
                    const isCap = st.face === 4 || st.face === 5;
                    const map = isCap
                      ? capMapping(st.face as 4 | 5, def.home[0], def.home[1], def.home[2], 0)
                      : { col: st.col, row: st.row, rot: 0 };
                    const bgPos = `${map.col * 50}% ${map.row * 50}%`;
                    const radius = capBorderRadius(map.col, map.row);
                    return (
                      <div
                        key={st.face}
                        ref={
                          isCap
                            ? (el) => {
                                if (el) capOuterRefs.current.set(key, el);
                                else capOuterRefs.current.delete(key);
                              }
                            : undefined
                        }
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 overflow-hidden bg-[#080F24] backface-hidden"
                        style={
                          isCap
                            ? undefined
                            : {
                                transform: st.transform,
                                borderRadius: radius,
                              }
                        }
                      >
                        <span
                          ref={
                            isCap
                              ? (el) => {
                                  if (el) capBgRefs.current.set(key, el);
                                  else capBgRefs.current.delete(key);
                                }
                              : undefined
                          }
                          className="block h-full w-full bg-no-repeat"
                          style={
                            isCap
                              ? {
                                  backgroundImage: `url("${faceUrls[st.face]}")`,
                                  backgroundSize: "300% 300%",
                                }
                              : {
                                  backgroundImage: `url("${faceUrls[st.face]}")`,
                                  backgroundSize: "300% 300%",
                                  backgroundPosition: bgPos,
                                }
                          }
                        />

                        <span
                          ref={
                            isCap
                              ? (el) => {
                                  const arr = capDecoRefs.current.get(key) ?? [];
                                  if (el) arr[0] = el;
                                  capDecoRefs.current.set(key, arr);
                                }
                              : undefined
                          }
                          className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/[0.06]"
                          style={isCap ? undefined : { borderRadius: radius }}
                        />

                        <span
                          ref={(el) => {
                            if (el) shadeRefs.current.set(key, el);
                            else shadeRefs.current.delete(key);
                            if (isCap) {
                              const arr = capDecoRefs.current.get(key) ?? [];
                              if (el) arr[1] = el;
                              capDecoRefs.current.set(key, arr);
                            }
                          }}
                          className="pointer-events-none absolute inset-0 bg-[#04060F]"
                          style={isCap ? undefined : { borderRadius: radius }}
                        />

                        {/* Reflet spéculaire brillant balayé par la lumière du projecteur */}
                        <span
                          ref={
                            isCap
                              ? (el) => {
                                  const arr = capDecoRefs.current.get(key) ?? [];
                                  if (el) arr[2] = el;
                                  capDecoRefs.current.set(key, arr);
                                }
                              : undefined
                          }
                          className="pointer-events-none absolute inset-0 overflow-hidden"
                          style={isCap ? undefined : { borderRadius: radius }}
                        >
                          <span
                            ref={(el) => {
                              if (el) sheenRefs.current.set(key, el);
                              else sheenRefs.current.delete(key);
                            }}
                            className={`absolute -inset-y-1/4 left-0 w-3/4 -skew-x-12 bg-linear-to-r from-transparent ${styles.glint} to-transparent`}
                          />
                        </span>
                      </div>
                    );
                  })}
                </div>
              ))}
              </div>
            </div>
          </div>
        </div>

        {/* Reflet lumineux au sol teinté selon la matière, synchronisé avec le flottement */}
        <div
          ref={shadowRef}
          aria-hidden="true"
          className={`pointer-events-none mx-auto mt-10 h-10 w-4/5 ${styles.floorGlow}`}
        />
      </div>
    </div>
  );
}
