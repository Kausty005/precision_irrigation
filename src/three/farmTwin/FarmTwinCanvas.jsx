import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { createFarmTextures } from './textures';
import { computeZoneRisk } from '../../services/simulationEngine';

const ZONE_COORDS = {
  'zone-1': { x: -3.2, z: -2.5, w: 5.5, d: 4.3, valvePos: [-0.65, 0.26, -1.7] },
  'zone-2': { x: 3.0, z: -2.5, w: 5.5, d: 4.3, valvePos: [0.45, 0.26, -1.7] },
  'zone-3': { x: -3.2, z: 2.3, w: 5.5, d: 4.3, valvePos: [-0.65, 0.26, 1.5] },
  'zone-4': { x: 3.0, z: 2.3, w: 5.5, d: 4.3, valvePos: [0.45, 0.26, 1.5] },
};

const CAMERA_PRESETS = {
  overview: { pos: [14.2, 11.2, 15.2], target: [-0.2, 0.4, 0.2] },
  'zone-1': { pos: [-3.2, 5.4, 3.4], target: [-3.2, 0.4, -2.5] },
  'zone-2': { pos: [3.0, 5.4, 3.4], target: [3.0, 0.4, -2.5] },
  'zone-3': { pos: [-3.2, 5.4, 8.1], target: [-3.2, 0.4, 2.3] },
  'zone-4': { pos: [3.0, 5.4, 8.1], target: [3.0, 0.4, 2.3] },
  tank: { pos: [14.4, 6.2, 7.6], target: [8.4, 2.1, 0.5] },
  top: { pos: [0.01, 20.0, 3.6], target: [0, 0, 0.1] },
};

let cachedCropTuftGeo = null;

/**
 * Builds and caches a single multi-blade organic crop tuft geometry (4 crossed curved blades + central stalk)
 * so 336+ instanced tufts per zone render richly with minimal GPU upload overhead.
 */
function getCropTuftGeometry() {
  if (cachedCropTuftGeo) return cachedCropTuftGeo;

  const positions = [];
  const normals = [];
  const indices = [];
  let vOffset = 0;

  const addBlade = (angleY, lean, height, widthBase) => {
    const segs = 5;
    const cosA = Math.cos(angleY);
    const sinA = Math.sin(angleY);
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const w = widthBase * (1 - t * 0.86);
      const y = t * height;
      const rOut = lean * t * t;
      const cx = cosA * rOut;
      const cz = sinA * rOut;
      const px = -sinA * w;
      const pz = cosA * w;
      positions.push(cx - px, y, cz - pz, cx + px, y, cz + pz);
      normals.push(cosA, 0.45, sinA, cosA, 0.45, sinA);
    }
    for (let i = 0; i < segs; i++) {
      const a = vOffset + i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, c, b, b, c, d);
    }
    vOffset += (segs + 1) * 2;
  };

  addBlade(0.2, 0.16, 0.72, 0.036);
  addBlade(1.85, 0.18, 0.78, 0.034);
  addBlade(3.45, 0.15, 0.7, 0.036);
  addBlade(5.05, 0.17, 0.76, 0.034);
  addBlade(0.95, 0.03, 0.92, 0.028);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  cachedCropTuftGeo = geo;
  return geo;
}

// Pre-allocated color constants to avoid GC allocations during updates
const C_HEAT_RED = new THREE.Color('#d94848');
const C_HEAT_AMBER = new THREE.Color('#f7b955');
const C_HEAT_CYAN = new THREE.Color('#5fd6e6');
const C_HEAT_BLUE = new THREE.Color('#2888f0');
const C_NDVI_RED = new THREE.Color('#f54b5e');
const C_NDVI_YELLOW = new THREE.Color('#ffd166');
const C_NDVI_GREEN = new THREE.Color('#2ee59d');
const C_NDVI_SOIL = new THREE.Color('#1d2e2b');
const C_DRY_WHEAT = new THREE.Color('#cca047');
const C_DRY_OTHER = new THREE.Color('#a88c42');
const C_HEALTHY_TOMATO = new THREE.Color('#2c7e3f');
const C_HEALTHY_OTHER = new THREE.Color('#3ea34f');
const C_LUSH = new THREE.Color('#207848');
const C_SOIL_DRY = new THREE.Color('#9e7750');
const C_SOIL_WET = new THREE.Color('#47301e');

function writeZoneMoistureColor(out, moisture, viewMode, crop) {
  if (viewMode === 'heatmap') {
    const t = Math.max(0, Math.min(1, (moisture - 12) / 28));
    if (t < 0.35) return out.copy(C_HEAT_RED).lerp(C_HEAT_AMBER, t / 0.35);
    if (t < 0.7) return out.copy(C_HEAT_AMBER).lerp(C_HEAT_CYAN, (t - 0.35) / 0.35);
    return out.copy(C_HEAT_CYAN).lerp(C_HEAT_BLUE, (t - 0.7) / 0.3);
  }
  if (viewMode === 'ndvi') {
    const t = Math.max(0, Math.min(1, (moisture - 14) / 22));
    if (t < 0.45) return out.copy(C_NDVI_RED).lerp(C_NDVI_YELLOW, t / 0.45);
    return out.copy(C_NDVI_YELLOW).lerp(C_NDVI_GREEN, (t - 0.45) / 0.55);
  }

  const dryColor = crop === 'Wheat' ? C_DRY_WHEAT : C_DRY_OTHER;
  const healthyColor = crop === 'Tomato' ? C_HEALTHY_TOMATO : C_HEALTHY_OTHER;
  const t = Math.max(0, Math.min(1, (moisture - 16) / 20));
  return t < 0.65
    ? out.copy(dryColor).lerp(healthyColor, t / 0.65)
    : out.copy(healthyColor).lerp(C_LUSH, (t - 0.65) / 0.35);
}

function writeSoilColor(out, moisture, viewMode) {
  if (viewMode === 'heatmap') {
    return writeZoneMoistureColor(out, moisture, 'heatmap', 'Wheat').multiplyScalar(0.85);
  }
  if (viewMode === 'ndvi') {
    return out.copy(C_NDVI_SOIL);
  }
  const t = Math.max(0, Math.min(1, (moisture - 14) / 24));
  return out.copy(C_SOIL_DRY).lerp(C_SOIL_WET, t);
}

