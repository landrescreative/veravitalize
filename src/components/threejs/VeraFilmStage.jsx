import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment';

function detectWebGL() {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

function normalizeObjectByMax(obj, targetMax) {
  obj.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(obj);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);
  const maxDim = Math.max(size.x, size.y, size.z, 0.001);
  const scale = targetMax / maxDim;
  obj.scale.setScalar(scale);
  obj.position.set(-center.x * scale, -center.y * scale, -center.z * scale);
  obj.updateMatrixWorld(true);
  return { x: size.x * scale, y: size.y * scale, z: size.z * scale };
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function smoothstep(t) {
  return t * t * (3 - 2 * t);
}

function sampleTrack(p, frames) {
  const clamped = Math.max(0, Math.min(1, p));
  for (let i = 0; i < frames.length - 1; i += 1) {
    const a = frames[i];
    const b = frames[i + 1];
    if (clamped >= a.p && clamped <= b.p) {
      const local = smoothstep((clamped - a.p) / Math.max(0.0001, b.p - a.p));
      const out = {};
      Object.keys(a).forEach((k) => {
        if (k === 'p') return;
        out[k] = lerp(a[k], b[k], local);
      });
      return out;
    }
  }
  return { ...frames[frames.length - 1] };
}

function makeContactDisc(radius, opacity) {
  const texCanvas = document.createElement('canvas');
  texCanvas.width = 256;
  texCanvas.height = 256;
  const ctx = texCanvas.getContext('2d');
  const g = ctx.createRadialGradient(128, 128, 8, 128, 128, 120);
  g.addColorStop(0, `rgba(6, 18, 12, ${opacity})`);
  g.addColorStop(0.55, `rgba(6, 18, 12, ${opacity * 0.42})`);
  g.addColorStop(1, 'rgba(6, 18, 12, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(texCanvas);
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(radius * 2, radius * 2),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })
  );
  mesh.rotation.x = -Math.PI / 2;
  return { mesh, tex };
}

function tuneCreamMaterials(root) {
  let tapeNode = null;
  let tapeBaseY = 0;
  let tapeBaseQuat = null;
  const mats = [];

  root.traverse((child) => {
    if (child.name === 'tape') {
      tapeNode = child;
      tapeBaseY = child.position.y;
      tapeBaseQuat = child.quaternion.clone();
    }
    if (!child.isMesh) return;
    const mat = child.material.clone();
    if (child.name === 'bottle' || child.parent?.name === 'bottle') {
      mat.transparent = true;
      mat.opacity = 0.86;
      mat.roughness = 0.13;
      mat.metalness = 0.24;
      mat.envMapIntensity = 1.38;
      if ('transmission' in mat) mat.transmission = 0.94;
      if ('ior' in mat) mat.ior = 1.45;
      if ('thickness' in mat) mat.thickness = 0.45;
      if ('clearcoat' in mat) {
        mat.clearcoat = 1.0;
        mat.clearcoatRoughness = 0.07;
      }
      mat.needsUpdate = true;
    } else if (child.name === 'tape' || child.parent?.name === 'tape') {
      mat.roughness = 0.36;
      mat.metalness = 0.04;
      mat.envMapIntensity = 0.62;
      if ('clearcoat' in mat) {
        mat.clearcoat = 0.18;
        mat.clearcoatRoughness = 0.32;
      }
      mat.needsUpdate = true;
    } else if (child.name === 'cream' || child.parent?.name === 'cream') {
      mat.roughness = 0.22;
      mat.metalness = 0.0;
      mat.envMapIntensity = 0.88;
      if ('transmission' in mat) mat.transmission = 0.24;
      if ('clearcoat' in mat) {
        mat.clearcoat = 0.35;
        mat.clearcoatRoughness = 0.2;
      }
      mat.needsUpdate = true;
    }
    child.material = mat;
    child.castShadow = true;
    child.receiveShadow = true;
    mats.push(mat);
  });

  return { tapeNode, tapeBaseY, tapeBaseQuat, mats };
}

function tuneGelMaterials(root) {
  const mats = [];
  root.traverse((child) => {
    if (!child.isMesh) return;
    const mat = child.material.clone();
    const nm = `${child.name} ${child.parent?.name || ''} ${mat.name || ''}`.toLowerCase();
    if (nm.includes('collar') || nm.includes('metal')) {
      mat.envMapIntensity = 1.45;
      mat.roughness = Math.min(mat.roughness ?? 0.24, 0.26);
    } else if (nm.includes('cap') || nm.includes('porcelain')) {
      mat.envMapIntensity = 0.75;
      if ('clearcoat' in mat) {
        mat.clearcoat = 0.22;
        mat.clearcoatRoughness = 0.18;
      }
    } else {
      mat.envMapIntensity = 0.72;
      if ('clearcoat' in mat) {
        mat.clearcoat = 0.08;
        mat.clearcoatRoughness = 0.34;
      }
    }
    mat.needsUpdate = true;
    child.material = mat;
    child.castShadow = true;
    child.receiveShadow = true;
    mats.push(mat);
  });
  return { mats };
}

const CREAM_BASE_YAW = Math.PI * 1.18;
const GEL_BASE_YAW = 0.14;
const Y_AXIS = new THREE.Vector3(0, 1, 0);
const Z_AXIS = new THREE.Vector3(0, 0, 1);

