'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { AnimatePresence, motion } from 'framer-motion';
import { Pause, Play, RotateCcw, Search, Sparkles, X, ZoomIn, ZoomOut } from 'lucide-react';
import { LOVE_LANGUAGES } from '@/lib/loveLanguages';

const SERIF_STACK = '"Cormorant Garamond", "Didot", "Baskerville", Georgia, "Times New Roman", serif';
const CYCLE_SECONDS = 32;

const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const seededRandom = (seed: number) => {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
};

// High-DPI multilingual "I love you" CanvasTexture for rose petals (no slow shadowBlur — shader adds glow)
function createPetalTextTexture(variantIndex: number, size: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, size, size);

  const scale = size / 1024;
  const rand = seededRandom(42 + variantIndex * 997);
  const pool = [...LOVE_LANGUAGES];
  const offset = (variantIndex * 37) % pool.length;
  const rotated = [...pool.slice(offset), ...pool.slice(0, offset)];
  for (let i = rotated.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [rotated[i], rotated[j]] = [rotated[j], rotated[i]];
  }

  const featured = [
    "I love you",
    "Je t'aime",
    "Te amo",
    "मैं तुमसे प्यार करता हूँ",
    "Ti amo",
    "愛してる",
    "Σ' αγαπώ",
    "Ich liebe dich",
    "사랑해",
    "أحبك",
    "Nakupenda",
    "Я тебя люблю",
    "Anh yêu em",
    "Seni seviyorum",
  ];

  const rows = 26;
  const rowStep = size / rows;
  let cursor = 0;

  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';

  for (let r = 0; r < rows; r++) {
    const v = 1 - r / (rows - 1);
    const fontSize = Math.max(12, Math.round((25 + (1 - Math.abs(v - 0.72)) * 9 + (rand() - 0.5) * 3) * scale));
    const y = (r + 0.55) * rowStep;
    let x = -rand() * 140 * scale;

    while (x < size + 80 * scale) {
      let phrase: string;
      if (r >= 1 && r <= 12 && rand() < 0.24) {
        phrase = featured[Math.floor(rand() * featured.length)];
      } else {
        phrase = rotated[cursor % rotated.length].text;
        cursor++;
      }

      const italic = rand() > 0.3 ? 'italic ' : '';
      const weight = rand() > 0.55 ? '500 ' : '400 ';
      ctx.font = `${italic}${weight}${fontSize}px ${SERIF_STACK}`;

      const alpha = Math.max(0.32, Math.min(1, 0.42 + Math.pow(v, 0.75) * 0.58 - rand() * 0.12));
      ctx.fillStyle = `rgba(255, 240, 246, ${alpha.toFixed(2)})`;
      ctx.fillText(phrase, x, y);

      const width = ctx.measureText(phrase).width;
      x += width + (20 + rand() * 18) * scale;
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

// High-DPI emerald/mint "I love you" CanvasTexture for stem & leaves
function createFoliageTextTexture(repeatX = 1, repeatY = 1, fontPx = 28, size = 512): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, size, size);

  const scale = size / 1024;
  const scaledFont = Math.max(12, Math.round(fontPx * scale));
  const rand = seededRandom(143 + fontPx * 31);
  const rows = Math.floor(size / (scaledFont * 1.22));
  let idx = 0;

  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';

  for (let r = 0; r < rows; r++) {
    const y = (r + 0.5) * (size / rows);
    let x = -rand() * 100 * scale;
    while (x < size + 60 * scale) {
      const phrase = LOVE_LANGUAGES[idx % LOVE_LANGUAGES.length].text;
      idx++;
      const italic = rand() > 0.35 ? 'italic ' : '';
      ctx.font = `${italic}500 ${scaledFont}px ${SERIF_STACK}`;
      const alpha = 0.65 + rand() * 0.35;
      ctx.fillStyle = `rgba(220, 255, 238, ${alpha.toFixed(2)})`;
      ctx.fillText(phrase, x, y);
      x += ctx.measureText(phrase).width + 18 * scale;
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 2;
  tex.needsUpdate = true;
  return tex;
}

// Sculpted cupped rose petal geometry with rolled upper lip
function createPetalGeometry(cupDepth: number, curlAmount: number, waveAmp: number): THREE.BufferGeometry {
  const segU = 22;
  const segV = 24;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV; // 0 = base, 1 = tip
    const widthEnv = Math.sin(Math.pow(v, 0.58) * Math.PI * 0.92);
    const halfW = 0.14 + widthEnv * 0.52;

    for (let iu = 0; iu <= segU; iu++) {
      const uNorm = iu / segU; // 0..1
      const u = (uNorm - 0.5) * 2; // -1..1

      const x = u * halfW;
      // Gently rounded upper arch
      const tipArch = Math.cos(u * Math.PI * 0.42) * 0.09 * Math.pow(v, 1.8);
      const y = v * 1.12 + tipArch;

      // Cup inward across width & gently forward along height
      const cup = -Math.pow(Math.abs(u), 1.9) * cupDepth * Math.sin(v * Math.PI * 0.95);
      // Graceful outward lip curl near upper rim
      const curl = v > 0.56 ? Math.pow((v - 0.56) / 0.44, 2.05) * curlAmount * (0.45 + 0.55 * (1 - u * u * 0.35)) : 0;
      // Slight rose-petal ruffle
      const ruffle = Math.sin(u * Math.PI * 1.5) * waveAmp * Math.pow(v, 2.2);
      const dome = Math.sin(v * Math.PI) * 0.14;

      const z = dome + cup + curl + ruffle;
      positions.push(x, y, z);
      uvs.push(uNorm, v);
    }
  }

  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * (segU + 1) + iu;
      const b = a + 1;
      const c = a + (segU + 1);
      const d = c + 1;
      indices.push(a, b, d, a, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

// Curved serrated rose leaf geometry
function createLeafGeometry(): THREE.BufferGeometry {
  const segU = 16;
  const segV = 24;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV; // 0 = stem attach, 1 = tip
    const baseEnv = Math.sin(Math.pow(v, 0.72) * Math.PI);
    const serration = 1 + (v > 0.12 && v < 0.94 ? 0.09 * Math.sin(v * Math.PI * 13) : 0);
    const halfW = baseEnv * 0.56 * serration;

    for (let iu = 0; iu <= segU; iu++) {
      const uNorm = iu / segU;
      const u = (uNorm - 0.5) * 2;
      const x = u * halfW;
      const y = v * 1.48;
      // Gentle V-fold along midrib and graceful downward droop
      const midribFold = Math.abs(u) * 0.12 * Math.sin(v * Math.PI);
      const droop = -Math.pow(v, 1.8) * 0.42;
      const z = droop + midribFold;
      positions.push(x, y, z);
      uvs.push(uNorm, v);
    }
  }

  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * (segU + 1) + iu;
      const b = a + 1;
      const c = a + (segU + 1);
      const d = c + 1;
      indices.push(a, b, d, a, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

// Petal shader: velvety burgundy-black backing + luminous 143-language text + blush-white rim glow
const PETAL_VERTEX = `
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewPos;
  void main() {
    vUv = uv;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewPos = -mvPos.xyz;
    vNormalView = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const PETAL_FRAGMENT = `
  uniform sampler2D uMap;
  uniform float uOpacity;
  uniform float uLayerShade;
  uniform float uTime;
  uniform float uPhaseShift;
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewPos;

  void main() {
    // Organic rounded rose petal alpha silhouette
    float u = (vUv.x - 0.5) * 2.0;
    float v = vUv.y;
    float topCurve = 0.96 - 0.14 * pow(abs(u), 2.3) + 0.025 * sin(u * 3.14159);
    float sideFade = 1.0 - smoothstep(0.76, 1.0, abs(u) / max(0.24, sin(pow(clamp(v, 0.001, 0.999), 0.55) * 2.85)));
    float topFade = 1.0 - smoothstep(topCurve - 0.07, topCurve, v);
    float botFade = smoothstep(0.0, 0.10, v);
    float shape = sideFade * topFade * botFade;
    if (shape < 0.015) discard;

    // Text density sample
    vec4 tex = texture2D(uMap, vUv);
    float textMask = tex.a;

    // Rim & lip proximity
    float edgeDist = max(abs(u) * 0.95, smoothstep(topCurve - 0.22, topCurve, v));
    float tipGlow = smoothstep(0.45, 0.98, v);
    float rimLine = smoothstep(0.74, 0.97, edgeDist) * (0.45 + 0.55 * tipGlow);

    // Subtle Fresnel highlight
    float fresnel = pow(1.0 - abs(dot(normalize(vNormalView), normalize(vViewPos))), 2.2);

    // Soft breathing shimmer
    float shimmer = 0.92 + 0.08 * sin(uTime * 1.4 + uPhaseShift + v * 4.5);

    // Deep velvet base keeps macro text crisp & readable
    vec3 velvetDark = vec3(0.06, 0.015, 0.04);
    vec3 velvetMid = vec3(0.26, 0.055, 0.14);
    vec3 baseCol = mix(velvetDark, velvetMid, pow(v, 1.4) * uLayerShade);

    // Text color gradient: deep wine -> magenta rose -> radiant blush ivory on rim
    vec3 textDeep = vec3(0.68, 0.20, 0.39);
    vec3 textMid = vec3(0.94, 0.50, 0.67);
    vec3 textTip = vec3(1.00, 0.88, 0.93);
    vec3 textCol = mix(textDeep, textMid, smoothstep(0.10, 0.62, v));
    textCol = mix(textCol, textTip, smoothstep(0.62, 0.97, v) * 0.92 + rimLine * 0.35);

    vec3 rimCol = mix(vec3(0.95, 0.56, 0.72), vec3(1.0, 0.94, 0.96), tipGlow);

    vec3 color = baseCol;
    color += textCol * textMask * (0.78 + 0.55 * uLayerShade) * shimmer;
    color += rimCol * rimLine * 0.68 * shimmer;
    color += vec3(0.95, 0.58, 0.74) * fresnel * 0.22 * tipGlow;

    float alpha = shape * uOpacity * clamp(0.84 + textMask * 0.16 + rimLine * 0.12, 0.0, 1.0);
    gl_FragColor = vec4(color, alpha);
  }
`;

// Foliage (stem/leaves/sepals) shader
const FOLIAGE_FRAGMENT = `
  uniform sampler2D uMap;
  uniform float uOpacity;
  uniform float uIsLeaf;
  uniform float uTime;
  varying vec2 vUv;

  void main() {
    float alphaShape = 1.0;
    float edgeGlow = 0.0;
    if (uIsLeaf > 0.5) {
      float u = (vUv.x - 0.5) * 2.0;
      float v = vUv.y;
      float edge = abs(u);
      alphaShape = (1.0 - smoothstep(0.82, 1.0, edge)) * smoothstep(0.0, 0.08, v) * (1.0 - smoothstep(0.90, 1.0, v));
      if (alphaShape < 0.02) discard;
      edgeGlow = smoothstep(0.68, 0.98, edge) + smoothstep(0.76, 0.98, v) * 0.7;
    }

    vec4 tex = texture2D(uMap, vUv);
    float shimmer = 0.9 + 0.1 * sin(uTime * 1.2 + vUv.y * 6.0);
    vec3 baseCol = mix(vec3(0.03, 0.10, 0.07), vec3(0.09, 0.26, 0.19), vUv.y);
    vec3 textCol = mix(vec3(0.42, 0.78, 0.62), vec3(0.80, 0.97, 0.88), vUv.y * 0.7 + edgeGlow * 0.4);
    vec3 color = baseCol + textCol * tex.a * 1.15 * shimmer + vec3(0.65, 0.95, 0.82) * edgeGlow * 0.5;
    gl_FragColor = vec4(color, alphaShape * uOpacity * 0.94);
  }
`;

// Crisp 4-point diamond twinkling stars shader
const STAR_VERTEX = `
  attribute float aSize;
  attribute float aPhase;
  attribute vec3 aColor;
  uniform float uTime;
  uniform float uPixelRatio;
  varying float vTwinkle;
  varying vec3 vColor;
  void main() {
    vColor = aColor;
    vTwinkle = 0.45 + 0.55 * sin(uTime * (1.1 + fract(aPhase) * 1.8) + aPhase * 6.2831);
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * uPixelRatio * (0.75 + 0.45 * vTwinkle) * (20.0 / max(4.0, -mvPos.z));
    gl_Position = projectionMatrix * mvPos;
  }
`;

const STAR_FRAGMENT = `
  varying float vTwinkle;
  varying vec3 vColor;
  void main() {
    vec2 p = gl_PointCoord - 0.5;
    float ax = abs(p.x);
    float ay = abs(p.y);
    // Concave 4-point sparkle flare
    float core = exp(-dot(p, p) * 28.0);
    float spikeX = exp(-ay * 26.0) * exp(-ax * 5.2);
    float spikeY = exp(-ax * 26.0) * exp(-ay * 5.2);
    float sparkle = clamp(core * 1.15 + (spikeX + spikeY) * 0.85, 0.0, 1.0);
    if (sparkle < 0.02) discard;
    gl_FragColor = vec4(vColor * (1.0 + core * 0.4), sparkle * vTwinkle);
  }
`;

// Morphing stardust particle shader
const DUST_VERTEX = `
  attribute vec3 aStart;
  attribute vec3 aTarget;
  attribute float aSize;
  attribute float aPhase;
  attribute vec3 aColor;
  uniform float uMorph;
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uAlpha;
  varying float vAlpha;
  varying vec3 vColor;
  void main() {
    float swirl = (1.0 - uMorph) * 1.35 * sin(aPhase * 6.2831 + uTime * 0.8);
    vec3 pos = mix(aStart, aTarget, uMorph);
    // Gentle helical drift while coalescing
    float angle = swirl * (1.0 - uMorph * 0.8);
    float c = cos(angle);
    float s = sin(angle);
    pos.xz = mat2(c, -s, s, c) * pos.xz;
    // Ambient floating shimmer once bloomed
    pos.y += sin(uTime * 0.9 + aPhase * 12.0) * (0.04 + (1.0 - uMorph) * 0.14);
    pos.x += cos(uTime * 0.7 + aPhase * 9.0) * (0.03 + (1.0 - uMorph) * 0.12);

    vColor = aColor;
    vAlpha = uAlpha * (0.45 + 0.55 * sin(uTime * 1.7 + aPhase * 18.0));
    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = aSize * uPixelRatio * (18.0 / max(2.5, -mvPos.z));
    gl_Position = projectionMatrix * mvPos;
  }
`;

const DUST_FRAGMENT = `
  varying float vAlpha;
  varying vec3 vColor;
  void main() {
    vec2 p = gl_PointCoord - 0.5;
    float d = length(p);
    if (d > 0.5) discard;
    float glow = pow(1.0 - d * 2.0, 2.2);
    gl_FragColor = vec4(vColor, glow * vAlpha);
  }
`;

interface PetalEntry {
  pivot: THREE.Group;
  mat: THREE.ShaderMaterial;
  closedTilt: number;
  openTilt: number;
  baseY: number;
  baseRadius: number;
  openRadiusBoost: number;
  whorlIdx: number;
}

export default function LoveRose() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);

  const [isAutoTour, setIsAutoTour] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const [isMacroView, setIsMacroView] = useState(false);
  const [showHeadline, setShowHeadline] = useState(true);
  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const [langQuery, setLangQuery] = useState('');
  const [tickerIdx, setTickerIdx] = useState(0);

  // Refs for syncing UI buttons with Three.js loop without re-creating scene
  const stateRef = useRef({
    tourTime: 0,
    isAutoTour: true,
    isPaused: false,
    isMacroView: false,
    showHeadline: true,
    manualYaw: -0.2,
    manualPitch: 0.56,
    manualDist: 8.6,
    manualTargetY: -0.35,
    isDragging: false,
    lastX: 0,
    lastY: 0,
    visible: true,
    bloomOverride: null as number | null,
  });

  useEffect(() => {
    stateRef.current.isAutoTour = isAutoTour;
    stateRef.current.isPaused = isPaused;
    stateRef.current.isMacroView = isMacroView;
  }, [isAutoTour, isPaused, isMacroView]);

  // Subtle rotating language showcase in the bottom corner
  useEffect(() => {
    const id = setInterval(() => {
      setTickerIdx((prev) => (prev + 1) % LOVE_LANGUAGES.length);
    }, 2200);
    return () => clearInterval(id);
  }, []);

  const filteredLanguages = useMemo(() => {
    const q = langQuery.trim().toLowerCase();
    if (!q) return LOVE_LANGUAGES;
    return LOVE_LANGUAGES.filter(
      (item) =>
        item.lang.toLowerCase().includes(q) ||
        item.text.toLowerCase().includes(q)
    );
  }, [langQuery]);

  // Main Three.js scene setup
  useEffect(() => {
    const host = canvasHostRef.current;
    const section = sectionRef.current;
    if (!host || !section) return;

    const width = host.clientWidth || 800;
    const height = host.clientHeight || 680;
    const isMobile = width < 640;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0.35, 9.2);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isMobile,
      alpha: true,
      powerPreference: 'default',
    });
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    host.appendChild(renderer.domElement);

    const roseGroup = new THREE.Group();
    roseGroup.position.set(0, 0.86, 0);
    scene.add(roseGroup);

    // Build textures (lighter on mobile, zero slow shadowBlur)
    const texSize = isMobile ? 512 : 768;
    const petalTextures = [0, 1, 2].map((v) => createPetalTextTexture(v, texSize));
    const stemTexture = createFoliageTextTexture(2, 5, 30, 512);
    const leafTexture = createFoliageTextTexture(1, 1, 26, 512);

    // -----------------------------------------
    // 1. MULTI-WHORL 3D PARAMETRIC ROSE PETALS
    // -----------------------------------------
    const petalGeos = [
      createPetalGeometry(0.46, 0.12, 0.03), // tight inner core
      createPetalGeometry(0.40, 0.24, 0.04), // mid inner
      createPetalGeometry(0.32, 0.42, 0.06), // mid
      createPetalGeometry(0.24, 0.58, 0.07), // outer lush
    ];

    const whorls = [
      { count: 6, scale: 0.72, baseR: 0.06, boostR: 0.07, baseY: 0.10, closedTilt: 0.12, openTilt: 0.28, geoIdx: 0, shade: 0.72 },
      { count: 7, scale: 0.90, baseR: 0.11, boostR: 0.11, baseY: 0.04, closedTilt: 0.20, openTilt: 0.44, geoIdx: 0, shade: 0.80 },
      { count: 8, scale: 1.06, baseR: 0.17, boostR: 0.15, baseY: -0.02, closedTilt: 0.28, openTilt: 0.62, geoIdx: 1, shade: 0.88 },
      { count: 9, scale: 1.20, baseR: 0.22, boostR: 0.19, baseY: -0.08, closedTilt: 0.36, openTilt: 0.80, geoIdx: 2, shade: 0.94 },
      { count: 10, scale: 1.32, baseR: 0.27, boostR: 0.22, baseY: -0.14, closedTilt: 0.44, openTilt: 0.96, geoIdx: 3, shade: 1.0 },
      { count: 10, scale: 1.44, baseR: 0.32, boostR: 0.25, baseY: -0.20, closedTilt: 0.52, openTilt: 1.12, geoIdx: 3, shade: 1.04 },
    ];

    const petals: PetalEntry[] = [];
    const goldenAngle = 2.399963229728653;
    let petalIdx = 0;

    whorls.forEach((w, whorlIdx) => {
      for (let i = 0; i < w.count; i++) {
        const angle = (i / w.count) * Math.PI * 2 + whorlIdx * goldenAngle;
        const pivot = new THREE.Group();
        pivot.rotation.order = 'YXZ';
        pivot.rotation.y = angle;

        const mat = new THREE.ShaderMaterial({
          vertexShader: PETAL_VERTEX,
          fragmentShader: PETAL_FRAGMENT,
          transparent: true,
          side: THREE.DoubleSide,
          depthWrite: true,
          uniforms: {
            uMap: { value: petalTextures[petalIdx % petalTextures.length] },
            uOpacity: { value: 0 },
            uLayerShade: { value: w.shade },
            uTime: { value: 0 },
            uPhaseShift: { value: petalIdx * 0.47 },
          },
        });

        const mesh = new THREE.Mesh(petalGeos[w.geoIdx], mat);
        // Slightly jitter petal height/scale for organic look
        const jitter = 0.94 + Math.sin(petalIdx * 12.9898) * 0.06;
        mesh.scale.set(w.scale * jitter, w.scale * (0.96 + (petalIdx % 3) * 0.03), w.scale);
        mesh.position.set(0, 0, w.baseR);

        pivot.add(mesh);
        pivot.position.set(0, w.baseY, 0);
        roseGroup.add(pivot);

        petals.push({
          pivot,
          mat,
          closedTilt: w.closedTilt,
          openTilt: w.openTilt,
          baseY: w.baseY,
          baseRadius: w.baseR,
          openRadiusBoost: w.boostR,
          whorlIdx,
        });
        petalIdx++;
      }
    });

    // -----------------------------------------
    // 2. CURVED STEM, CALYX SEPALS & 2 LEAVES
    // -----------------------------------------
    const stemCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.22, 0),
      new THREE.Vector3(0.06, -0.95, 0.04),
      new THREE.Vector3(-0.08, -1.85, 0.12),
      new THREE.Vector3(-0.34, -2.65, 0.18),
      new THREE.Vector3(-0.56, -3.30, 0.22),
    ]);
    const stemGeo = new THREE.TubeGeometry(stemCurve, 44, 0.115, 16, false);
    const stemMat = new THREE.ShaderMaterial({
      vertexShader: PETAL_VERTEX,
      fragmentShader: FOLIAGE_FRAGMENT,
      transparent: true,
      uniforms: {
        uMap: { value: stemTexture },
        uOpacity: { value: 0 },
        uIsLeaf: { value: 0 },
        uTime: { value: 0 },
      },
    });
    const stemMesh = new THREE.Mesh(stemGeo, stemMat);
    roseGroup.add(stemMesh);

    const leafGeo = createLeafGeometry();
    const leafMat = new THREE.ShaderMaterial({
      vertexShader: PETAL_VERTEX,
      fragmentShader: FOLIAGE_FRAGMENT,
      transparent: true,
      side: THREE.DoubleSide,
      uniforms: {
        uMap: { value: leafTexture },
        uOpacity: { value: 0 },
        uIsLeaf: { value: 1 },
        uTime: { value: 0 },
      },
    });

    // Upper-right leaf rotated toward viewer so both leaves read clearly
    const leafRightPos = stemCurve.getPoint(0.36);
    const leafRight = new THREE.Mesh(leafGeo, leafMat);
    leafRight.position.copy(leafRightPos);
    leafRight.rotation.set(0.38, -0.45, -1.02);
    leafRight.scale.set(0.88, 0.94, 0.88);
    roseGroup.add(leafRight);

    // Larger lower-left leaf (mirrors the reel!)
    const leafLeftPos = stemCurve.getPoint(0.60);
    const leafLeft = new THREE.Mesh(leafGeo, leafMat);
    leafLeft.position.copy(leafLeftPos);
    leafLeft.rotation.set(0.38, 0.28, 1.05);
    leafLeft.scale.set(1.08, 1.12, 1.08);
    roseGroup.add(leafLeft);

    // 5 slender calyx sepals beneath the bloom
    const sepals: THREE.Group[] = [];
    for (let i = 0; i < 5; i++) {
      const sp = new THREE.Group();
      sp.rotation.order = 'YXZ';
      sp.rotation.y = (i / 5) * Math.PI * 2 + 0.35;
      const sepalMesh = new THREE.Mesh(leafGeo, leafMat);
      sepalMesh.scale.set(0.32, 0.72, 0.38);
      sepalMesh.position.set(0, -0.25, 0.28);
      sp.add(sepalMesh);
      roseGroup.add(sp);
      sepals.push(sp);
    }

    // -----------------------------------------
    // 3. TWINKLING 4-POINT DIAMOND STARFIELD
    // -----------------------------------------
    const starCount = isMobile ? 180 : 260;
    const starPos = new Float32Array(starCount * 3);
    const starSize = new Float32Array(starCount);
    const starPhase = new Float32Array(starCount);
    const starColor = new Float32Array(starCount * 3);
    const starPalette = [
      new THREE.Color('#ffffff'),
      new THREE.Color('#ffe8be'),
      new THREE.Color('#ffc4dc'),
      new THREE.Color('#d8bfff'),
    ];
    const rand = seededRandom(2026);
    for (let i = 0; i < starCount; i++) {
      const r = 10 + rand() * 18;
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);
      starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = r * Math.cos(phi) * 0.85;
      starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta) - 3;
      starSize[i] = 0.85 + Math.pow(rand(), 2.2) * 3.4;
      starPhase[i] = rand();
      const c = starPalette[Math.floor(rand() * starPalette.length)];
      starColor[i * 3] = c.r;
      starColor[i * 3 + 1] = c.g;
      starColor[i * 3 + 2] = c.b;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    starGeo.setAttribute('aSize', new THREE.BufferAttribute(starSize, 1));
    starGeo.setAttribute('aPhase', new THREE.BufferAttribute(starPhase, 1));
    starGeo.setAttribute('aColor', new THREE.BufferAttribute(starColor, 3));
    const starMat = new THREE.ShaderMaterial({
      vertexShader: STAR_VERTEX,
      fragmentShader: STAR_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: dpr },
      },
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // -----------------------------------------
    // 4. MORPHING STARDUST CLOUD (INTRO -> ROSE)
    // -----------------------------------------
    const dustCount = isMobile ? 1100 : 1900;
    const dustStart = new Float32Array(dustCount * 3);
    const dustTarget = new Float32Array(dustCount * 3);
    const dustSize = new Float32Array(dustCount);
    const dustPhase = new Float32Array(dustCount);
    const dustColor = new Float32Array(dustCount * 3);

    const pinkColors = [
      new THREE.Color('#fff2f7'),
      new THREE.Color('#f9bfd4'),
      new THREE.Color('#e87aa2'),
      new THREE.Color('#c84d78'),
    ];
    const greenColors = [
      new THREE.Color('#c9f7e1'),
      new THREE.Color('#78c7a3'),
      new THREE.Color('#478f71'),
    ];

    for (let i = 0; i < dustCount; i++) {
      const isFoliage = i > dustCount * 0.8;
      dustPhase[i] = rand();
      dustSize[i] = isFoliage ? 0.6 + rand() * 1.1 : 0.7 + Math.pow(rand(), 1.6) * 1.6;

      if (!isFoliage) {
        // Diffused rose stardust cloud silhouette (matches screenshot intro!)
        const cloudR = Math.pow(rand(), 0.55) * 3.1;
        const a = rand() * Math.PI * 2;
        const b = Math.acos(2 * rand() - 1);
        dustStart[i * 3] = cloudR * Math.sin(b) * Math.cos(a) * 1.08;
        dustStart[i * 3 + 1] = cloudR * Math.cos(b) * 0.85 + 0.5;
        dustStart[i * 3 + 2] = cloudR * Math.sin(b) * Math.sin(a) * 0.9;

        // Target positions on blooming rose head
        const tR = Math.pow(rand(), 0.52) * 1.95;
        const tA = rand() * Math.PI * 2;
        const tH = Math.sin(rand() * Math.PI) * 1.15 - 0.1;
        dustTarget[i * 3] = Math.cos(tA) * tR;
        dustTarget[i * 3 + 1] = tH + 0.55;
        dustTarget[i * 3 + 2] = Math.sin(tA) * tR;

        const c = pinkColors[Math.floor(rand() * pinkColors.length)];
        dustColor[i * 3] = c.r;
        dustColor[i * 3 + 1] = c.g;
        dustColor[i * 3 + 2] = c.b;
      } else {
        // Faint sage-green ghost of stem & leaves in intro
        const t = rand();
        const pt = stemCurve.getPoint(t);
        const side = (rand() - 0.5) * 1.8;
        dustStart[i * 3] = pt.x + side * (0.65 + (1 - t) * 0.5);
        dustStart[i * 3 + 1] = pt.y + (rand() - 0.5) * 0.9;
        dustStart[i * 3 + 2] = pt.z + (rand() - 0.5) * 1.2;

        dustTarget[i * 3] = pt.x + (rand() - 0.5) * 0.35;
        dustTarget[i * 3 + 1] = pt.y + (rand() - 0.5) * 0.2;
        dustTarget[i * 3 + 2] = pt.z + (rand() - 0.5) * 0.35;

        const c = greenColors[Math.floor(rand() * greenColors.length)];
        dustColor[i * 3] = c.r;
        dustColor[i * 3 + 1] = c.g;
        dustColor[i * 3 + 2] = c.b;
      }
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustStart, 3));
    dustGeo.setAttribute('aStart', new THREE.BufferAttribute(dustStart, 3));
    dustGeo.setAttribute('aTarget', new THREE.BufferAttribute(dustTarget, 3));
    dustGeo.setAttribute('aSize', new THREE.BufferAttribute(dustSize, 1));
    dustGeo.setAttribute('aPhase', new THREE.BufferAttribute(dustPhase, 1));
    dustGeo.setAttribute('aColor', new THREE.BufferAttribute(dustColor, 3));
    const dustMat = new THREE.ShaderMaterial({
      vertexShader: DUST_VERTEX,
      fragmentShader: DUST_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uMorph: { value: 0 },
        uTime: { value: 0 },
        uPixelRatio: { value: dpr },
        uAlpha: { value: 0.92 },
      },
    });
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    roseGroup.add(dustPoints);

    // -----------------------------------------
    // 5. SWEEPING ELLIPTICAL ORBITAL RIBBON
    // -----------------------------------------
    const ribbonCount = isMobile ? 420 : 700;
    const ribbonPos = new Float32Array(ribbonCount * 3);
    const ribbonSize = new Float32Array(ribbonCount);
    const ribbonPhase = new Float32Array(ribbonCount);
    const ribbonColor = new Float32Array(ribbonCount * 3);
    for (let i = 0; i < ribbonCount; i++) {
      const t = (i / ribbonCount) * Math.PI * 2;
      const spread = (rand() - 0.5) * 0.22;
      const rx = 3.2 + spread;
      const rz = 1.65 + spread * 0.5;
      ribbonPos[i * 3] = Math.cos(t) * rx;
      ribbonPos[i * 3 + 1] = Math.sin(t) * 0.14 + (rand() - 0.5) * 0.08;
      ribbonPos[i * 3 + 2] = Math.sin(t) * rz;
      ribbonSize[i] = 0.35 + Math.pow(rand(), 2) * 1.1;
      ribbonPhase[i] = rand();
      const c = starPalette[Math.floor(rand() * 3)]; // white, gold, soft pink
      ribbonColor[i * 3] = c.r;
      ribbonColor[i * 3 + 1] = c.g;
      ribbonColor[i * 3 + 2] = c.b;
    }
    const ribbonGeo = new THREE.BufferGeometry();
    ribbonGeo.setAttribute('position', new THREE.BufferAttribute(ribbonPos, 3));
    ribbonGeo.setAttribute('aSize', new THREE.BufferAttribute(ribbonSize, 1));
    ribbonGeo.setAttribute('aPhase', new THREE.BufferAttribute(ribbonPhase, 1));
    ribbonGeo.setAttribute('aColor', new THREE.BufferAttribute(ribbonColor, 3));
    const ribbonMat = new THREE.ShaderMaterial({
      vertexShader: STAR_VERTEX,
      fragmentShader: STAR_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: dpr },
      },
    });
    const ribbon = new THREE.Points(ribbonGeo, ribbonMat);
    ribbon.position.set(0, -0.35, 0);
    ribbon.rotation.set(0.32, 0, -0.36);
    roseGroup.add(ribbon);

    // -----------------------------------------
    // Resize & Intersection Observers
    // -----------------------------------------
    const resizeObs = new ResizeObserver(() => {
      const w = host.clientWidth || 800;
      const h = host.clientHeight || 680;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObs.observe(host);

    const io = new IntersectionObserver(
      ([entry]) => {
        stateRef.current.visible = entry.isIntersecting;
        if (entry.isIntersecting && !rafId) {
          lastNow = performance.now();
          rafId = requestAnimationFrame(animate);
        }
      },
      { threshold: 0.05 }
    );
    io.observe(section);

    // -----------------------------------------
    // Camera Animation Helpers
    // -----------------------------------------
    const camPos = new THREE.Vector3();
    const camLook = new THREE.Vector3();
    const currentCamPos = new THREE.Vector3(0, 0.35, 9.2);
    const currentCamLook = new THREE.Vector3(0, -0.35, 0);

    let rafId = 0;
    let lastNow = performance.now();
    let elapsedTotal = 0;

    const animate = (now: number) => {
      if (!stateRef.current.visible) {
        rafId = 0;
        return;
      }
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - lastNow) / 1000);
      lastNow = now;

      elapsedTotal += dt;
      const st = stateRef.current;

      if (st.isAutoTour && !st.isPaused) {
        st.tourTime = (st.tourTime + dt) % CYCLE_SECONDS;
      }

      const t = st.tourTime;

      // Determine morph/bloom/opacity states
      let morph = 1;
      let petalOpacity = 1;
      let foliageOpacity = 1;
      let bloom = 1;
      let dustAlpha = 0.28;
      let ribbonScale = 1;

      if (st.isAutoTour) {
        // 0-3s: pure stardust cloud
        // 3-6.5s: coalesce into closed rosebud
        // 6.5-12.5s: unfurl into full lush bloom
        // 12.5-17s: top-down spiral reveal
        // 17-26.5s: macro petal dive (read 143 languages!)
        // 26.5-32s: pull-back hero shot
        morph = smoothstep(1.2, 5.2, t);
        petalOpacity = smoothstep(2.4, 5.6, t);
        foliageOpacity = smoothstep(2.2, 5.4, t);
        bloom = smoothstep(6.2, 13.0, t);
        dustAlpha = lerp(0.95, 0.22, smoothstep(3.2, 7.5, t));
        ribbonScale = smoothstep(5.5, 9.0, t);

        const nextHeadline = t < 5.6;
        if (nextHeadline !== st.showHeadline) {
          st.showHeadline = nextHeadline;
          setShowHeadline(nextHeadline);
        }

        // Camera keyframes across the 32s dreamcore sequence
        if (t < 6.0) {
          const p = smoothstep(0, 6.0, t);
          camPos.set(lerp(0, 0.45, p), lerp(-0.2, 0.25, p), lerp(9.8, 8.2, p));
          camLook.set(0, lerp(-0.85, -0.78, p), 0);
        } else if (t < 12.5) {
          const p = smoothstep(6.0, 12.5, t);
          camPos.set(lerp(0.45, 1.55, p), lerp(0.25, 3.65, p), lerp(8.2, 6.2, p));
          camLook.set(0, lerp(-0.78, 0.12, p), 0);
        } else if (t < 16.5) {
          const p = smoothstep(12.5, 16.5, t);
          camPos.set(lerp(1.55, 0.25, p), lerp(3.65, 5.55, p), lerp(6.2, 2.3, p));
          camLook.set(0, lerp(0.12, 0.32, p), 0);
        } else if (t < 26.0) {
          // Macro dive gliding gracefully across the glowing 143-language petals
          const pIn = smoothstep(16.5, 19.2, t);
          const pGlide = smoothstep(19.2, 26.0, t);
          const diveX = lerp(0.95, -0.95, pGlide);
          const diveY = lerp(2.2, 1.95, pGlide) + Math.sin(pGlide * Math.PI) * 0.2;
          const diveZ = lerp(2.2, 2.05, pGlide);
          camPos.set(lerp(0.25, diveX, pIn), lerp(5.55, diveY, pIn), lerp(2.3, diveZ, pIn));
          camLook.set(lerp(0, -0.1, pGlide), lerp(0.32, 0.62, pIn), lerp(0, 0.45, pIn));
        } else {
          const p = smoothstep(26.0, 32.0, t);
          camPos.set(lerp(-0.95, -1.8, p), lerp(1.95, 1.55, p), lerp(2.05, 8.8, p));
          camLook.set(lerp(-0.1, 0, p), lerp(0.62, -0.82, p), lerp(0.45, 0, p));
        }

        // Slow graceful rose rotation
        roseGroup.rotation.y = Math.sin(elapsedTotal * 0.16) * 0.22 + (t * 0.08);
      } else {
        // Manual exploration mode (full bloom, instant readability)
        morph = 1;
        petalOpacity = 1;
        foliageOpacity = 1;
        bloom = st.bloomOverride ?? 0.96;
        dustAlpha = 0.24;
        ribbonScale = 1;
        if (st.showHeadline) {
          st.showHeadline = false;
          setShowHeadline(false);
        }

        const targetDist = st.isMacroView ? 2.55 : st.manualDist;
        const targetPitch = st.isMacroView ? 0.88 : st.manualPitch;
        const targetY = st.isMacroView ? 0.55 : st.manualTargetY;

        camPos.set(
          Math.sin(st.manualYaw) * Math.cos(targetPitch) * targetDist,
          Math.sin(targetPitch) * targetDist + targetY,
          Math.cos(st.manualYaw) * Math.cos(targetPitch) * targetDist
        );
        camLook.set(0, targetY, 0);

        if (!st.isDragging && !st.isPaused) {
          st.manualYaw += dt * 0.11;
        }
        roseGroup.rotation.y *= 0.92;
      }

      // Apply petal unfolding & gentle breathing
      const breath = Math.sin(elapsedTotal * 0.85) * 0.025;
      for (const p of petals) {
        const localBloom = smoothstep(0.0, 1.0, bloom * 1.15 - (5 - p.whorlIdx) * 0.03);
        const tilt = lerp(p.closedTilt, p.openTilt, localBloom) + breath * (p.whorlIdx * 0.16 + 0.2);
        p.pivot.rotation.x = tilt;
        const rOffset = lerp(p.baseRadius, p.baseRadius + p.openRadiusBoost, localBloom);
        p.pivot.children[0].position.z = rOffset;
        p.mat.uniforms.uOpacity.value = petalOpacity;
        p.mat.uniforms.uTime.value = elapsedTotal;
      }

      // Sepals peel down gently as rose blooms
      sepals.forEach((sp, i) => {
        sp.rotation.x = lerp(0.55, 1.78, bloom) + Math.sin(elapsedTotal + i) * 0.03;
      });

      stemMat.uniforms.uOpacity.value = foliageOpacity;
      stemMat.uniforms.uTime.value = elapsedTotal;
      leafMat.uniforms.uOpacity.value = foliageOpacity;
      leafMat.uniforms.uTime.value = elapsedTotal;

      starMat.uniforms.uTime.value = elapsedTotal;
      dustMat.uniforms.uMorph.value = morph;
      dustMat.uniforms.uTime.value = elapsedTotal;
      dustMat.uniforms.uAlpha.value = dustAlpha;

      ribbon.scale.setScalar(Math.max(0.001, ribbonScale));
      ribbon.rotation.y = elapsedTotal * 0.18;
      ribbon.rotation.z = -0.34 + Math.sin(elapsedTotal * 0.24) * 0.12;
      ribbonMat.uniforms.uTime.value = elapsedTotal;

      // Smoothly ease camera
      currentCamPos.lerp(camPos, Math.min(1, dt * 3.8));
      currentCamLook.lerp(camLook, Math.min(1, dt * 3.8));
      camera.position.copy(currentCamPos);
      camera.lookAt(currentCamLook);

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObs.disconnect();
      io.disconnect();
      petalGeos.forEach((g) => g.dispose());
      petalTextures.forEach((t) => t.dispose());
      petals.forEach((p) => p.mat.dispose());
      stemGeo.dispose();
      stemMat.dispose();
      stemTexture.dispose();
      leafGeo.dispose();
      leafMat.dispose();
      leafTexture.dispose();
      starGeo.dispose();
      starMat.dispose();
      dustGeo.dispose();
      dustMat.dispose();
      ribbonGeo.dispose();
      ribbonMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Pointer orbit & wheel zoom handlers
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = stateRef.current;
    st.isDragging = true;
    st.lastX = e.clientX;
    st.lastY = e.clientY;
    if (st.isAutoTour) {
      setIsAutoTour(false);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = stateRef.current;
    if (!st.isDragging) return;
    const dx = e.clientX - st.lastX;
    const dy = e.clientY - st.lastY;
    st.lastX = e.clientX;
    st.lastY = e.clientY;
    st.manualYaw -= dx * 0.007;
    st.manualPitch = Math.max(-0.25, Math.min(1.38, st.manualPitch + dy * 0.006));
  };

  const handlePointerUp = () => {
    stateRef.current.isDragging = false;
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (Math.abs(e.deltaY) < 4) return;
    const st = stateRef.current;
    // Allow normal page scroll unless user already switched to interactive mode or zooming in closely
    if (st.isAutoTour && !st.isMacroView) return;
    e.preventDefault();
    st.isMacroView = false;
    setIsMacroView(false);
    st.manualDist = Math.max(2.1, Math.min(11.5, st.manualDist + e.deltaY * 0.006));
  };

  const handleToggleMacro = () => {
    setIsAutoTour(false);
    setShowHeadline(false);
    setIsMacroView((prev) => {
      const next = !prev;
      stateRef.current.manualDist = next ? 2.55 : 8.6;
      stateRef.current.manualPitch = next ? 0.88 : 0.56;
      stateRef.current.manualTargetY = next ? 0.85 : -0.35;
      return next;
    });
  };

  const handleReplay = () => {
    stateRef.current.tourTime = 0;
    stateRef.current.showHeadline = true;
    setShowHeadline(true);
    setIsMacroView(false);
    setIsPaused(false);
    setIsAutoTour(true);
  };

  const currentTicker = LOVE_LANGUAGES[tickerIdx];

  return (
    <section
      id="love-rose"
      ref={sectionRef}
      className="relative my-24 sm:my-32 z-10 max-w-6xl mx-auto w-full px-2 sm:px-4 scroll-mt-24"
    >
      <div
        className="relative w-full h-[640px] sm:h-[760px] rounded-3xl overflow-hidden border border-rose-500/25 shadow-[0_0_90px_rgba(232,126,160,0.14)] select-none"
        style={{
          background:
            'radial-gradient(ellipse 68% 58% at 50% 42%, #2a1339 0%, #160a22 46%, #08030d 100%)',
        }}
      >
        {/* Subtle bottom-left emerald ambient mist behind stem */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 46% 74%, rgba(72, 168, 128, 0.14) 0%, transparent 40%)',
          }}
        />

        {/* Interactive 3D Canvas */}
        <div
          ref={canvasHostRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onWheel={handleWheel}
          className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing touch-none"
        />

        {/* Poetic Intro Overlay (matches reel opening) */}
        <AnimatePresence>
          {showHeadline && (
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              className="absolute top-8 sm:top-12 inset-x-4 flex flex-col items-center text-center pointer-events-none z-20"
            >
              <div className="flex items-center gap-2.5 text-[11px] sm:text-xs font-medium tracking-[0.38em] uppercase text-rose-300/90 mb-3">
                <span className="text-rose-200/80">✦</span>
                <span>FOR MELLOW</span>
                <span className="text-rose-200/80">✦</span>
              </div>
              <h2
                className="text-2xl sm:text-4xl lg:text-[42px] text-[#fff6f9] leading-[1.15] font-normal tracking-tight drop-shadow-[0_2px_20px_rgba(255,150,190,0.35)]"
                style={{ fontFamily: SERIF_STACK }}
              >
                I coded you a rose that says
                <span
                  className="block italic text-4xl sm:text-6xl lg:text-[64px] text-[#ffd0e1] my-0.5 drop-shadow-[0_0_26px_rgba(255,140,185,0.55)]"
                  style={{ fontFamily: SERIF_STACK }}
                >
                  &ldquo;I love you&rdquo;
                </span>
                in 143 languages.
              </h2>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Live Language Ticker (top-right subtle badge once intro fades) */}
        <AnimatePresence>
          {!showHeadline && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute top-5 right-5 z-20 hidden sm:flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[#12061c]/70 border border-rose-300/20 backdrop-blur-md pointer-events-none"
            >
              <span className="text-[10px] font-mono uppercase tracking-widest text-rose-300/80">
                {currentTicker.lang}
              </span>
              <span className="text-white/25">•</span>
              <span
                className="text-sm italic text-[#ffe2ec]"
                style={{ fontFamily: SERIF_STACK }}
              >
                {currentTicker.text}
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bottom HUD Controls */}
        <div className="absolute bottom-5 inset-x-4 z-20 flex flex-col items-center gap-2.5 pointer-events-none">
          <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 px-2.5 py-2 rounded-full bg-[#0f0618]/75 border border-white/10 backdrop-blur-xl shadow-xl">
            <button
              type="button"
              onClick={handleToggleMacro}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/30 text-rose-100 text-xs font-medium transition cursor-pointer"
            >
              {isMacroView ? (
                <>
                  <ZoomOut className="w-3.5 h-3.5" />
                  <span>Full Rose</span>
                </>
              ) : (
                <>
                  <ZoomIn className="w-3.5 h-3.5" />
                  <span>Look Closer</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsPaused((p) => !p)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/15 border border-white/10 text-neutral-200 text-xs font-medium transition cursor-pointer"
            >
              {isPaused ? (
                <>
                  <Play className="w-3.5 h-3.5" />
                  <span>Play</span>
                </>
              ) : (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  <span>Pause</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleReplay}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/15 border border-white/10 text-neutral-200 text-xs font-medium transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Replay</span>
            </button>

            <button
              type="button"
              onClick={() => setShowLanguageModal(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/25 text-emerald-200 text-xs font-medium transition cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>143 Languages</span>
            </button>
          </div>

          <p className="text-[10px] sm:text-[11px] font-mono tracking-wider text-rose-200/55 text-center">
            Why 143? I (1) · love (4) · you (3) — drag to orbit or look closer on a petal
          </p>
        </div>
      </div>

      {/* 143 Languages Browser Modal */}
      <AnimatePresence>
        {showLanguageModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowLanguageModal(false)}
            className="fixed inset-0 z-[100] bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0, y: 12 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.94, opacity: 0, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl max-h-[80vh] flex flex-col rounded-3xl bg-[#12071b]/95 border border-rose-400/25 shadow-2xl overflow-hidden"
            >
              <div className="p-5 border-b border-white/10 flex items-center justify-between gap-4">
                <div>
                  <h3
                    className="text-2xl text-[#ffe3ee] font-medium"
                    style={{ fontFamily: SERIF_STACK }}
                  >
                    143 Ways To Say &ldquo;I love you&rdquo;
                  </h3>
                  <p className="text-xs text-neutral-400 mt-0.5">
                    Every single one is woven across the petals, stem, and leaves of your rose, Ritu.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowLanguageModal(false)}
                  className="p-2 rounded-full bg-white/5 hover:bg-white/15 text-neutral-300 hover:text-white transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="px-5 pt-4 pb-2">
                <div className="relative">
                  <Search className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={langQuery}
                    onChange={(e) => setLangQuery(e.target.value)}
                    placeholder="Find your language (e.g. Hindi, French, Japanese)..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-rose-400/50"
                  />
                </div>
              </div>

              <div className="p-5 pt-3 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {filteredLanguages.map((item) => (
                  <div
                    key={item.lang}
                    className="px-3.5 py-2.5 rounded-xl bg-white/[0.03] border border-white/5 flex items-center justify-between gap-3"
                  >
                    <span className="text-[11px] font-mono text-rose-300/80 uppercase tracking-wider shrink-0">
                      {item.lang}
                    </span>
                    <span
                      className="text-base italic text-[#fff0f5] text-right"
                      style={{ fontFamily: SERIF_STACK }}
                    >
                      {item.text}
                    </span>
                  </div>
                ))}
                {filteredLanguages.length === 0 && (
                  <p className="col-span-full text-center text-sm text-neutral-500 py-8">
                    No language matched &ldquo;{langQuery}&rdquo;.
                  </p>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
