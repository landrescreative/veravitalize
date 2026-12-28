import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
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

function normalizeObject(obj, targetHeight) {
  obj.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(obj);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);
  const scale = targetHeight / (size.y || 1);
  obj.scale.setScalar(scale);
  obj.position.set(-center.x * scale, -center.y * scale, -center.z * scale);
  obj.updateMatrixWorld(true);
}

function makeContactDisc(radius, opacity) {
  const texCanvas = document.createElement('canvas');
  texCanvas.width = 256;
  texCanvas.height = 256;
  const ctx = texCanvas.getContext('2d');
  const g = ctx.createRadialGradient(128, 128, 8, 128, 128, 120);
  g.addColorStop(0, `rgba(11, 31, 21, ${opacity})`);
  g.addColorStop(0.55, `rgba(11, 31, 21, ${opacity * 0.4})`);
  g.addColorStop(1, 'rgba(11, 31, 21, 0)');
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
  let tapeBaseRotY = 0;
  const mats = [];

  root.traverse((child) => {
    if (child.name === 'tape') {
      tapeNode = child;
      tapeBaseY = child.position.y;
      tapeBaseRotY = child.rotation.y;
    }
    if (!child.isMesh) return;
    const mat = child.material.clone();
    if (child.name === 'bottle' || child.parent?.name === 'bottle') {
      mat.transparent = true;
      mat.opacity = 0.94;
      mat.roughness = 0.2;
      mat.metalness = 0.08;
      mat.envMapIntensity = 0.5;
      if (mat.color) mat.color.multiplyScalar(0.78);
      mat.needsUpdate = true;
    } else if (child.name === 'tape' || child.parent?.name === 'tape') {
      mat.roughness = 0.28;
      mat.metalness = 0.02;
      mat.envMapIntensity = 0.42;
      if (mat.color) mat.color.multiplyScalar(0.92);
    } else if (child.name === 'cream' || child.parent?.name === 'cream') {
      mat.roughness = 0.48;
      mat.metalness = 0.0;
      mat.envMapIntensity = 0.35;
      if (mat.color) mat.color.multiplyScalar(0.92);
    }
    child.material = mat;
    child.castShadow = true;
    child.receiveShadow = true;
    mats.push(mat);
  });

  return { tapeNode, tapeBaseY, tapeBaseRotY, mats };
}

function tuneGelMaterials(root) {
  const mats = [];
  root.traverse((child) => {
    if (!child.isMesh) return;
    const mat = child.material.clone();
    mat.roughness = 0.3;
    mat.metalness = 0.06;
    mat.envMapIntensity = 0.45;
    if (mat.color) mat.color.multiplyScalar(0.76);
    child.material = mat;
    child.castShadow = true;
    child.receiveShadow = true;
    mats.push(mat);
  });
  return { mats };
}

const CREAM_BASE_YAW = Math.PI * 1.24;
const GEL_BASE_YAW = 0.22;