// Desktop 4-keyframe choreography (calibrated for FOV 30, camera Z = 6.75; cream max dim = 2.02, gel max dim = 1.72)
const DESKTOP_CREAM_TRACK = [
  { p: 0.0, x: 0.0, y: -0.18, z: 0.25, scale: 1.24, rx: 0.16, ry: CREAM_BASE_YAW, rz: 0.0, lid: 0, plinthScale: 1.06, plinthY: -0.84 },
  { p: 0.34, x: -1.16, y: 0.04, z: 0.55, scale: 1.24, rx: 0.24, ry: CREAM_BASE_YAW + Math.PI * 0.94, rz: 0.06, lid: 0, plinthScale: 0.001, plinthY: -2.8 },
  { p: 0.67, x: 1.18, y: -0.14, z: 0.42, scale: 1.16, rx: 0.34, ry: CREAM_BASE_YAW + Math.PI * 1.98, rz: -0.04, lid: 1.0, plinthScale: 0.001, plinthY: -2.8 },
  { p: 0.94, x: -0.82, y: 0.68, z: 0.0, scale: 0.86, rx: 0.14, ry: CREAM_BASE_YAW + Math.PI * 2.04, rz: -0.03, lid: 0, plinthScale: 0.001, plinthY: -2.8 },
  { p: 1.0, x: -0.82, y: 0.68, z: 0.0, scale: 0.86, rx: 0.14, ry: CREAM_BASE_YAW + Math.PI * 2.04, rz: -0.03, lid: 0, plinthScale: 0.001, plinthY: -2.8 },
];

const DESKTOP_GEL_TRACK = [
  { p: 0.0, x: 0.98, y: 0.72, z: 0.08, scale: 0.001, rx: 0.06, ry: GEL_BASE_YAW, rz: 0.04 },
  { p: 0.76, x: 0.98, y: 0.72, z: 0.08, scale: 0.001, rx: 0.06, ry: GEL_BASE_YAW - 0.18, rz: 0.05 },
  { p: 0.94, x: 0.98, y: 0.72, z: 0.08, scale: 0.9, rx: 0.06, ry: GEL_BASE_YAW, rz: 0.05 },
  { p: 1.0, x: 0.98, y: 0.72, z: 0.08, scale: 0.9, rx: 0.06, ry: GEL_BASE_YAW, rz: 0.05 },
];

// Tablet & mobile 4-keyframe choreography (calibrated for 390x844 & 768x1024; zero text collision)
const MOBILE_CREAM_TRACK = [
  { p: 0.0, x: 0.0, y: 0.56, z: 0.0, scale: 0.68, rx: 0.18, ry: CREAM_BASE_YAW, rz: 0.0, lid: 0, plinthScale: 0.62, plinthY: 0.14 },
  { p: 0.34, x: 0.0, y: 0.84, z: 0.08, scale: 0.82, rx: 0.28, ry: CREAM_BASE_YAW + Math.PI * 0.94, rz: 0.05, lid: 0, plinthScale: 0.001, plinthY: -2.8 },
  { p: 0.67, x: 0.0, y: 0.76, z: 0.04, scale: 0.74, rx: 0.34, ry: CREAM_BASE_YAW + Math.PI * 1.98, rz: -0.03, lid: 1.0, plinthScale: 0.001, plinthY: -2.8 },
  { p: 0.94, x: -0.44, y: 1.06, z: 0.0, scale: 0.48, rx: 0.14, ry: CREAM_BASE_YAW + Math.PI * 2.04, rz: -0.03, lid: 0, plinthScale: 0.001, plinthY: -2.8 },
  { p: 1.0, x: -0.44, y: 1.06, z: 0.0, scale: 0.48, rx: 0.14, ry: CREAM_BASE_YAW + Math.PI * 2.04, rz: -0.03, lid: 0, plinthScale: 0.001, plinthY: -2.8 },
];

const MOBILE_GEL_TRACK = [
  { p: 0.0, x: 0.48, y: 1.08, z: 0.08, scale: 0.001, rx: 0.06, ry: GEL_BASE_YAW, rz: 0.04 },
  { p: 0.76, x: 0.48, y: 1.08, z: 0.08, scale: 0.001, rx: 0.06, ry: GEL_BASE_YAW - 0.18, rz: 0.05 },
  { p: 0.94, x: 0.48, y: 1.08, z: 0.08, scale: 0.56, rx: 0.06, ry: GEL_BASE_YAW, rz: 0.05 },
  { p: 1.0, x: 0.48, y: 1.08, z: 0.08, scale: 0.56, rx: 0.06, ry: GEL_BASE_YAW, rz: 0.05 },
];

const CAMERA_FOV_TRACK = [
  { p: 0.0, fov: 30.0 },
  { p: 0.34, fov: 27.2 },
  { p: 0.67, fov: 28.4 },
  { p: 0.94, fov: 30.6 },
  { p: 1.0, fov: 30.6 },
];

const CAUSTICS_VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.9999, 1.0);
}
`;

const CAUSTICS_FRAG = /* glsl */ `
uniform float uTime;
uniform float uAspect;
uniform float uScroll;
uniform float uLightMix;
uniform vec2 uPointer;
uniform float uPointerEnergy;
uniform vec2 uFocus;
varying vec2 vUv;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

mat2 rot2(float a) {
  float c = cos(a);
  float s = sin(a);
  return mat2(c, -s, s, c);
}