export default function FarmTwinCanvas({
  isActive = true,
  zones,
  selectedZoneId,
  crop,
  stage,
  availableWaterL,
  tankCapacityL,
  weatherMode,
  timeOfDay,
  viewMode, // 'realistic' | 'heatmap' | 'ndvi' | 'xray'
  sensorlessMode,
  pipeLeak,
  pumpScheduleMode,
  showLabels,
  cameraPreset,
  cameraTrigger,
  onSelectZone,
  onToggleValve,
  onCalibrateSensor,
  onRepairLeak,
  onRefillTank,
}) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const pinRefs = useRef({});
  const leakPinRef = useRef(null);
  const tankPinRef = useRef(null);

  const [hoverInfo, setHoverInfo] = useState(null);
  const [sceneReady, setSceneReady] = useState(false);
  const [webglError, setWebglError] = useState(null);

  const liveStateRef = useRef({
    zones,
    selectedZoneId,
    crop,
    stage,
    availableWaterL,
    tankCapacityL,
    weatherMode,
    timeOfDay,
    viewMode,
    sensorlessMode,
    pipeLeak,
    pumpScheduleMode,
    showLabels,
  });

  liveStateRef.current = {
    zones,
    selectedZoneId,
    crop,
    stage,
    availableWaterL,
    tankCapacityL,
    weatherMode,
    timeOfDay,
    viewMode,
    sensorlessMode,
    pipeLeak,
    pumpScheduleMode,
    showLabels,
  };

  const callbacksRef = useRef({
    onSelectZone,
    onToggleValve,
    onCalibrateSensor,
    onRepairLeak,
    onRefillTank,
  });
  callbacksRef.current = {
    onSelectZone,
    onToggleValve,
    onCalibrateSensor,
    onRepairLeak,
    onRefillTank,
  };

  const camTargetRef = useRef(null);
  const loopCtrlRef = useRef(null);

  useEffect(() => {
    const preset = CAMERA_PRESETS[cameraPreset];
    if (preset) {
      camTargetRef.current = {
        pos: new THREE.Vector3(...preset.pos),
        target: new THREE.Vector3(...preset.target),
      };
    }
  }, [cameraPreset, cameraTrigger]);

  useEffect(() => {
    if (!loopCtrlRef.current) return;
    if (isActive) {
      loopCtrlRef.current.resize();
      loopCtrlRef.current.start();
    } else {
      loopCtrlRef.current.stop();
    }
  }, [isActive]);

  const formatTwinError = (err, fallback) => {
    console.error('[AquaSense DigitalTwin]', err);
    const frame = String(err?.stack || '')
      .split('\n')
      .slice(1, 3)
      .map((l) => l.trim())
      .join(' | ');
    const msg = err?.message || fallback;
    return frame ? `${msg} (${frame})` : msg;
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return undefined;

    const T = THREE;
    let renderer;
    try {
      renderer = new T.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      try {
        renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
      } catch (err) {
        setWebglError(formatTwinError(err, 'Unable to initialize WebGL context.'));
        return undefined;
      }
    }

    let ro;
    let controls;
    let stopLoop = () => {};
    let cleanupEvents = () => {};

    try {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.outputColorSpace = T.SRGBColorSpace;
      renderer.toneMapping = T.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.12;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = T.PCFShadowMap;

      const scene = new T.Scene();
      scene.fog = new T.FogExp2(0x071d1b, 0.012);

      const camera = new T.PerspectiveCamera(42, 1, 0.1, 140);
      camera.position.set(...CAMERA_PRESETS.overview.pos);

      controls = new OrbitControls(camera, canvas);
      controls.enableDamping = true;
      controls.dampingFactor = 0.065;
      controls.target.set(...CAMERA_PRESETS.overview.target);
      controls.minDistance = 6.5;
      controls.maxDistance = 32;
      controls.maxPolarAngle = Math.PI * 0.465;

      controls.addEventListener('start', () => {
        camTargetRef.current = null;
      });

    const tex = createFarmTextures();

    // Lighting rig (modulated dynamically by timeOfDay & weather)
    const hemiLight = new T.HemisphereLight(0xc8f4e8, 0x163832, 0.92);
    scene.add(hemiLight);

    const sunLight = new T.DirectionalLight(0xfff1d6, 2.45);
    sunLight.position.set(-10, 15, 9);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(1024, 1024);
    sunLight.shadow.bias = -0.0006;
    Object.assign(sunLight.shadow.camera, {
      left: -14,
      right: 14,
      top: 14,
      bottom: -14,
      near: 1,
      far: 48,
    });
    scene.add(sunLight);

    const rimLight = new T.PointLight(0x5fd6e6, 1.35, 36);
    rimLight.position.set(10, 6, -9);
    scene.add(rimLight);

    const farmGroup = new T.Group();
    scene.add(farmGroup);

    const interactiveMeshes = [];
    const registerInteractive = (mesh, meta) => {
      mesh.userData.interact = meta;
      interactiveMeshes.push(mesh);
    };

    // Pedestal Telemetry Rings
    const floorGroup = new T.Group();
    floorGroup.position.y = -1.92;
    scene.add(floorGroup);
    const floorRingMat = new T.MeshBasicMaterial({
      color: 0x8de3b5,
      transparent: true,
      opacity: 0.1,
      side: T.DoubleSide,
    });
    [13.8, 16.4, 19.2].forEach((r) => {
      const ring = new T.Mesh(new T.RingGeometry(r, r + 0.05, 110), floorRingMat);
      ring.rotation.x = -Math.PI / 2;
      floorGroup.add(ring);
    });
    const floorGlow = new T.Mesh(
      new T.PlaneGeometry(34, 28),
      new T.MeshBasicMaterial({
        map: tex.glowTex,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
        blending: T.AdditiveBlending,
      })
    );
    floorGlow.rotation.x = -Math.PI / 2;
    floorGlow.position.y = 0.02;
    floorGroup.add(floorGlow);

    // Sculpted Diorama Terrain Slab with Geological Cross-Section Strata
    const slabMatSide = new T.MeshLambertMaterial({ map: tex.strataTex });
    const slabTopMat = new T.MeshLambertMaterial({ map: tex.grassTex, color: 0x26593d });
    const slabBottomMat = new T.MeshLambertMaterial({ color: 0x0b1c1d });
    const terrainSlab = new T.Mesh(new T.BoxGeometry(22.6, 1.8, 16.6), [
      slabMatSide,
      slabMatSide,
      slabTopMat,
      slabBottomMat,
      slabMatSide,
      slabMatSide,
    ]);
    terrainSlab.position.y = -0.92;
    terrainSlab.receiveShadow = true;
    terrainSlab.castShadow = true;
    farmGroup.add(terrainSlab);

    const trimLine = new T.LineSegments(
      new T.EdgesGeometry(new T.BoxGeometry(22.64, 1.82, 16.64)),
      new T.LineBasicMaterial({ color: 0x5fd6e6, transparent: true, opacity: 0.28 })
    );
    trimLine.position.y = -0.92;
    farmGroup.add(trimLine);

    // Central raised timber/earth footpaths
    const pathMat = new T.MeshLambertMaterial({ color: 0x4b3b2c });
    const pathNS = new T.Mesh(new T.BoxGeometry(0.62, 0.08, 10.6), pathMat);
    pathNS.position.set(-0.1, 0.01, -0.1);
    pathNS.receiveShadow = true;
    farmGroup.add(pathNS);

    const pathEW = new T.Mesh(new T.BoxGeometry(12.6, 0.08, 0.56), pathMat);
    pathEW.position.set(-0.1, 0.01, -0.1);
    pathEW.receiveShadow = true;
    farmGroup.add(pathEW);

    // Irrigation Canal along West & South-West bank
    const canalBedMat = new T.MeshLambertMaterial({ color: 0x0a2b33 });
    const canalWaterMat = new T.MeshPhongMaterial({
      map: tex.canalTex,
      color: 0x2aa8c4,
      emissive: 0x093c4a,
      emissiveIntensity: 0.45,
      specular: 0x99f0ff,
      shininess: 90,
      transparent: true,
      opacity: 0.92,
    });
    const bankMat = new T.MeshLambertMaterial({ color: 0x5d6968 });

    const canalWest = new T.Mesh(new T.PlaneGeometry(2.35, 15.2), canalWaterMat);
    canalWest.rotation.x = -Math.PI / 2;
    canalWest.position.set(-9.1, 0.05, 0.1);
    farmGroup.add(canalWest);

    const canalWestBed = new T.Mesh(new T.BoxGeometry(2.4, 0.1, 15.2), canalBedMat);
    canalWestBed.position.set(-9.1, -0.02, 0.1);
    farmGroup.add(canalWestBed);

    const canalSouth = new T.Mesh(new T.PlaneGeometry(10.6, 2.05), canalWaterMat);
    canalSouth.rotation.x = -Math.PI / 2;
    canalSouth.position.set(-4.8, 0.052, 6.75);
    farmGroup.add(canalSouth);

    [
      [-7.86, 0.11, -0.8, 0.16, 0.24, 13.0],
      [-10.34, 0.11, 0.1, 0.16, 0.24, 15.4],
      [-4.2, 0.11, 5.68, 7.5, 0.24, 0.16],
      [-4.8, 0.11, 7.82, 10.8, 0.24, 0.16],
    ].forEach(([x, y, z, w, h, d]) => {
      const wall = new T.Mesh(new T.BoxGeometry(w, h, d), bankMat);
      wall.position.set(x, y, z);
      wall.castShadow = true;
      wall.receiveShadow = true;
      farmGroup.add(wall);
    });

    const bridge = new T.Mesh(
      new T.BoxGeometry(1.4, 0.12, 2.45),
      new T.MeshLambertMaterial({ color: 0x6f4e32 })
    );
    bridge.position.set(-2.6, 0.2, 6.75);
    bridge.castShadow = true;
    farmGroup.add(bridge);

    // Paved Farm Road
    const roadMesh = new T.Mesh(
      new T.PlaneGeometry(11.4, 1.45),
      new T.MeshLambertMaterial({ map: tex.roadTex })
    );
    roadMesh.rotation.x = -Math.PI / 2;
    roadMesh.position.set(5.4, 0.04, 5.95);
    roadMesh.receiveShadow = true;
    farmGroup.add(roadMesh);

    // Farmhouses & Solar Panels (shared geometries/materials)
    const cottageWallM = new T.MeshLambertMaterial({ color: 0xdce4df });
    const cottageRoofM = new T.MeshLambertMaterial({ color: 0xa64d3b });
    const cottageWinM = new T.MeshLambertMaterial({
      color: 0xffdf99,
      emissive: 0xffb347,
      emissiveIntensity: 0.25,
    });
    const cottageSolarM = new T.MeshPhongMaterial({ color: 0x183c6e, specular: 0x7ab8ff, shininess: 95 });
    const cottageBodyGeo = new T.BoxGeometry(1.5, 0.9, 1.15);
    const cottageRoofGeo = new T.ConeGeometry(1.18, 0.65, 4);
    const cottageSolarGeo = new T.BoxGeometry(0.65, 0.04, 0.42);
    const cottageWinGeo = new T.PlaneGeometry(0.24, 0.28);

    const buildCottage = (cx, cz, rotY) => {
      const g = new T.Group();
      const body = new T.Mesh(cottageBodyGeo, cottageWallM);
      body.position.y = 0.45;
      body.castShadow = true;
      body.receiveShadow = true;
      g.add(body);

      const roof = new T.Mesh(cottageRoofGeo, cottageRoofM);
      roof.position.y = 1.22;
      roof.rotation.y = Math.PI / 4;
      roof.scale.set(1.15, 1, 0.9);
      roof.castShadow = true;
      g.add(roof);

      const solarPanel = new T.Mesh(cottageSolarGeo, cottageSolarM);
      solarPanel.position.set(0.18, 1.18, 0.28);
      solarPanel.rotation.x = 0.45;
      g.add(solarPanel);

      [-0.38, 0.38].forEach((wx) => {
        const win = new T.Mesh(cottageWinGeo, cottageWinM);
        win.position.set(wx, 0.5, -0.585);
        win.rotation.y = Math.PI;
        g.add(win);
      });

      g.position.set(cx, 0.01, cz);
      g.rotation.y = rotY;
      farmGroup.add(g);
    };
    buildCottage(2.1, 7.15, 0.05);
    buildCottage(5.2, 7.15, -0.06);

    // Perimeter Trees (sharing 3 geometries instead of 51 allocations)
    const trunkM = new T.MeshLambertMaterial({ color: 0x5c3e26 });
    const canopyM1 = new T.MeshLambertMaterial({ color: 0x2b753b });
    const canopyM2 = new T.MeshLambertMaterial({ color: 0x3b8c47 });
    const trunkGeo = new T.CylinderGeometry(0.08, 0.13, 0.75, 7);
    const canopyGeo1 = new T.DodecahedronGeometry(0.48, 1);
    const canopyGeo2 = new T.DodecahedronGeometry(0.35, 1);

    const treeGroups = [];
    const treeCoords = [
      [-6.8, -6.5], [-5.2, -6.7], [-3.4, -6.6], [-1.3, -6.6],
      [1.1, -6.6], [3.2, -6.7], [5.1, -6.5], [6.9, -6.4],
      [-7.1, -4.1], [-7.1, -1.6], [-7.1, 1.3], [-7.1, 3.8],
      [7.2, -4.6], [8.8, -5.2], [9.4, -2.5], [9.4, 3.9], [7.9, 7.1],
    ];
    treeCoords.forEach(([tx, tz], idx) => {
      const tg = new T.Group();
      const s = 0.82 + (idx % 4) * 0.14;
      const trunk = new T.Mesh(trunkGeo, trunkM);
      trunk.position.y = 0.37;
      trunk.castShadow = true;
      tg.add(trunk);

      const c1 = new T.Mesh(canopyGeo1, idx % 2 ? canopyM1 : canopyM2);
      c1.position.set(0, 0.95, 0);
      c1.castShadow = true;
      tg.add(c1);

      const c2 = new T.Mesh(canopyGeo2, canopyM2);
      c2.position.set(0.2, 0.8, 0.15);
      c2.castShadow = true;
      tg.add(c2);

      tg.scale.setScalar(s);
      tg.position.set(tx, 0, tz);
      tg.userData = { phase: idx * 0.9 };
      farmGroup.add(tg);
      treeGroups.push(tg);
    });

    // Elevated Water Storage Tower & Pump House
    const towerGroup = new T.Group();
    towerGroup.position.set(8.55, 0, 0.55);
    farmGroup.add(towerGroup);

    const steelM = new T.MeshPhongMaterial({ color: 0x8aa3a8, specular: 0xcfe8ee, shininess: 65 });
    const legGeo = new T.CylinderGeometry(0.06, 0.08, 2.55, 8);
    [
      [-0.65, -0.65],
      [0.65, -0.65],
      [-0.65, 0.65],
      [0.65, 0.65],
    ].forEach(([lx, lz]) => {
      const leg = new T.Mesh(legGeo, steelM);
      leg.position.set(lx, 1.27, lz);
      leg.castShadow = true;
      towerGroup.add(leg);
    });

    const deck = new T.Mesh(new T.CylinderGeometry(1.12, 1.12, 0.14, 24), steelM);
    deck.position.y = 2.55;
    deck.castShadow = true;
    towerGroup.add(deck);

    const tankGlass = new T.Mesh(
      new T.CylinderGeometry(0.95, 0.95, 1.75, 32, 1, true),
      new T.MeshPhongMaterial({
        color: 0xcff5ee,
        specular: 0xffffff,
        shininess: 110,
        transparent: true,
        opacity: 0.24,
        side: T.DoubleSide,
        depthWrite: false,
      })
    );
    tankGlass.position.y = 3.48;
    towerGroup.add(tankGlass);
    registerInteractive(tankGlass, {
      type: 'tank',
      label: 'Water Storage Tower — Click to Refill +2,500 L from Canal',
    });

    const tankWaterMat = new T.MeshPhongMaterial({
      color: 0x3ed4eb,
      emissive: 0x10768a,
      emissiveIntensity: 0.55,
      specular: 0xb8f6ff,
      shininess: 95,
      transparent: true,
      opacity: 0.85,
    });
    const tankWater = new T.Mesh(new T.CylinderGeometry(0.87, 0.87, 1.62, 28), tankWaterMat);
    tankWater.position.y = 2.65;
    towerGroup.add(tankWater);

    const tankRoof = new T.Mesh(new T.ConeGeometry(1.06, 0.55, 24), steelM);
    tankRoof.position.y = 4.62;
    tankRoof.castShadow = true;
    towerGroup.add(tankRoof);

    const pumpHouse = new T.Mesh(
      new T.BoxGeometry(1.45, 0.82, 1.35),
      new T.MeshLambertMaterial({ color: 0x364d52 })
    );
    pumpHouse.position.set(0.05, 0.41, 1.75);
    pumpHouse.castShadow = true;
    towerGroup.add(pumpHouse);

    const pumpRotor = new T.Mesh(
      new T.CylinderGeometry(0.28, 0.28, 0.2, 10),
      new T.MeshLambertMaterial({ color: 0x8de3b5, emissive: 0x2a8f65, emissiveIntensity: 0.5 })
    );
    pumpRotor.rotation.z = Math.PI / 2;
    pumpRotor.position.set(-0.72, 0.42, 1.75);
    towerGroup.add(pumpRotor);

    // Main Pipe Network
    const pipeBaseM = new T.MeshPhongMaterial({ color: 0x5c777c, specular: 0xb2d8de, shininess: 60 });
    const mainLineCurve = new T.CatmullRomCurve3([
      new T.Vector3(7.9, 0.25, 2.2),
      new T.Vector3(6.8, 0.22, 0.0),
      new T.Vector3(-0.1, 0.22, 0.0),
    ]);
    farmGroup.add(new T.Mesh(new T.TubeGeometry(mainLineCurve, 24, 0.085, 8), pipeBaseM));

    // Shared Crop Material & Wind Uniforms across ALL 4 Zones (fast Lambert + 1 shader compile)
    const cropTuftGeo = getCropTuftGeometry();
    const sharedWindUniforms = {
      uTime: { value: 0 },
      uWind: { value: 1 },
      uStageScale: { value: 1 },
    };
    const sharedCropMat = new T.MeshLambertMaterial({
      color: 0xffffff,
      side: T.DoubleSide,
      transparent: false,
      opacity: 1,
    });
    sharedCropMat.customProgramCacheKey = () =>
      `aquasense-crop-wind-v1-${sharedCropMat.transparent ? 'xray' : 'solid'}`;
    sharedCropMat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = sharedWindUniforms.uTime;
      shader.uniforms.uWind = sharedWindUniforms.uWind;
      shader.uniforms.uStageScale = sharedWindUniforms.uStageScale;
      shader.vertexShader =
        `uniform float uTime;\nuniform float uWind;\nuniform float uStageScale;\n` +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          #ifdef USE_INSTANCING
            vec3 instPos = (instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
            float hFrac = clamp(transformed.y / 0.85, 0.0, 1.0);
            transformed.y *= uStageScale;
            float sway = sin(uTime * 2.1 + instPos.x * 0.72 + instPos.z * 0.64) * 0.065 * uWind;
            float swayZ = cos(uTime * 1.65 + instPos.z * 0.85) * 0.045 * uWind;
            transformed.x += sway * hFrac * hFrac;
            transformed.z += swayZ * hFrac * hFrac;
          #endif`
        );
    };

    // Shared Geometries & Materials for Zones
    const zoneSoilGeo = new T.BoxGeometry(5.5, 0.14, 4.3);
    const subPlumeGeo = new T.BoxGeometry(5.5 * 0.92, 0.85, 4.3 * 0.92);
    const borderNSGeo = new T.BoxGeometry(5.64, 0.05, 0.07);
    const borderEWGeo = new T.BoxGeometry(0.07, 0.05, 4.44);
    const beadGeo = new T.SphereGeometry(0.065, 8, 8);
    const beadMat = new T.MeshBasicMaterial({ color: 0x7ef2ff, transparent: true, opacity: 0.9 });
    const valveBodyGeo = new T.CylinderGeometry(0.14, 0.14, 0.24, 12);
    const valveBodyMat = new T.MeshLambertMaterial({ color: 0x3b4d52 });
    const valveWheelGeo = new T.TorusGeometry(0.18, 0.036, 8, 20);
    const riserGeo = new T.CylinderGeometry(0.035, 0.045, 0.72, 8);
    const nozzleGeo = new T.BoxGeometry(0.36, 0.05, 0.06);
    const nozzleMat = new T.MeshPhongMaterial({ color: 0xe6b85c, specular: 0xffe4a8, shininess: 85 });
    const mastGeo = new T.CylinderGeometry(0.03, 0.04, 1.15, 8);
    const solarGeo = new T.BoxGeometry(0.36, 0.03, 0.24);
    const solarMat = new T.MeshPhongMaterial({ color: 0x1a4b8c, specular: 0x7ab8ff, shininess: 95 });
    const beaconGeo = new T.SphereGeometry(0.085, 12, 12);
    const probeGeo = new T.CylinderGeometry(0.025, 0.02, 0.72, 6);
    const probeMat = new T.MeshLambertMaterial({
      color: 0x5fd6e6,
      emissive: 0x208899,
      emissiveIntensity: 0.4,
    });
    const sharedRootMat = new T.MeshLambertMaterial({
      color: 0xbef5ee,
      emissive: 0x2095a8,
      emissiveIntensity: 0.5,
      transparent: true,
      opacity: 0.85,
    });

    const zoneObjects = {};
    const sprinklerHeads = [];
    const flowBeads = [];
    let xrayRootsBuilt = false;

    Object.entries(ZONE_COORDS).forEach(([zoneId, cfg]) => {
      const zg = new T.Group();
      farmGroup.add(zg);

      const soilMat = new T.MeshLambertMaterial({
        map: tex.soilTex,
        color: 0x6b4d33,
        transparent: false,
        opacity: 1,
      });
      const soilMesh = new T.Mesh(zoneSoilGeo, soilMat);
      soilMesh.position.set(cfg.x, 0.04, cfg.z);
      soilMesh.receiveShadow = true;
      zg.add(soilMesh);
      registerInteractive(soilMesh, {
        type: 'zone',
        zoneId,
        label: `Click to Inspect ${zoneId.replace('-', ' ').toUpperCase()}`,
      });

      const subPlumeMat = new T.MeshBasicMaterial({
        color: 0x45d8ef,
        transparent: true,
        opacity: 0.0,
        depthWrite: false,
      });
      const subPlume = new T.Mesh(subPlumeGeo, subPlumeMat);
      subPlume.position.set(cfg.x, -0.45, cfg.z);
      subPlume.visible = false;
      zg.add(subPlume);

      const rootGroup = new T.Group();
      rootGroup.visible = false;
      zg.add(rootGroup);

      const borderMat = new T.MeshBasicMaterial({
        color: 0x8de3b5,
        transparent: true,
        opacity: 0.35,
      });
      const borderGroup = new T.Group();
      const bw = cfg.w + 0.14;
      const bd = cfg.d + 0.14;
      [
        [cfg.x, 0.13, cfg.z - bd / 2, borderNSGeo],
        [cfg.x, 0.13, cfg.z + bd / 2, borderNSGeo],
        [cfg.x - bw / 2, 0.13, cfg.z, borderEWGeo],
        [cfg.x + bw / 2, 0.13, cfg.z, borderEWGeo],
      ].forEach(([bx, by, bz, geo]) => {
        const b = new T.Mesh(geo, borderMat);
        b.position.set(bx, by, bz);
        borderGroup.add(b);
      });
      zg.add(borderGroup);

      // Instanced 3D Crops (14 rows x 24 tufts = 336 tufts per zone)
      const rows = 14;
      const cols = 24;
      const count = rows * cols;
      const instCrops = new T.InstancedMesh(cropTuftGeo, sharedCropMat, count);
      instCrops.castShadow = false;
      instCrops.receiveShadow = true;
      const dummy = new T.Object3D();
      const baseJitter = new Float32Array(count);
      const initColor = new T.Color('#3ea34f');
      let idx = 0;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const px = cfg.x - cfg.w * 0.45 + (c / (cols - 1)) * (cfg.w * 0.9) + (Math.random() - 0.5) * 0.07;
          const pz = cfg.z - cfg.d * 0.44 + (r / (rows - 1)) * (cfg.d * 0.88) + (Math.random() - 0.5) * 0.06;
          dummy.position.set(px, 0.1, pz);
          dummy.rotation.y = Math.random() * Math.PI * 2;
          const sc = 0.8 + Math.random() * 0.42;
          dummy.scale.set(sc, sc, sc);
          dummy.updateMatrix();
          instCrops.setMatrixAt(idx, dummy.matrix);
          instCrops.setColorAt(idx, initColor);
          baseJitter[idx] = (Math.random() - 0.5) * 0.08;
          idx++;
        }
      }
      instCrops.instanceMatrix.needsUpdate = true;
      if (instCrops.instanceColor) instCrops.instanceColor.needsUpdate = true;
      zg.add(instCrops);

      // Branch Pipe + Motorized 3D Valve + 2 Rotating Sprinklers
      const branchCurve = new T.CatmullRomCurve3([
        new T.Vector3(-0.1, 0.22, 0),
        new T.Vector3(cfg.valvePos[0], 0.22, cfg.valvePos[2]),
        new T.Vector3(cfg.x - 1.35, 0.16, cfg.z),
        new T.Vector3(cfg.x + 1.35, 0.16, cfg.z),
      ]);
      const branchPipeMat = pipeBaseM.clone();
      const branchPipe = new T.Mesh(new T.TubeGeometry(branchCurve, 22, 0.055, 7), branchPipeMat);
      zg.add(branchPipe);

      for (let b = 0; b < 5; b++) {
        const bead = new T.Mesh(beadGeo, beadMat);
        bead.visible = false;
        zg.add(bead);
        flowBeads.push({ mesh: bead, curve: branchCurve, phase: b / 5, zoneId });
      }

      const valveGroup = new T.Group();
      valveGroup.position.set(cfg.valvePos[0], 0.34, cfg.valvePos[2]);
      const valveBody = new T.Mesh(valveBodyGeo, valveBodyMat);
      valveGroup.add(valveBody);
      const valveWheelMat = new T.MeshLambertMaterial({
        color: 0xff6b7a,
        emissive: 0x441118,
        emissiveIntensity: 0.4,
      });
      const valveWheel = new T.Mesh(valveWheelGeo, valveWheelMat);
      valveWheel.rotation.x = Math.PI / 2;
      valveWheel.position.y = 0.18;
      valveGroup.add(valveWheel);
      zg.add(valveGroup);
      registerInteractive(valveWheel, {
        type: 'valve',
        zoneId,
        label: `Click Valve: Toggle ${zoneId.replace('-', ' ').toUpperCase()} Irrigation`,
      });
      registerInteractive(valveBody, {
        type: 'valve',
        zoneId,
        label: `Click Valve: Toggle ${zoneId.replace('-', ' ').toUpperCase()} Irrigation`,
      });

      [-1.35, 1.35].forEach((sxOff) => {
        const spG = new T.Group();
        spG.position.set(cfg.x + sxOff, 0.12, cfg.z);
        const riser = new T.Mesh(riserGeo, steelM);
        riser.position.y = 0.36;
        spG.add(riser);

        const head = new T.Group();
        head.position.y = 0.74;
        head.add(new T.Mesh(nozzleGeo, nozzleMat));
        spG.add(head);
        zg.add(spG);

        sprinklerHeads.push({
          head,
          worldPos: new T.Vector3(cfg.x + sxOff, 0.88, cfg.z),
          zoneId,
          angle: Math.random() * 6.28,
        });
      });

      // Solar IoT Soil Sensor Tower
      const sensorGroup = new T.Group();
      const sX = cfg.x + (cfg.x < 0 ? -cfg.w * 0.38 : cfg.w * 0.38);
      const sZ = cfg.z + (cfg.z < 0 ? -cfg.d * 0.35 : cfg.d * 0.35);
      sensorGroup.position.set(sX, 0.1, sZ);

      const mast = new T.Mesh(mastGeo, steelM);
      mast.position.y = 0.57;
      mast.castShadow = true;
      sensorGroup.add(mast);

      const solar = new T.Mesh(solarGeo, solarMat);
      solar.position.set(0, 0.92, 0);
      solar.rotation.x = 0.48;
      sensorGroup.add(solar);

      const beaconMat = new T.MeshBasicMaterial({ color: 0x8de3b5 });
      const beacon = new T.Mesh(beaconGeo, beaconMat);
      beacon.position.y = 1.2;
      sensorGroup.add(beacon);

      const probeRod = new T.Mesh(probeGeo, probeMat);
      probeRod.position.y = -0.36;
      sensorGroup.add(probeRod);

      zg.add(sensorGroup);
      registerInteractive(beacon, {
        type: 'sensor',
        zoneId,
        label: `Click Sensor Tower: Inspect / Calibrate ${zoneId.replace('-', ' ').toUpperCase()}`,
      });
      registerInteractive(solar, {
        type: 'sensor',
        zoneId,
        label: `Click Sensor Tower: Inspect / Calibrate ${zoneId.replace('-', ' ').toUpperCase()}`,
      });

      zoneObjects[zoneId] = {
        cfg,
        soilMat,
        soilMesh,
        subPlume,
        subPlumeMat,
        rootGroup,
        borderMat,
        instCrops,
        baseJitter,
        branchPipeMat,
        valveWheel,
        valveWheelMat,
        beaconMat,
        sensorGroup,
      };
    });

    // Lazy builder for 56 subsurface X-Ray root tubes (only constructed when X-Ray mode is opened!)
    const ensureXrayRoots = () => {
      if (xrayRootsBuilt) return;
      xrayRootsBuilt = true;
      Object.values(zoneObjects).forEach((zo) => {
        const { cfg, rootGroup } = zo;
        for (let r = 0; r < 14; r++) {
          const rx = cfg.x + (Math.random() - 0.5) * (cfg.w * 0.82);
          const rz = cfg.z + (Math.random() - 0.5) * (cfg.d * 0.82);
          const rc = new T.CatmullRomCurve3([
            new T.Vector3(rx, 0.0, rz),
            new T.Vector3(rx + (Math.random() - 0.5) * 0.25, -0.32, rz + (Math.random() - 0.5) * 0.25),
            new T.Vector3(rx + (Math.random() - 0.5) * 0.45, -0.78, rz + (Math.random() - 0.5) * 0.45),
          ]);
          rootGroup.add(new T.Mesh(new T.TubeGeometry(rc, 8, 0.024, 5), sharedRootMat));
        }
      });
    };

    // Pressurized Pipe Leak Visual Group
    const leakGroup = new T.Group();
    leakGroup.visible = false;
    farmGroup.add(leakGroup);

    const leakBeacon = new T.Mesh(
      new T.SphereGeometry(0.22, 14, 14),
      new T.MeshBasicMaterial({ color: 0xff5a6e, transparent: true, opacity: 0.9 })
    );
    leakBeacon.position.y = 0.25;
    leakGroup.add(leakBeacon);

    const leakRing = new T.Mesh(
      new T.RingGeometry(0.45, 0.62, 32),
      new T.MeshBasicMaterial({ color: 0xff6b7a, transparent: true, opacity: 0.75, side: T.DoubleSide })
    );
    leakRing.rotation.x = -Math.PI / 2;
    leakRing.position.y = 0.14;
    leakGroup.add(leakRing);
    registerInteractive(leakBeacon, {
      type: 'leak',
      label: 'ACTIVE PIPE LEAK — Click to Isolate & Repair Line!',
    });

    // Weather Station Anemometer Mast
    const wxMast = new T.Group();
    wxMast.position.set(7.2, 0.05, -2.1);
    const wxPole = new T.Mesh(new T.CylinderGeometry(0.035, 0.05, 2.2, 8), steelM);
    wxPole.position.y = 1.1;
    wxPole.castShadow = true;
    wxMast.add(wxPole);
    const anemometer = new T.Group();
    anemometer.position.y = 2.22;
    const armGeo = new T.BoxGeometry(0.36, 0.02, 0.02);
    const cupGeo = new T.SphereGeometry(0.06, 8, 8);
    const cupMat = new T.MeshLambertMaterial({ color: 0x5fd6e6 });
    for (let k = 0; k < 3; k++) {
      const arm = new T.Mesh(armGeo, steelM);
      arm.rotation.y = (k * Math.PI * 2) / 3;
      const cup = new T.Mesh(cupGeo, cupMat);
      cup.position.set(Math.cos((k * Math.PI * 2) / 3) * 0.18, 0, Math.sin((k * Math.PI * 2) / 3) * 0.18);
      anemometer.add(arm, cup);
    }
    wxMast.add(anemometer);
    farmGroup.add(wxMast);

    // Autonomous Agri-Drone
    const droneGroup = new T.Group();
    droneGroup.position.set(2.5, 3.6, -1.8);
    farmGroup.add(droneGroup);

    const droneBody = new T.Mesh(
      new T.BoxGeometry(0.42, 0.12, 0.3),
      new T.MeshLambertMaterial({ color: 0xd8ebe5 })
    );
    droneGroup.add(droneBody);

    const rotors = [];
    const rotorArmGeo = new T.BoxGeometry(0.36, 0.03, 0.04);
    const rotorGeo = new T.CylinderGeometry(0.18, 0.18, 0.015, 16);
    const rotorMat = new T.MeshBasicMaterial({ color: 0x8de3b5, transparent: true, opacity: 0.45 });
    [
      [-0.32, -0.26],
      [0.32, -0.26],
      [-0.32, 0.26],
      [0.32, 0.26],
    ].forEach(([rx, rz]) => {
      const arm = new T.Mesh(rotorArmGeo, steelM);
      arm.position.set(rx * 0.5, 0.02, rz * 0.5);
      arm.rotation.y = Math.atan2(rz, rx);
      droneGroup.add(arm);

      const rotor = new T.Mesh(rotorGeo, rotorMat);
      rotor.position.set(rx, 0.06, rz);
      droneGroup.add(rotor);
      rotors.push(rotor);
    });

    const scanCone = new T.Mesh(
      new T.ConeGeometry(1.45, 3.4, 28, 1, true),
      new T.MeshBasicMaterial({
        color: 0x8de3b5,
        transparent: true,
        opacity: 0.14,
        side: T.DoubleSide,
        depthWrite: false,
        blending: T.AdditiveBlending,
      })
    );
    scanCone.position.y = -1.75;
    droneGroup.add(scanCone);
    registerInteractive(droneBody, {
      type: 'drone',
      label: 'Agri-Drone NDVI Scanner — Hovering Live',
    });

    // Refractive Teardrop Water Particle System
    const MAX_DROPLETS = 520;
    const dPos = new Float32Array(MAX_DROPLETS * 3);
    const dVel = new Float32Array(MAX_DROPLETS * 3);
    const dAlpha = new Float32Array(MAX_DROPLETS);
    const dAngle = new Float32Array(MAX_DROPLETS);
    const dSize = new Float32Array(MAX_DROPLETS).fill(1);
    const dLife = new Float32Array(MAX_DROPLETS);
    const dState = new Uint8Array(MAX_DROPLETS);

    const dropGeo = new T.BufferGeometry();
    dropGeo.setAttribute('position', new T.BufferAttribute(dPos, 3));
    dropGeo.setAttribute('a', new T.BufferAttribute(dAlpha, 1));
    dropGeo.setAttribute('r', new T.BufferAttribute(dAngle, 1));
    dropGeo.setAttribute('z', new T.BufferAttribute(dSize, 1));

    const dropMat = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: true,
      uniforms: { s: { value: 600 }, k: { value: 1 } },
      vertexShader:
        'attribute float a;attribute float r;attribute float z;varying float v;varying float q;uniform float s;void main(){v=a;q=r;vec4 m=modelViewMatrix*vec4(position,1.);gl_PointSize=z*.26*s/-m.z*(.5+.5*min(a*2.,1.));gl_Position=projectionMatrix*m;}',
      fragmentShader: `uniform float k;varying float v;varying float q;
void main(){vec2 p=vec2(gl_PointCoord.x-.5,.5-gl_PointCoord.y)*2.;float c=cos(q),s=sin(q);vec2 u=vec2(p.x*c+p.y*s,-p.x*s+p.y*c);
float w=u.x<.15?.4*clamp((u.x+.95)/1.1,0.,1.):sqrt(max(.16-(u.x-.15)*(u.x-.15),0.));
float e=smoothstep(0.,.07,w-abs(u.y));if(e<=0.)discard;
vec2 h=(u-vec2(.15,0.))/.45;float hh=dot(h,h);float z=sqrt(max(1.-hh,0.));vec2 hs=vec2(h.x*c-h.y*s,h.x*s+h.y*c);vec3 n=normalize(vec3(hs,z+.15));
vec3 L=normalize(vec3(-.5,.7,.6));float sp=pow(max(dot(reflect(-L,n),vec3(0.,0.,1.)),0.),36.);
float rim=pow(1.-n.z,1.5);float ca=smoothstep(.6,0.,length(hs-vec2(.3,-.4)))*step(hh,1.);
vec3 col=mix(vec3(.55,.88,.98),vec3(.1,.5,.72),rim*1.1)+vec3(sp)+vec3(.7,.96,1.)*ca;
gl_FragColor=vec4(col,clamp((.35+rim*.5+sp+ca*.55)*e*v*k,0.,1.));}`,
    });

    const dropPoints = new T.Points(dropGeo, dropMat);
    dropPoints.frustumCulled = false;
    dropPoints.renderOrder = 10;
    farmGroup.add(dropPoints);

    let dropCursor = 0;
    const allocDroplet = () => {
      for (let n = 0; n < MAX_DROPLETS; n++) {
        const i = (dropCursor + n) % MAX_DROPLETS;
        if (!dState[i]) {
          dropCursor = i + 1;
          return i;
        }
      }
      return -1;
    };

    const spawnDroplet = (x, y, z, vx, vy, vz, life, sz, type = 1) => {
      const i = allocDroplet();
      if (i < 0) return;
      dPos[i * 3] = x;
      dPos[i * 3 + 1] = y;
      dPos[i * 3 + 2] = z;
      dVel[i * 3] = vx;
      dVel[i * 3 + 1] = vy;
      dVel[i * 3 + 2] = vz;
      dLife[i] = life;
      dSize[i] = sz;
      dAlpha[i] = 1;
      dState[i] = type;
    };

    // Raycasting for Click & Hover
    const raycaster = new T.Raycaster();
    const pointer = new T.Vector2();
    let downPos = { x: 0, y: 0 };

    const updatePointer = (ev) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerMove = (ev) => {
      updatePointer(ev);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(interactiveMeshes, false);
      const hit = hits.find((h) => h.object.visible && h.object.parent?.visible !== false);
      if (hit) {
        canvas.style.cursor = 'pointer';
        setHoverInfo(hit.object.userData.interact?.label || null);
      } else {
        canvas.style.cursor = 'grab';
        setHoverInfo(null);
      }
    };

    const onPointerDown = (ev) => {
      downPos = { x: ev.clientX, y: ev.clientY };
    };

    const onPointerUp = (ev) => {
      const dist = Math.hypot(ev.clientX - downPos.x, ev.clientY - downPos.y);
      if (dist > 6) return;
      updatePointer(ev);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(interactiveMeshes, false);
      const hit = hits.find((h) => h.object.visible && h.object.parent?.visible !== false);
      if (!hit) return;
      const meta = hit.object.userData.interact;
      if (!meta) return;

      if (meta.type === 'zone') {
        callbacksRef.current.onSelectZone(meta.zoneId);
      } else if (meta.type === 'valve') {
        callbacksRef.current.onSelectZone(meta.zoneId);
        callbacksRef.current.onToggleValve(meta.zoneId);
      } else if (meta.type === 'sensor') {
        callbacksRef.current.onSelectZone(meta.zoneId);
        callbacksRef.current.onCalibrateSensor(meta.zoneId);
      } else if (meta.type === 'leak') {
        callbacksRef.current.onRepairLeak();
      } else if (meta.type === 'tank') {
        callbacksRef.current.onRefillTank();
      } else if (meta.type === 'drone') {
        const preset = CAMERA_PRESETS[liveStateRef.current?.selectedZoneId] || CAMERA_PRESETS.overview;
        camTargetRef.current = {
          pos: new THREE.Vector3(...preset.pos),
          target: new THREE.Vector3(...preset.target),
        };
      }
    };

    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointerup', onPointerUp);

    const handleResize = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      dropMat.uniforms.s.value = h / (2 * Math.tan((21 * Math.PI) / 180));
    };
      const roInst = new ResizeObserver(handleResize);
      ro = roInst;
      roInst.observe(container);
      handleResize();

      cleanupEvents = () => {
        canvas.removeEventListener('pointermove', onPointerMove);
        canvas.removeEventListener('pointerdown', onPointerDown);
        canvas.removeEventListener('pointerup', onPointerUp);
      };

    const projV = new T.Vector3();
    const projectPin = (el, wx, wy, wz) => {
      if (!el) return;
      projV.set(wx, wy, wz).project(camera);
      if (projV.z > 1) {
        el.style.opacity = '0';
        return;
      }
      const x = (projV.x * 0.5 + 0.5) * container.clientWidth;
      const y = (-projV.y * 0.5 + 0.5) * container.clientHeight;
      el.style.transform = `translate(-50%, -100%) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      el.style.opacity = '1';
    };

    const tmpCropColor = new T.Color();
    const tmpBaseCropColor = new T.Color();
    const tmpSoilColor = new T.Color();
    let lastTime = performance.now();
    let rafId = 0;
    let running = false;
    let prevZoneSignature = '';
    let firstFrameDone = false;

    const animate = (now) => {
      if (!running) return;
      try {
      if (!container.clientWidth || !container.clientHeight) {
        handleResize();
        rafId = requestAnimationFrame(animate);
        return;
      }
      const frameNow = Number.isFinite(now) ? now : performance.now();
      const dt = Math.max(0, Math.min((frameNow - lastTime) / 1000, 0.05));
      lastTime = frameNow;
      const st = liveStateRef.current;
      const elapsed = frameNow * 0.001;

      if (camTargetRef.current?.pos && camTargetRef.current?.target) {
        camera.position.lerp(camTargetRef.current.pos, Math.min(dt * 4.5, 1));
        controls.target.lerp(camTargetRef.current.target, Math.min(dt * 4.5, 1));
        if (camera.position.distanceTo(camTargetRef.current.pos) < 0.08) {
          camTargetRef.current = null;
        }
      }
      controls.update();

      const hour = st.timeOfDay;
      const dayFactor = Math.max(0, Math.sin(((hour - 6) / 12) * Math.PI));
      const isNight = hour < 6.2 || hour > 18.8;
      const sunAngle = ((hour - 6) / 12) * Math.PI;
      sunLight.position.set(
        Math.cos(sunAngle) * -16,
        Math.max(3, Math.sin(sunAngle) * 18),
        9
      );

      const weatherDim =
        st.weatherMode === 'storm' ? 0.42 : st.weatherMode === 'rain' ? 0.65 : 1.0;
      const sunWarmth = st.weatherMode === 'drought' ? 0xffd29e : dayFactor < 0.35 ? 0xffb88c : 0xfff3de;
      sunLight.color.setHex(sunWarmth);
      sunLight.intensity = (0.38 + dayFactor * 2.35) * weatherDim;
      hemiLight.intensity = (0.42 + dayFactor * 0.58) * weatherDim;
      rimLight.intensity = isNight ? 2.4 : 1.15;
      cottageWinM.emissiveIntensity = isNight ? 1.55 : 0.25;

      tex.canalTex.offset.y -= dt * 0.22;

      const waterRatio = Math.max(0.04, Math.min(1, st.availableWaterL / st.tankCapacityL));
      tankWater.scale.y = waterRatio;
      tankWater.position.y = 2.63 + (1.62 * waterRatio) / 2;
      const anyValveOpen = st.zones.some((z) => z.valveOpen) && st.availableWaterL > 10;
      if (anyValveOpen) {
        pumpRotor.rotation.x += dt * 7;
      }

      treeGroups.forEach((tg) => {
        tg.rotation.z = Math.sin(elapsed * 1.1 + tg.userData.phase) * 0.025;
      });

      const stageHeightMap = {
        Sprouting: 0.42,
        Vegetative: 0.75,
        Flowering: 1.02,
        Maturity: 1.12,
      };
      const stageScale = stageHeightMap[st.stage] || 1.0;

      sharedWindUniforms.uTime.value = elapsed;
      sharedWindUniforms.uWind.value = st.weatherMode === 'storm' ? 2.1 : st.weatherMode === 'rain' ? 1.4 : 1.0;
      sharedWindUniforms.uStageScale.value += (stageScale - sharedWindUniforms.uStageScale.value) * Math.min(dt * 4, 1);

      anemometer.rotation.y += dt * (st.weatherMode === 'storm' ? 11 : st.weatherMode === 'rain' ? 6.5 : 3.2);

      const isXray = st.viewMode === 'xray';
      if (isXray) {
        ensureXrayRoots();
      }
      if (slabTopMat.transparent !== isXray) {
        slabTopMat.transparent = isXray;
        slabTopMat.opacity = isXray ? 0.28 : 1;
        slabTopMat.needsUpdate = true;
      }
      if (sharedCropMat.transparent !== isXray) {
        sharedCropMat.transparent = isXray;
        sharedCropMat.opacity = isXray ? 0.34 : 1;
        sharedCropMat.needsUpdate = true;
      }

      const sig = `${st.crop}-${st.viewMode}-${st.selectedZoneId}-${st.sensorlessMode}-${st.zones
        .map((z) => `${Math.round(z.moisture)}-${z.valveOpen}-${z.sensorStatus}`)
        .join('|')}`;
      const colorsDirty = sig !== prevZoneSignature;
      prevZoneSignature = sig;

      st.zones.forEach((zone) => {
        const zo = zoneObjects[zone.id];
        if (!zo) return;

        if (zo.soilMat.transparent !== isXray) {
          zo.soilMat.transparent = isXray;
          zo.soilMat.needsUpdate = true;
        }
        zo.soilMat.opacity = isXray ? 0.24 : 1;
        zo.subPlume.visible = isXray;
        zo.rootGroup.visible = isXray;
        if (isXray) {
          zo.subPlumeMat.opacity = 0.14 + (zone.moisture / 50) * 0.36;
          zo.subPlume.scale.y = Math.max(0.25, Math.min(1.15, zone.moisture / 36));
        }

        if (colorsDirty) {
          writeSoilColor(tmpSoilColor, zone.moisture, st.viewMode);
          zo.soilMat.color.copy(tmpSoilColor);
          writeZoneMoistureColor(tmpBaseCropColor, zone.moisture, st.viewMode, st.crop);
          const count = zo.instCrops.count;
          for (let i = 0; i < count; i++) {
            const j = zo.baseJitter[i];
            tmpCropColor.copy(tmpBaseCropColor).offsetHSL(j * 0.25, j * 0.15, j * 0.5);
            zo.instCrops.setColorAt(i, tmpCropColor);
          }
          if (zo.instCrops.instanceColor) zo.instCrops.instanceColor.needsUpdate = true;
        }

        const risk = computeZoneRisk(zone.moisture, st.crop);
        const isSel = zone.id === st.selectedZoneId;
        if (risk.level === 'high') {
          zo.borderMat.color.setHex(0xff6b7a);
          zo.borderMat.opacity = 0.55 + Math.sin(elapsed * 5) * 0.3;
        } else if (isSel) {
          zo.borderMat.color.setHex(0x8de3b5);
          zo.borderMat.opacity = 0.92;
        } else if (zone.valveOpen) {
          zo.borderMat.color.setHex(0x5fd6e6);
          zo.borderMat.opacity = 0.65;
        } else {
          zo.borderMat.color.setHex(0x8de3b5);
          zo.borderMat.opacity = 0.22;
        }

        if (zone.valveOpen) {
          zo.valveWheel.rotation.z += dt * 3.5;
          zo.valveWheelMat.color.setHex(0x8de3b5);
          zo.valveWheelMat.emissive.setHex(0x1f7a52);
          zo.branchPipeMat.color.setHex(0x5fd6e6);
          zo.branchPipeMat.emissive.setHex(0x147a8e);
        } else {
          zo.valveWheelMat.color.setHex(0xff6b7a);
          zo.valveWheelMat.emissive.setHex(0x551520);
          zo.branchPipeMat.color.setHex(0x5c777c);
          zo.branchPipeMat.emissive.setHex(0x000000);
        }

        if (st.sensorlessMode) {
          zo.beaconMat.color.setHex(0x5fd6e6);
          zo.sensorGroup.scale.setScalar(0.82);
        } else if (zone.sensorStatus === 'drift') {
          zo.beaconMat.color.setHex(Math.sin(elapsed * 8) > 0 ? 0xf7b955 : 0x553810);
          zo.sensorGroup.scale.setScalar(1.0);
        } else {
          zo.beaconMat.color.setHex(0x8de3b5);
          zo.sensorGroup.scale.setScalar(1.0);
        }
      });

      flowBeads.forEach((b) => {
        const z = st.zones.find((item) => item.id === b.zoneId);
        const active = z?.valveOpen && st.availableWaterL > 10;
        b.mesh.visible = Boolean(active);
        if (active) {
          const nextPhase = Number.isFinite(b.phase)
            ? (((b.phase + dt * 0.45) % 1) + 1) % 1
            : 0;
          b.phase = Math.max(0, Math.min(0.9999, nextPhase));
          const pt = b.curve.getPoint(b.phase);
          b.mesh.position.copy(pt);
        }
      });

      sprinklerHeads.forEach((sp) => {
        const z = st.zones.find((item) => item.id === sp.zoneId);
        const leakBlocked = st.pipeLeak.active && st.pipeLeak.zoneId === sp.zoneId && !st.pipeLeak.isolated;
        if (z?.valveOpen && st.availableWaterL > 10) {
          sp.head.rotation.y += dt * 3.4;
          sp.angle = sp.head.rotation.y;
          const spawnCount = leakBlocked ? 1 : 3;
          for (let k = 0; k < spawnCount; k++) {
            if (Math.random() < 0.72) {
              const a = sp.angle + (k % 2 ? Math.PI : 0) + (Math.random() - 0.5) * 0.25;
              const speed = (leakBlocked ? 1.4 : 2.55) + Math.random() * 0.65;
              spawnDroplet(
                sp.worldPos.x,
                sp.worldPos.y,
                sp.worldPos.z,
                Math.cos(a) * speed,
                1.65 + Math.random() * 0.55,
                Math.sin(a) * speed,
                0.55 + Math.random() * 0.18,
                0.85 + Math.random() * 0.35,
                1
              );
            }
          }
        }
      });

      if (st.pipeLeak.active && !st.pipeLeak.isolated) {
        const zCfg = ZONE_COORDS[st.pipeLeak.zoneId] || ZONE_COORDS['zone-2'];
        const lx = zCfg.valvePos[0] + (zCfg.x - zCfg.valvePos[0]) * 0.35;
        const lz = zCfg.valvePos[2] + (zCfg.z - zCfg.valvePos[2]) * 0.35;
        leakGroup.visible = true;
        leakGroup.position.set(lx, 0, lz);
        leakRing.scale.setScalar(1 + Math.sin(elapsed * 7) * 0.28);
        for (let k = 0; k < 4; k++) {
          spawnDroplet(
            lx,
            0.25,
            lz,
            (Math.random() - 0.5) * 1.9,
            3.8 + Math.random() * 2.2,
            (Math.random() - 0.5) * 1.9,
            0.78 + Math.random() * 0.2,
            1.0 + Math.random() * 0.45,
            1
          );
        }
      } else {
        leakGroup.visible = false;
      }

      if (st.weatherMode === 'rain' || st.weatherMode === 'storm') {
        const rate = st.weatherMode === 'storm' ? 14 : 7;
        for (let k = 0; k < rate; k++) {
          spawnDroplet(
            (Math.random() - 0.5) * 20,
            7.8 + Math.random() * 2.5,
            (Math.random() - 0.5) * 14,
            st.weatherMode === 'storm' ? -1.4 : -0.4,
            -9.5 - Math.random() * 2.5,
            0.35,
            0.95,
            0.75 + Math.random() * 0.35,
            2
          );
        }
      }

      const GRAVITY = -8.5;
      for (let i = 0; i < MAX_DROPLETS; i++) {
        const s = dState[i];
        if (!s) {
          dAlpha[i] = 0;
          continue;
        }
        dVel[i * 3 + 1] += GRAVITY * dt;
        dPos[i * 3] += dVel[i * 3] * dt;
        dPos[i * 3 + 1] += dVel[i * 3 + 1] * dt;
        dPos[i * 3 + 2] += dVel[i * 3 + 2] * dt;
        dLife[i] -= dt;
        dAngle[i] = Math.atan2(dVel[i * 3 + 1], dVel[i * 3]);
        dAlpha[i] = Math.max(0, Math.min(1, dLife[i] * 3.2));
        if (dLife[i] <= 0 || dPos[i * 3 + 1] < 0.08) {
          dState[i] = 0;
          dAlpha[i] = 0;
        }
      }
      dropGeo.attributes.position.needsUpdate = true;
      dropGeo.attributes.a.needsUpdate = true;
      dropGeo.attributes.r.needsUpdate = true;
      dropGeo.attributes.z.needsUpdate = true;

      const targetCfg = ZONE_COORDS[st.selectedZoneId] || ZONE_COORDS['zone-2'];
      const patrolX = targetCfg.x + Math.sin(elapsed * 0.65) * 1.65;
      const patrolZ = targetCfg.z + Math.cos(elapsed * 0.5) * 1.25;
      droneGroup.position.x += (patrolX - droneGroup.position.x) * Math.min(dt * 1.4, 1);
      droneGroup.position.z += (patrolZ - droneGroup.position.z) * Math.min(dt * 1.4, 1);
      droneGroup.position.y = 3.55 + Math.sin(elapsed * 2.3) * 0.14;
      droneGroup.rotation.y = Math.atan2(patrolX - droneGroup.position.x, patrolZ - droneGroup.position.z);
      rotors.forEach((r) => {
        r.rotation.y += dt * 28;
      });

      renderer.render(scene, camera);
      camera.updateMatrixWorld();

      if (st.showLabels) {
        Object.entries(ZONE_COORDS).forEach(([zid, cfg]) => {
          projectPin(pinRefs.current?.[zid], cfg.x, 1.38, cfg.z);
        });
        if (st.pipeLeak?.active && !st.pipeLeak.isolated) {
          const zCfg = ZONE_COORDS[st.pipeLeak.zoneId] || ZONE_COORDS['zone-2'];
          const lx = zCfg.valvePos[0] + (zCfg.x - zCfg.valvePos[0]) * 0.35;
          const lz = zCfg.valvePos[2] + (zCfg.z - zCfg.valvePos[2]) * 0.35;
          projectPin(leakPinRef.current, lx, 1.25, lz);
        }
        projectPin(tankPinRef.current, 8.55, 5.2, 0.55);
      }

      if (!firstFrameDone) {
        firstFrameDone = true;
        setSceneReady(true);
      }
      rafId = requestAnimationFrame(animate);
      } catch (err) {
        running = false;
        setWebglError(formatTwinError(err, '3D Digital Twin render error.'));
      }
    };

    const startLoop = () => {
      if (running) return;
      handleResize();
      running = true;
      lastTime = performance.now();
      rafId = requestAnimationFrame(animate);
    };

    const stopLoopFn = () => {
      running = false;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };
    stopLoop = stopLoopFn;

    loopCtrlRef.current = { start: startLoop, stop: stopLoopFn, resize: handleResize };

    if (isActive) {
      startLoop();
    }
    } catch (err) {
      setWebglError(formatTwinError(err, '3D Digital Twin initialization error.'));
    }

    return () => {
      stopLoop();
      loopCtrlRef.current = null;
      if (ro) ro.disconnect();
      cleanupEvents();
      if (controls) controls.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div ref={containerRef} className="twin-viewport">
      <canvas ref={canvasRef} className="twin-canvas" />

      {(!sceneReady || webglError) && (
        <div
          className="glass-panel-dark"
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            padding: '12px 20px',
            zIndex: 30,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            fontSize: 13,
            color: webglError ? '#ff8e9a' : 'var(--mint)',
          }}
        >
          <span className={webglError ? 'alert-dot' : 'live-dot'} />
          {webglError || 'Initializing 3D Farm Digital Twin on GPU...'}
        </div>
      )}

      {showLabels &&
        zones.map((z) => {
          const risk = computeZoneRisk(z.moisture, crop);
          const isSelected = z.id === selectedZoneId;
          return (
            <button
              key={z.id}
              type="button"
              ref={(el) => {
                pinRefs.current[z.id] = el;
              }}
              className="zone-pin"
              style={{ border: 'none', background: 'transparent', padding: 0 }}
              onClick={() => onSelectZone(z.id)}
            >
              <div
                className={`zone-pin-card ${isSelected ? 'selected' : ''} ${
                  risk.level === 'high' ? 'high-risk' : ''
                }`}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                    font: '600 12px Sora, sans-serif',
                    color: 'var(--ink)',
                  }}
                >
                  <span>{z.name}</span>
                  {z.valveOpen && (
                    <span
                      style={{
                        fontSize: 9.5,
                        padding: '1px 6px',
                        borderRadius: 99,
                        background: 'rgba(95, 214, 230, 0.22)',
                        color: 'var(--aq)',
                      }}
                    >
                      SPRINKLING
                    </span>
                  )}
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--mute)', marginTop: 2 }}>
                  Moisture: <b style={{ color: 'var(--ink)' }}>{Math.round(z.moisture)}%</b>
                  {sensorlessMode && (
                    <span style={{ color: 'var(--aq)', marginLeft: 4 }}>(AI)</span>
                  )}
                </div>
                <div style={{ fontSize: 11, fontWeight: 600, color: risk.color, marginTop: 1 }}>
                  {risk.label}
                  {z.sensorStatus === 'drift' && !sensorlessMode && (
                    <span style={{ color: 'var(--amber)', marginLeft: 6 }}>· Drift</span>
                  )}
                </div>
              </div>
              <div className="zone-pin-stem" />
            </button>
          );
        })}

      {showLabels && (
        <button
          type="button"
          ref={tankPinRef}
          className="zone-pin"
          style={{ border: 'none', background: 'transparent', padding: 0 }}
          onClick={onRefillTank}
        >
          <div className="zone-pin-card" style={{ minWidth: 118 }}>
            <div style={{ font: '600 11px Sora, sans-serif', color: 'var(--aq)' }}>
              Reservoir Tower
            </div>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--ink)', marginTop: 2 }}>
              {Math.round(availableWaterL).toLocaleString()} L
            </div>
            <div style={{ fontSize: 10, color: 'var(--mute)' }}>Click to refill +2.5k L</div>
          </div>
          <div className="zone-pin-stem" />
        </button>
      )}

      {showLabels && pipeLeak.active && !pipeLeak.isolated && (
        <button
          type="button"
          ref={leakPinRef}
          className="zone-pin"
          style={{ border: 'none', background: 'transparent', padding: 0 }}
          onClick={onRepairLeak}
        >
          <div className="zone-pin-card high-risk" style={{ minWidth: 148 }}>
            <div style={{ font: '700 11px Sora, sans-serif', color: '#ff8e9a' }}>
              PIPE LEAK DETECTED
            </div>
            <div style={{ fontSize: 11, color: 'var(--ink)', marginTop: 2 }}>
              -{pipeLeak.flowLossLpm} L/min · Click to Repair
            </div>
          </div>
          <div className="zone-pin-stem" />
        </button>
      )}

      {hoverInfo && (
        <div
          className="glass-panel-dark"
          style={{
            position: 'absolute',
            bottom: 84,
            left: '50%',
            transform: 'translateX(-50%)',
            padding: '7px 14px',
            fontSize: 12,
            color: 'var(--mint)',
            zIndex: 24,
            pointerEvents: 'none',
            whiteSpace: 'nowrap',
          }}
        >
          {hoverInfo}
        </div>
      )}
    </div>
  );
}