export default function VeraStage({
  activeProduct = 'cream',
  lidOpen = false,
  spinPaused = false,
  pointerRef = null,
  scrollProgressRef = null,
  onAngleChange = null,
  posterSrc = '/renders/hero-cream.webp',
  posterAlt = 'VeraVitalize Restorative Cream jar on a mineral studio plinth',
}) {
  const wrapRef = useRef(null);
  const canvasHostRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [webglOk, setWebglOk] = useState(true);

  const stateRef = useRef({
    activeProduct,
    lidOpen,
    spinPaused,
    inView: true,
    reducedMotion: false,
  });

  useEffect(() => {
    stateRef.current.activeProduct = activeProduct;
    stateRef.current.lidOpen = lidOpen;
    stateRef.current.spinPaused = spinPaused;
  }, [activeProduct, lidOpen, spinPaused]);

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

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));
    renderer.setSize(width, height, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.74;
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
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;

    const camera = new THREE.PerspectiveCamera(28, width / height, 0.1, 50);
    camera.position.set(0.32, 1.78, width / height < 1.25 ? 8.3 : 7.05);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, -0.16, 0);
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minPolarAngle = 0.35;
    controls.maxPolarAngle = Math.PI * 0.54;
    controls.update();

    let userDragging = false;
    let resumeDelay = 0;
    const onControlStart = () => {
      userDragging = true;
      resumeDelay = 2.0;
    };
    const onControlEnd = () => {
      userDragging = false;
    };
    controls.addEventListener('start', onControlStart);
    controls.addEventListener('end', onControlEnd);

    // Balanced studio lighting rig
    const amb = new THREE.AmbientLight(0xffffff, 0.16);
    scene.add(amb);

    const key = new THREE.DirectionalLight(0xfffdf8, 1.15);
    key.position.set(4.5, 6.2, 5.2);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.bias = -0.0005;
    scene.add(key);

    const fill = new THREE.DirectionalLight(0xc6dbd0, 0.35);
    fill.position.set(-5.2, 2.8, 2.8);
    scene.add(fill);

    const rim = new THREE.DirectionalLight(0xffffff, 0.85);
    rim.position.set(-2.5, 4.5, -5.5);
    scene.add(rim);

    // Studio plinth assembly (physical depth anchor)
    const plinthGroup = new THREE.Group();
    plinthGroup.position.set(0, -1.08, 0);
    scene.add(plinthGroup);

    const plinthGeo = new THREE.CylinderGeometry(1.78, 1.88, 0.06, 72);
    const plinthMat = new THREE.MeshStandardMaterial({
      color: 0xd6e0db,
      roughness: 0.85,
      metalness: 0.04,
    });
    const plinthMesh = new THREE.Mesh(plinthGeo, plinthMat);
    plinthMesh.receiveShadow = true;
    plinthGroup.add(plinthMesh);

    const ringGroup = new THREE.Group();
    ringGroup.position.y = 0.036;
    plinthGroup.add(ringGroup);

    const outerRingGeo = new THREE.RingGeometry(1.94, 1.968, 72);
    const outerRingMat = new THREE.MeshBasicMaterial({
      color: 0x1b5e3f,
      side: THREE.DoubleSide,
    });
    const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat);
    outerRing.rotation.x = -Math.PI / 2;
    ringGroup.add(outerRing);

    const innerRingGeo = new THREE.RingGeometry(1.42, 1.438, 64);
    const innerRingMat = new THREE.MeshBasicMaterial({
      color: 0x9ab0a5,
      side: THREE.DoubleSide,
    });
    const innerRing = new THREE.Mesh(innerRingGeo, innerRingMat);
    innerRing.rotation.x = -Math.PI / 2;
    ringGroup.add(innerRing);

    const tickGeo = new THREE.BoxGeometry(0.08, 0.005, 0.012);
    const majorTickGeo = new THREE.BoxGeometry(0.14, 0.006, 0.02);
    const tickMat = new THREE.MeshBasicMaterial({ color: 0x6f877b });
    const majorTickMat = new THREE.MeshBasicMaterial({ color: 0x1b5e3f });

    for (let i = 0; i < 24; i += 1) {
      const major = i % 6 === 0;
      const angle = (i / 24) * Math.PI * 2;
      const r = 2.02 + (major ? 0.07 : 0.04);
      const tick = new THREE.Mesh(major ? majorTickGeo : tickGeo, major ? majorTickMat : tickMat);
      tick.position.set(Math.cos(angle) * r, 0.002, Math.sin(angle) * r);
      tick.rotation.y = -angle;
      ringGroup.add(tick);
    }

    const { mesh: contactDisc, tex: contactTex } = makeContactDisc(1.56, 0.28);
    contactDisc.position.y = 0.032;
    plinthGroup.add(contactDisc);

    // Product pivot groups
    const heroPivot = new THREE.Group();
    scene.add(heroPivot);

    const creamGroup = new THREE.Group();
    const gelGroup = new THREE.Group();
    gelGroup.visible = false;
    heroPivot.add(creamGroup);
    heroPivot.add(gelGroup);

    const disposedMats = [plinthMat, outerRingMat, innerRingMat, tickMat, majorTickMat, contactDisc.material];
    const disposedGeos = [plinthGeo, outerRingGeo, innerRingGeo, tickGeo, majorTickGeo, contactDisc.geometry];

    let tapeNode = null;
    let tapeBaseY = 0;
    let tapeBaseRotY = 0;
    let creamReady = false;
    let gelReady = false;

    const draco = new DRACOLoader();
    draco.setDecoderPath('/draco/');
    const loader = new GLTFLoader();
    loader.setDRACOLoader(draco);

    loader.load(
      '/assets/models/cream.glb',
      (gltf) => {
        if (disposed) return;
        const model = gltf.scene;
        normalizeObject(model, 1.85);
        const tuned = tuneCreamMaterials(model);
        tapeNode = tuned.tapeNode;
        tapeBaseY = tuned.tapeBaseY;
        tapeBaseRotY = tuned.tapeBaseRotY;
        tuned.mats.forEach((m) => disposedMats.push(m));
        creamGroup.add(model);
        creamGroup.rotation.y = CREAM_BASE_YAW;
        creamReady = true;
        setReady(true);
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
        normalizeObject(model, 2.55);
        const tuned = tuneGelMaterials(model);
        tuned.mats.forEach((m) => disposedMats.push(m));
        gelGroup.add(model);
        gelGroup.position.y = 0.25;
        gelGroup.rotation.y = GEL_BASE_YAW;
        gelReady = true;
      },
      undefined,
      () => {}
    );

    // Pause rendering when scrolled out of view
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          stateRef.current.inView = entry.isIntersecting;
        });
      },
      { rootMargin: '120px 0px' }
    );
    io.observe(wrap);

    const onResize = () => {
      if (disposed || !host) return;
      const w = Math.max(1, host.clientWidth);
      const h = Math.max(1, host.clientHeight);
      const aspect = w / h;
      camera.aspect = aspect;
      const targetZ = aspect < 1.25 ? 8.3 : 7.05;
      if (!userDragging) {
        camera.position.set(0.32, 1.78, targetZ);
      }
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(host);

    const clock = new THREE.Clock();
    let autoYaw = 0;
    let smoothPtrX = 0;
    let smoothPtrY = 0;
    let creamScale = 1;
    let gelScale = 0.001;
    let lidLerp = 0;
    let plinthY = -1.08;
    let lastDeg = -1;

    const animate = () => {
      if (disposed) return;
      rafId = requestAnimationFrame(animate);
      if (!stateRef.current.inView) return;

      const delta = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;
      const { activeProduct: prod, lidOpen: open, spinPaused: paused, reducedMotion } = stateRef.current;
      const scrollP = scrollProgressRef ? scrollProgressRef.current : 0;

      // Pointer parallax smoothing
      const tx = !reducedMotion && pointerRef?.current ? pointerRef.current.x : 0;
      const ty = !reducedMotion && pointerRef?.current ? pointerRef.current.y : 0;
      const ptrAlpha = 1 - Math.exp(-delta * 6.0);
      smoothPtrX += (tx - smoothPtrX) * ptrAlpha;
      smoothPtrY += (ty - smoothPtrY) * ptrAlpha;

      // Turntable auto-rotation
      if (!userDragging && resumeDelay > 0) {
        resumeDelay = Math.max(0, resumeDelay - delta);
      }
      if (!paused && !reducedMotion && !userDragging && resumeDelay <= 0) {
        autoYaw += delta * 0.34;
      }

      // Dynamic botanical rim light shifts softly across glass curve
      if (!reducedMotion) {
        rim.position.set(
          -2.4 + Math.cos(t * 0.5) * 1.4 + smoothPtrX * 1.6,
          4.2 + smoothPtrY * 0.8,
          -4.8
        );
      }

      // Hero pivot pose
      if (!reducedMotion) {
        heroPivot.position.y = Math.sin(t * 1.25) * 0.045 - scrollP * 0.06;
        heroPivot.rotation.y = autoYaw + scrollP * 0.72 + smoothPtrX * 0.22;
        heroPivot.rotation.x = 0.05 + scrollP * 0.1 - smoothPtrY * 0.1;
      } else {
        heroPivot.position.y = 0;
        heroPivot.rotation.set(0.05, 0, 0);
      }

      // Ring counter-rotation
      if (!paused && !reducedMotion && !userDragging && resumeDelay <= 0) {
        ringGroup.rotation.y -= delta * 0.12;
      }

      // Smooth product swap (cream jar <-> hydrating gel tube)
      const isCream = prod === 'cream';
      const swapAlpha = reducedMotion ? 1 : 1 - Math.exp(-delta * 7.5);
      const targetCream = isCream && creamReady ? 1 : 0.001;
      const targetGel = !isCream && gelReady ? 1 : 0.001;
      creamScale += (targetCream - creamScale) * swapAlpha;
      gelScale += (targetGel - gelScale) * swapAlpha;
      creamGroup.scale.setScalar(creamScale);
      gelGroup.scale.setScalar(gelScale);
      creamGroup.visible = creamScale > 0.02;
      gelGroup.visible = gelScale > 0.02;

      // Smooth lid unscrew & vertical lift on Restorative Cream
      const lidTarget = open && isCream ? 1 : 0;
      lidLerp += (lidTarget - lidLerp) * (reducedMotion ? 1 : 1 - Math.exp(-delta * 5.6));
      if (tapeNode) {
        tapeNode.position.y = tapeBaseY + lidLerp * 0.44;
        tapeNode.rotation.y = tapeBaseRotY + lidLerp * Math.PI * 0.72;
        tapeNode.rotation.z = -lidLerp * 0.055;
      }

      // Lower plinth subtly when switching to taller gel tube
      const targetPlinthY = isCream ? -1.08 : -1.16;
      plinthY += (targetPlinthY - plinthY) * swapAlpha;
      plinthGroup.position.y = plinthY;

      controls.update();
      renderer.render(scene, camera);

      if (onAngleChange) {
        const effRad = heroPivot.rotation.y - controls.getAzimuthalAngle();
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
      if (rafId !== null) cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      mq.removeEventListener('change', onMqChange);
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('end', onControlEnd);
      controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      draco.dispose();
      envTarget.dispose();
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
      className={`vv-stage ${ready ? 'is-ready' : ''}`}
      role="img"
      aria-label="Interactive 3D studio view of VeraVitalize skincare packaging. Drag to rotate."
    >
      <img
        src={posterSrc}
        alt={posterAlt}
        width="1600"
        height="1000"
        className={`vv-stage-poster ${ready && webglOk ? 'is-hidden' : ''}`}
        style={ready && webglOk ? { display: 'none' } : undefined}
        fetchPriority="high"
      />
      {webglOk && <div ref={canvasHostRef} className="vv-stage-canvas" />}
    </div>
  );
}