float causticLayer(vec2 p, float t) {
  vec2 q = p;
  q += 0.36 * vec2(sin(q.y * 1.9 + t * 0.55), cos(q.x * 1.7 - t * 0.48));
  q = rot2(0.55) * q;
  q += 0.24 * vec2(cos(q.y * 2.7 - t * 0.42), sin(q.x * 2.4 + t * 0.38));

  float w1 = 1.0 - abs(sin(q.x * 2.3 + q.y * 1.4 + t * 0.35));
  float w2 = 1.0 - abs(sin(q.x * 1.6 - q.y * 2.5 - t * 0.28 + 1.3));
  float r1 = pow(max(0.0, w1), 3.6);
  float r2 = pow(max(0.0, w2), 3.8);
  return clamp((r1 + r2) * 0.65, 0.0, 1.0);
}

void main() {
  vec2 aspectScale = vec2(uAspect, 1.0);
  vec2 p = (vUv - 0.5) * aspectScale;
  float t = uTime * 0.32;

  vec2 flowP = p * 2.15 + vec2(0.0, uScroll * 0.72);
  float cA = causticLayer(flowP, t);
  float cB = causticLayer(rot2(-0.78) * (flowP * 1.28) + vec2(1.4, -0.9), t * 0.85 + 2.1);
  float caustics = clamp(cA * 0.62 + cB * 0.54, 0.0, 1.0);

  // Focus aura anchored behind active 3D vessel
  vec2 focusPos = uFocus * vec2(uAspect * 0.5, 0.5);
  float dFocus = length((p - focusPos) * vec2(0.92, 1.15));
  float aura = exp(-dFocus * dFocus * 2.35);

  // Secondary diagonal silk wave for depth outside center
  float silk = 0.5 + 0.5 * sin(p.x * 2.2 - p.y * 1.7 + t * 0.5 + uScroll * 2.4);
  silk = pow(max(0.0, silk), 2.4);

  // Cursor-reactive caustic bloom
  vec2 ptrPos = vec2(uPointer.x * 0.5 * uAspect, -uPointer.y * 0.5);
  float dPtr = length(p - ptrPos);
  float cursorField = exp(-dPtr * dPtr * 5.2);
  float cursorBloom = cursorField * (0.24 + 0.42 * uPointerEnergy);

  // Edge vignette + gentle top fade so caustics melt seamlessly under the fixed navbar
  float edgeDist = length((vUv - 0.5) * vec2(1.28, 1.38));
  float edgeMask = 1.0 - smoothstep(0.32, 1.12, edgeDist);
  float topFade = 0.25 + 0.75 * smoothstep(0.98, 0.74, vUv.y);

  // Anti-banding film grain
  float grain = (hash21(vUv * 512.0 + fract(uTime * 0.7)) - 0.5) * 0.016;

  // Dark chapters: obsidian emerald depth with luminous jade caustics
  vec3 darkBase = vec3(0.06, 0.23, 0.16);
  vec3 darkVein = vec3(0.28, 0.72, 0.50);
  vec3 darkCol = mix(darkBase, darkVein, clamp(caustics * 0.76 + cursorBloom * 0.7, 0.0, 1.0));
  darkCol += vec3(0.08, 0.24, 0.16) * (aura * 0.4 + silk * 0.1) + grain;
  float darkAlpha = clamp(
    (aura * 0.42 +
      caustics * (0.10 + 0.15 * edgeMask) +
      silk * 0.04 +
      cursorBloom * (0.20 + 0.22 * caustics)) *
      topFade,
    0.0,
    0.52
  );

  // Light Act 3: sunlit alabaster pool-water caustics
  vec3 lightBase = vec3(0.50, 0.68, 0.58);
  vec3 lightVein = vec3(0.97, 0.99, 0.98);
  vec3 lightCol = mix(lightBase, lightVein, clamp(caustics * 0.65 + cursorBloom * 0.45, 0.0, 1.0));
  float lightAlpha = clamp(
    (caustics * (0.10 + 0.08 * edgeMask) + cursorBloom * 0.14 + aura * 0.06) * topFade,
    0.0,
    0.26
  );

  vec3 col = mix(darkCol, lightCol, uLightMix);
  float alpha = mix(darkAlpha, lightAlpha, uLightMix);
  gl_FragColor = vec4(col, alpha);
}
`;

const DEW_VERT = /* glsl */ `
attribute float aScale;
attribute float aPhase;
uniform float uTime;
uniform float uScroll;
uniform vec2 uPointer;
uniform float uPixelRatio;
varying float vAlpha;

void main() {
  vec3 pos = position;
  float driftSpeed = 0.055 + aScale * 0.05;
  pos.y = mod(pos.y + uTime * driftSpeed + uScroll * 1.25 + 2.5, 5.0) - 2.5;
  pos.x += sin(uTime * 0.42 + aPhase) * 0.14 + uPointer.x * (0.14 + aScale * 0.16);
  pos.y += -uPointer.y * (0.08 + aScale * 0.1);

  float edgeFade = smoothstep(-2.48, -1.75, pos.y) * (1.0 - smoothstep(1.75, 2.48, pos.y));
  float pulse = 0.72 + 0.28 * sin(uTime * 1.15 + aPhase * 1.7);
  vAlpha = edgeFade * pulse;

  vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
  float dist = max(1.5, -mvPos.z);
  gl_PointSize = clamp((18.0 + aScale * 26.0) * uPixelRatio / dist, 2.5, 22.0);
  gl_Position = projectionMatrix * mvPos;
}
`;

const DEW_FRAG = /* glsl */ `
uniform float uLightMix;
varying float vAlpha;

void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c) * 2.0;
  if (d > 1.0) discard;

  float halo = pow(max(0.0, 1.0 - d), 2.1);
  float core = smoothstep(0.45, 0.0, length(c - vec2(-0.1, -0.1)) * 2.0);

  vec3 darkCol = mix(vec3(0.45, 0.85, 0.65), vec3(0.92, 0.99, 0.95), core);
  vec3 lightCol = mix(vec3(0.24, 0.48, 0.36), vec3(0.88, 0.95, 0.91), core);
  vec3 col = mix(darkCol, lightCol, uLightMix);

  float alpha = vAlpha * (halo * 0.34 + core * 0.42) * mix(0.92, 0.48, uLightMix);
  gl_FragColor = vec4(col, alpha);
}
`;

function createDewField(count = 68) {
  const positions = new Float32Array(count * 3);
  const scales = new Float32Array(count);
  const phases = new Float32Array(count);

  let seed = 42197;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  for (let i = 0; i < count; i += 1) {
    let x = (rand() - 0.5) * 8.6;
    const y = (rand() - 0.5) * 4.8;
    const z = -2.35 + rand() * 3.15;
    if (Math.hypot(x, y) < 1.15 && z > -0.35) {
      x += x >= 0 ? 1.35 : -1.35;
    }
    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;
    scales[i] = 0.25 + rand() * 0.95;
    phases[i] = rand() * Math.PI * 2;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
  geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
  return geo;
}

export default function VeraFilmStage({
  scrollProgressRef,
  pointerRef,
  previewProduct = 'cream',
  manualLidOpen = false,
  spinPaused = false,
  onAngleChange = null,
  posterSrc = '/renders/hero-cream.webp',
  posterAlt = 'VeraVitalize Restorative Cream jar in frosted emerald glass',
}) {
  const wrapRef = useRef(null);
  const canvasHostRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [webglOk, setWebglOk] = useState(true);

  const stateRef = useRef({
    previewProduct,
    manualLidOpen,
    spinPaused,
    inView: true,
    reducedMotion: false,
  });

  useEffect(() => {
    stateRef.current.previewProduct = previewProduct;
    stateRef.current.manualLidOpen = manualLidOpen;
    stateRef.current.spinPaused = spinPaused;
  }, [previewProduct, manualLidOpen, spinPaused]);

  useEffect(() => {
    const canWebGL = detectWebGL();
    setWebglOk(canWebGL);
    if (!canWebGL) return undefined;

    const host = canvasHostRef.current;
    const wrap = wrapRef.current;
    if (!host || !wrap) return undefined;

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    stateRef.current.reducedMotion = mq.matches;
    const onMqChange = (e) => {
      stateRef.current.reducedMotion = e.matches;
    };
    mq.addEventListener('change', onMqChange);

    let disposed = false;
    let rafId = null;

    const width = Math.max(1, host.clientWidth);
    const height = Math.max(1, host.clientHeight);
    let viewWidth = width;
    let viewHeight = height;
    let aspect = width / height;

    const getCamZ = (w, a) => {
      const compact = w < 900 || a < 1.12;
      if (compact) return w <= 360 ? 8.85 : 8.2;
      const wideFactor = Math.min(1, Math.max(0, (a - 1.12) / 0.48));
      return lerp(7.45, 6.75, wideFactor);
    };

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));
    renderer.setSize(width, height, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.96;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    host.appendChild(renderer.domElement);

    const onContextLost = (e) => {
      e.preventDefault();
      setWebglOk(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    let activeEnvTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = activeEnvTarget.texture;

    let tapeNode = null;
    let tapeBaseY = 0;
    let tapeBaseQuat = null;
    let creamReady = false;
    let hdrReady = false;
    let gelReady = false;
    let hasRevealed = false;
    let introElapsed = 0;

    const tryReveal = () => {
      if (disposed || hasRevealed || !creamReady || !hdrReady) return;
      hasRevealed = true;
      introElapsed = stateRef.current.reducedMotion ? 1.15 : 0;
      setReady(true);
    };

    const hdrSafetyTimer = window.setTimeout(() => {
      hdrReady = true;
      tryReveal();
    }, 1200);

    // Upgrade seamlessly to real photographic studio softbox HDRI (386 KB)
    const rgbeLoader = new RGBELoader();
    rgbeLoader.load(
      '/assets/hdr/studio-light.hdr',
      (hdrTex) => {
        if (disposed) {
          hdrTex.dispose();
          return;
        }
        const nextEnv = pmrem.fromEquirectangular(hdrTex);
        hdrTex.dispose();
        const prevEnv = activeEnvTarget;
        activeEnvTarget = nextEnv;
        scene.environment = nextEnv.texture;
        if (prevEnv) prevEnv.dispose();
        hdrReady = true;
        tryReveal();
      },
      undefined,
      () => {
        hdrReady = true;
        tryReveal();
      }
    );

    const camera = new THREE.PerspectiveCamera(30, aspect, 0.1, 50);
    camera.position.set(0, 1.06, getCamZ(viewWidth, aspect));
    camera.lookAt(0, 0.0, 0);

    // Sculpted lighting rig calibrated around the photographic studio HDRI
    const amb = new THREE.AmbientLight(0xffffff, 0.08);
    scene.add(amb);

    const key = new THREE.DirectionalLight(0xfffaf2, 0.58);
    key.position.set(5.2, 3.6, 4.4);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.bias = -0.0005;
    scene.add(key);

    const fill = new THREE.DirectionalLight(0xaad6bf, 0.22);
    fill.position.set(-5.0, 2.2, 3.2);
    scene.add(fill);

    const rim = new THREE.DirectionalLight(0xdaf5e6, 0.78);
    rim.position.set(-2.6, 4.2, -5.2);
    scene.add(rim);

    // Cursor-reactive emerald studio point light
    const cursorLight = new THREE.PointLight(0x8de5b8, 0.85, 8.5, 1.8);
    cursorLight.position.set(0, 0.8, 2.8);
    scene.add(cursorLight);

    // Organic liquid-aloe caustics backdrop shader (strictly behind all 3D geometry)
    const backdropGeo = new THREE.PlaneGeometry(2, 2);
    const backdropUniforms = {
      uTime: { value: 0 },
      uAspect: { value: aspect },
      uScroll: { value: 0 },
      uLightMix: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uPointerEnergy: { value: 0 },
      uFocus: { value: new THREE.Vector2(0, -0.06) },
    };
    const backdropMat = new THREE.ShaderMaterial({
      vertexShader: CAUSTICS_VERT,
      fragmentShader: CAUSTICS_FRAG,
      uniforms: backdropUniforms,
      transparent: true,
      depthTest: true,
      depthWrite: false,
    });
    const backdropMesh = new THREE.Mesh(backdropGeo, backdropMat);
    backdropMesh.frustumCulled = false;
    backdropMesh.renderOrder = -100;
    scene.add(backdropMesh);

    // Floating 3D refractive dew micro-droplets
    const dewGeo = createDewField(68);
    const dewUniforms = {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uLightMix: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 1.8) },
    };
    const dewMat = new THREE.ShaderMaterial({
      vertexShader: DEW_VERT,
      fragmentShader: DEW_FRAG,
      uniforms: dewUniforms,
      transparent: true,
      depthWrite: false,
    });
    const dewPoints = new THREE.Points(dewGeo, dewMat);
    dewPoints.renderOrder = -10;
    scene.add(dewPoints);

    // Studio plinth assembly (dark brushed obsidian mineral)
    const plinthGroup = new THREE.Group();
    plinthGroup.position.set(0.0, -0.84, 0.25);
    scene.add(plinthGroup);

    const plinthGeo = new THREE.CylinderGeometry(1.28, 1.36, 0.055, 64);
    const plinthMat = new THREE.MeshStandardMaterial({
      color: 0x0e1d16,
      roughness: 0.64,
      metalness: 0.18,
      envMapIntensity: 0.45,
    });
    const plinthMesh = new THREE.Mesh(plinthGeo, plinthMat);
    plinthMesh.receiveShadow = true;
    plinthGroup.add(plinthMesh);

    const ringGroup = new THREE.Group();
    ringGroup.position.y = 0.032;
    plinthGroup.add(ringGroup);

    const outerRingGeo = new THREE.RingGeometry(1.42, 1.445, 72);
    const outerRingMat = new THREE.MeshBasicMaterial({
      color: 0x3b9b6a,
      side: THREE.DoubleSide,
    });
    const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat);
    outerRing.rotation.x = -Math.PI / 2;
    ringGroup.add(outerRing);

    const tickGeo = new THREE.BoxGeometry(0.07, 0.005, 0.012);
    const majorTickGeo = new THREE.BoxGeometry(0.13, 0.006, 0.018);
    const tickMat = new THREE.MeshBasicMaterial({ color: 0x4d7360 });
    const majorTickMat = new THREE.MeshBasicMaterial({ color: 0x6cc495 });

    for (let i = 0; i < 24; i += 1) {
      const major = i % 6 === 0;
      const angle = (i / 24) * Math.PI * 2;
      const r = 1.51 + (major ? 0.045 : 0.02);
      const tick = new THREE.Mesh(major ? majorTickGeo : tickGeo, major ? majorTickMat : tickMat);
      tick.position.set(Math.cos(angle) * r, 0.002, Math.sin(angle) * r);
      tick.rotation.y = -angle;
      ringGroup.add(tick);
    }

    const { mesh: contactDisc, tex: contactTex } = makeContactDisc(1.26, 0.44);
    contactDisc.position.y = 0.03;
    plinthGroup.add(contactDisc);

    // Product pivot groups
    const creamPivot = new THREE.Group();
    const gelPivot = new THREE.Group();
    gelPivot.visible = false;
    scene.add(creamPivot);
    scene.add(gelPivot);

    const disposedMats = [plinthMat, outerRingMat, tickMat, majorTickMat, contactDisc.material, backdropMat, dewMat];
    const disposedGeos = [plinthGeo, outerRingGeo, tickGeo, majorTickGeo, contactDisc.geometry, backdropGeo, dewGeo];

    const draco = new DRACOLoader();
    draco.setDecoderPath('/draco/');
    const loader = new GLTFLoader();
    loader.setDRACOLoader(draco);

    loader.load(
      '/assets/models/cream.glb',
      (gltf) => {
        if (disposed) return;
        const model = gltf.scene;
        normalizeObjectByMax(model, 2.02);
        const tuned = tuneCreamMaterials(model);
        tapeNode = tuned.tapeNode;
        tapeBaseY = tuned.tapeBaseY;
        tapeBaseQuat = tuned.tapeBaseQuat;
        tuned.mats.forEach((m) => disposedMats.push(m));
        creamPivot.add(model);
        creamReady = true;
        tryReveal();
      },
      undefined,
      () => {
        if (!disposed) setWebglOk(false);
      }
    );

    loader.load(
      '/assets/models/gel.glb',
      (gltf) => {
        if (disposed) return;
        const model = gltf.scene;
        normalizeObjectByMax(model, 1.72);
        const tuned = tuneGelMaterials(model);
        tuned.mats.forEach((m) => disposedMats.push(m));
        gelPivot.add(model);
        gelReady = true;
      },
      undefined,
      () => {}
    );

    // Gentle non-wheel pointer drag rotation (touch-action: pan-y keeps vertical scrolling free)
    let isDragging = false;
    let lastPtrX = 0;
    let lastPtrY = 0;
    let dragYaw = 0;
    let dragPitch = 0;
    let targetDragYaw = 0;
    let targetDragPitch = 0;

    const onPtrDown = (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      isDragging = true;
      lastPtrX = e.clientX;
      lastPtrY = e.clientY;
    };
    const onPtrMove = (e) => {
      if (!isDragging) return;
      const dx = e.clientX - lastPtrX;
      const dy = e.clientY - lastPtrY;
      lastPtrX = e.clientX;
      lastPtrY = e.clientY;
      targetDragYaw += dx * 0.0085;
      targetDragPitch = Math.max(-0.36, Math.min(0.45, targetDragPitch + dy * 0.0045));
    };
    const onPtrUp = () => {
      isDragging = false;
    };

    renderer.domElement.addEventListener('pointerdown', onPtrDown);
    window.addEventListener('pointermove', onPtrMove);
    window.addEventListener('pointerup', onPtrUp);

    // Pause WebGL loop when scrolled completely offscreen
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          stateRef.current.inView = entry.isIntersecting;
        });
      },
      { rootMargin: '140px 0px' }
    );
    io.observe(wrap);

    const onResize = () => {
      if (disposed || !host) return;
      const w = Math.max(1, host.clientWidth);
      const h = Math.max(1, host.clientHeight);
      viewWidth = w;
      viewHeight = h;
      aspect = w / h;
      camera.aspect = aspect;
      camera.position.set(0, 1.06, getCamZ(viewWidth, aspect));
      camera.lookAt(0, 0.0, 0);
      camera.updateProjectionMatrix();
      backdropUniforms.uAspect.value = aspect;
      dewUniforms.uPixelRatio.value = Math.min(window.devicePixelRatio || 1, 1.8);
      renderer.setSize(w, h, false);
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(host);

    const clock = new THREE.Clock();
    const lidSpinQuat = new THREE.Quaternion();
    const lidTiltQuat = new THREE.Quaternion();
    let smoothP = scrollProgressRef ? scrollProgressRef.current : 0;
    let autoYaw = 0;
    let smoothPtrX = 0;
    let smoothPtrY = 0;
    let prevTx = 0;
    let prevTy = 0;
    let pointerEnergy = 0;
    let smoothFocusX = 0;
    let smoothFocusY = -0.06;
    let curExposure = 0.96;
    let curFov = 30.0;
    let curLid = 0;
    let curCreamScale = 0.84;
    let curGelScale = 0.001;
    let lastDeg = -1;

    const animate = () => {
      if (disposed) return;
      rafId = requestAnimationFrame(animate);
      if (!stateRef.current.inView) return;

      const delta = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;
      const { previewProduct: prod, manualLidOpen: openOverride, spinPaused: paused, reducedMotion } =
        stateRef.current;

      const rawP = scrollProgressRef ? scrollProgressRef.current : 0;
      const damp = reducedMotion ? 1 : 1 - Math.exp(-delta * 6.5);
      smoothP += (rawP - smoothP) * damp;

      // Pointer parallax smoothing
      const tx = !reducedMotion && pointerRef?.current ? pointerRef.current.x : 0;
      const ty = !reducedMotion && pointerRef?.current ? pointerRef.current.y : 0;
      const ptrDelta = Math.hypot(tx - prevTx, ty - prevTy);
      prevTx = tx;
      prevTy = ty;
      if (!reducedMotion) {
        pointerEnergy = Math.min(1, Math.max(pointerEnergy * Math.exp(-delta * 2.2), ptrDelta * 4.5));
      } else {
        pointerEnergy = 0;
      }
      const ptrAlpha = 1 - Math.exp(-delta * 5.2);
      smoothPtrX += (tx - smoothPtrX) * ptrAlpha;
      smoothPtrY += (ty - smoothPtrY) * ptrAlpha;

      // Gentle return on drag when pointer releases
      if (!isDragging) {
        targetDragYaw *= Math.pow(0.88, delta * 60);
        targetDragPitch *= Math.pow(0.88, delta * 60);
      }
      dragYaw += (targetDragYaw - dragYaw) * (1 - Math.exp(-delta * 9));
      dragPitch += (targetDragPitch - dragPitch) * (1 - Math.exp(-delta * 9));

      // Continuous turntable motion
      if (!paused && !reducedMotion && !isDragging) {
        autoYaw += delta * 0.28;
      }

      // Dynamic lighting shifts smoothly for light Act 3 alabaster cut
      const lightMix = Math.max(0, Math.min(1, 1 - Math.abs(smoothP - 0.67) / 0.17));
      const targetExposure = lerp(0.96, 0.84, lightMix);
      curExposure += (targetExposure - curExposure) * damp;
      renderer.toneMappingExposure = curExposure;
      rim.intensity = lerp(0.78, 0.38, lightMix);
      rim.color.setHex(lightMix > 0.5 ? 0xffffff : 0xdaf5e6);

      if (!reducedMotion) {
        rim.position.set(
          -2.4 + Math.cos(t * 0.45) * 1.3 + smoothPtrX * 1.4,
          4.2 + smoothPtrY * 0.6,
          -4.8
        );
      }

      const isCompact = viewWidth < 900 || aspect < 1.12;
      const wideFactor = Math.min(1, Math.max(0, (aspect - 1.12) / 0.48));
      const shortFactor = Math.min(1, Math.max(0, (viewHeight - 660) / 220));
      const desktopXScale = isCompact ? 1 : lerp(0.84, 1.0, wideFactor);
      const desktopScaleMult = isCompact
        ? viewHeight <= 700
          ? 0.9
          : 1
        : Math.min(lerp(0.86, 1.0, wideFactor), lerp(0.84, 1.0, shortFactor));
      const compactYOffset = isCompact && viewHeight <= 700 ? 0.12 : 0;

      // Subtle scroll-linked FOV dolly-breathing
      const targetFov = reducedMotion
        ? 30.0
        : sampleTrack(smoothP, CAMERA_FOV_TRACK).fov + (isCompact ? 1.5 : 0);
      curFov += (targetFov - curFov) * (reducedMotion ? 1 : 1 - Math.exp(-delta * 5.0));
      if (Math.abs(camera.fov - curFov) > 0.015) {
        camera.fov = curFov;
        camera.updateProjectionMatrix();
      }

      const cPose = sampleTrack(smoothP, isCompact ? MOBILE_CREAM_TRACK : DESKTOP_CREAM_TRACK);
      const gPose = sampleTrack(smoothP, isCompact ? MOBILE_GEL_TRACK : DESKTOP_GEL_TRACK);

      // Smooth 1.15s 3D entrance animation once model & HDRI are ready
      if (hasRevealed && introElapsed < 1.15) {
        introElapsed = Math.min(1.15, introElapsed + (reducedMotion ? 1.15 : delta));
      }
      const introT = hasRevealed ? Math.min(1, introElapsed / 1.15) : 0;
      const introEase = reducedMotion ? 1 : 1 - Math.pow(1 - introT, 3);
      const introOffsetY = (1 - introEase) * -0.52;
      const introScaleMult = 0.82 + 0.18 * introEase;
      const introYaw = (1 - introEase) * -0.78;
      const plinthIntroScale = 0.68 + 0.32 * introEase;

      const act1Blend = Math.max(0, Math.min(1, 1 - smoothP / 0.22));
      const act1NarrowTrim = !isCompact && viewWidth < 1220 ? lerp(0.76, 1.0, Math.max(0, (viewWidth - 900) / 320)) : 1;
      const act1ScaleMult = lerp(1, act1NarrowTrim, act1Blend);
      const act1LiftY = !isCompact && viewWidth < 1220 ? lerp(0.28, 0.0, Math.max(0, (viewWidth - 900) / 320)) * act1Blend : 0;

      // Opening act quick preview swap (Cream <-> Gel)
      const isPreviewGel = prod === 'gel' && smoothP < 0.15;
      const effectiveScaleMult = desktopScaleMult * act1ScaleMult;
      const targetCreamScale = creamReady
        ? isPreviewGel
          ? 0.001
          : cPose.scale * effectiveScaleMult * introScaleMult
        : 0.001;
      const targetGelScale = gelReady
        ? isPreviewGel
          ? (isCompact ? 0.66 : 0.86) * effectiveScaleMult
          : gPose.scale * desktopScaleMult
        : 0.001;

      curCreamScale += (targetCreamScale - curCreamScale) * (1 - Math.exp(-delta * 8));
      curGelScale += (targetGelScale - curGelScale) * (1 - Math.exp(-delta * 8));

      const floatY = reducedMotion ? 0 : Math.sin(t * 1.15) * 0.032;

      // Keep Duo Gel & solo preview Gel facing viewer along its broad flat front with a living sway
      const duoBlend = Math.max(0, Math.min(1, (smoothP - 0.78) / 0.18));
      const duoYBoost = !isCompact && shortFactor < 0.65 ? (1 - shortFactor) * 0.14 * duoBlend : 0;
      const gelYaw = isPreviewGel
        ? GEL_BASE_YAW + (reducedMotion ? 0 : Math.sin(t * 0.72) * 0.28)
        : lerp(gPose.ry + autoYaw * 0.4, GEL_BASE_YAW + Math.sin(t * 0.9) * 0.24, duoBlend);

      const cx = cPose.x * desktopXScale;
      const cy = cPose.y + compactYOffset + duoYBoost + act1LiftY;
      creamPivot.position.set(cx, cy + floatY + introOffsetY, cPose.z);
      creamPivot.rotation.set(
        cPose.rx + dragPitch - smoothPtrY * 0.07,
        cPose.ry + introYaw + lerp(autoYaw, Math.sin(t * 0.75) * 0.22, duoBlend) + dragYaw + smoothPtrX * 0.18,
        cPose.rz
      );
      creamPivot.scale.setScalar(curCreamScale);
      creamPivot.visible = curCreamScale > 0.02;

      const gx = (isPreviewGel ? cPose.x : gPose.x) * desktopXScale;
      const gy =
        (isPreviewGel ? cPose.y + (isCompact ? 0.04 : 0.02) : gPose.y) +
        compactYOffset +
        duoYBoost +
        (isPreviewGel ? act1LiftY : 0);
      const gz = isPreviewGel ? cPose.z : gPose.z;
      gelPivot.position.set(gx, gy + floatY * 0.85, gz);
      gelPivot.rotation.set(
        (isPreviewGel ? 0.06 : gPose.rx) + dragPitch - smoothPtrY * 0.06,
        gelYaw + dragYaw + smoothPtrX * 0.14,
        isPreviewGel ? 0.04 : gPose.rz
      );
      gelPivot.scale.setScalar(curGelScale);
      gelPivot.visible = curGelScale > 0.02;

      // Plinth tracks Opening act and rises smoothly during intro, descends on scroll
      const plinthPreviewMult = isPreviewGel ? 0.8 : 1.0;
      plinthGroup.position.set(
        cx,
        cPose.plinthY + compactYOffset + act1LiftY + (1 - introEase) * -0.24,
        cPose.z
      );
      plinthGroup.scale.setScalar(cPose.plinthScale * effectiveScaleMult * plinthPreviewMult * plinthIntroScale);
      plinthGroup.visible = cPose.plinthScale > 0.03;
      if (!paused && !reducedMotion) {
        ringGroup.rotation.y -= delta * 0.1;
      }

      // Lid unscrews cleanly via quaternion composition (preserves cream.glb's inverted base quaternion!)
      const lidTarget = isPreviewGel ? 0 : openOverride ? 1 : cPose.lid;
      curLid += (lidTarget - curLid) * (reducedMotion ? 1 : 1 - Math.exp(-delta * 6.0));
      if (tapeNode && tapeBaseQuat) {
        tapeNode.position.y = tapeBaseY + curLid * 0.48;
        lidSpinQuat.setFromAxisAngle(Y_AXIS, curLid * Math.PI * 0.82);
        lidTiltQuat.setFromAxisAngle(Z_AXIS, -curLid * 0.055);
        tapeNode.quaternion.copy(tapeBaseQuat).premultiply(lidSpinQuat).premultiply(lidTiltQuat);
      }

      // Sync atmospheric shader, 3D dew droplets, and cursor-reactive point light
      const focusTargetX = Math.max(-0.45, Math.min(0.45, cx / 3.2));
      const focusTargetY = Math.max(-0.3, Math.min(0.3, cy / 2.2));
      smoothFocusX += (focusTargetX - smoothFocusX) * damp;
      smoothFocusY += (focusTargetY - smoothFocusY) * damp;

      const shaderTime = reducedMotion ? 1.4 : t;
      backdropUniforms.uTime.value = shaderTime;
      backdropUniforms.uScroll.value = smoothP;
      backdropUniforms.uLightMix.value = lightMix;
      backdropUniforms.uPointer.value.set(smoothPtrX, smoothPtrY);
      backdropUniforms.uPointerEnergy.value = reducedMotion ? 0 : pointerEnergy;
      backdropUniforms.uFocus.value.set(smoothFocusX, smoothFocusY);

      dewUniforms.uTime.value = shaderTime;
      dewUniforms.uScroll.value = smoothP;
      dewUniforms.uPointer.value.set(smoothPtrX, smoothPtrY);
      dewUniforms.uLightMix.value = lightMix;

      cursorLight.position.set(smoothPtrX * 2.9, 0.75 - smoothPtrY * 1.45, 2.65);
      cursorLight.intensity = lerp(0.85 + pointerEnergy * 0.45, 0.32, lightMix);

      renderer.render(scene, camera);

      if (onAngleChange) {
        const effRad = autoYaw + dragYaw + smoothP * Math.PI * 2;
        const deg = ((Math.round((effRad * 180) / Math.PI) % 360) + 360) % 360;
        if (deg !== lastDeg) {
          lastDeg = deg;
          onAngleChange(deg);
        }
      }
    };

    animate();

    return () => {
      disposed = true;
      window.clearTimeout(hdrSafetyTimer);
      if (rafId !== null) cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      mq.removeEventListener('change', onMqChange);
      renderer.domElement.removeEventListener('pointerdown', onPtrDown);
      window.removeEventListener('pointermove', onPtrMove);
      window.removeEventListener('pointerup', onPtrUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      draco.dispose();
      if (activeEnvTarget) activeEnvTarget.dispose();
      pmrem.dispose();
      contactTex.dispose();
      disposedGeos.forEach((g) => g.dispose());
      disposedMats.forEach((m) => m.dispose());
      renderer.dispose();
      if (renderer.domElement && host.contains(renderer.domElement)) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [onAngleChange, pointerRef, scrollProgressRef]);

  return (
    <div
      ref={wrapRef}
      className={`vv-film-stage ${ready ? 'is-ready' : ''}`}
      role="img"
      aria-label="Scroll-choreographed 3D view of VeraVitalize Restorative Cream jar and Hydrating Gel tube. Drag horizontally to rotate."
    >
      {!webglOk && (
        <img
          src={posterSrc}
          alt={posterAlt}
          width="1600"
          height="1000"
          className="vv-film-poster"
          fetchPriority="high"
        />
      )}
      {webglOk && (
        <div
          ref={canvasHostRef}
          className={`vv-film-canvas ${ready ? 'is-ready' : ''}`}
        />
      )}
    </div>
  );
}
