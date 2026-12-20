import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

const SLIDES = [
  {
    tag: 'Smart irrigation · Three.js interactive twin',
    title1: 'Every Drop Counts.',
    title2: 'Every Decision Matters.',
    desc: 'An intelligent digital twin platform that predicts, simulates, and optimizes every drop of water for smarter agriculture.',
    buttons: [
      { label: 'Launch 3D Farm Twin', action: 'nav', target: 'digital-twin' },
      { label: 'How It Works (Scroll)', action: 'scroll' },
    ],
    stats: [
      { label: 'Hydration Intake', value: '42', unit: 'mL/s', extra: 'spark' },
      { label: 'Soil Moisture Level', value: '76%', unit: 'Optimal' },
      { label: 'Root Nutrient Absorption', value: 'Active', unit: '· 94% Efficiency', extra: 94 },
      { label: 'Growth Phase:', value: 'Sprouting', unit: '', extra: 'ring' },
    ],
    stageLabel: 'Plant Twin',
  },
  {
    tag: '01 · Soil & weather ingestion',
    title1: 'Every Sensor.',
    title2: 'One Live Model.',
    desc: 'Capacitive probes and weather feeds are ingested every five minutes, cleaned and merged into one field model, so every irrigation decision starts from the same ground truth.',
    buttons: [
      { label: 'Sync Weather & Sensors', action: 'boost' },
      { label: 'Open Ingestion Pipeline', action: 'nav', target: 'platform' },
    ],
    stats: [
      { label: 'Nodes Online', value: '142', unit: '/144', extra: 98 },
      { label: 'Sync Interval', value: '5', unit: 'min' },
      { label: 'Probe Depths', value: '10·30·60', unit: 'cm' },
      { label: 'Forecast Feeds', value: '3', unit: 'sources' },
    ],
    stageLabel: 'Sensor Ingestion',
  },
  {
    tag: '02 · Crop-stage-aware AI',
    title1: 'Water Follows',
    title2: 'The Growth Stage.',
    desc: 'The model tracks crop stage from planting date, heat units and canopy data, then sets a daily target per zone instead of one flat schedule, with priority water at flowering.',
    buttons: [
      { label: 'Optimize Hydration', action: 'boost' },
      { label: 'Open 3D Farm Twin', action: 'nav', target: 'digital-twin' },
    ],
    stats: [
      { label: 'Daily Target', value: '12', unit: 'mm' },
      { label: 'Current Phase', value: 'Bloom', unit: '→ Fruit' },
      { label: 'Crop Coefficient', value: '1.15', unit: 'Kc', extra: 82 },
      { label: 'Critical Window', value: 'Flowering', unit: 'active' },
    ],
    stageLabel: 'Root Hydration & Bloom',
  },
  {
    tag: '03 · Rainfall-aware scheduling',
    title1: 'Rain Decides,',
    title2: 'Not The Clock.',
    desc: 'Rain probability and soil absorption are checked before every cycle. When enough water is on its way, irrigation pauses and the saving is logged against the schedule.',
    buttons: [
      { label: 'Review Schedule', action: 'nav', target: 'predictor' },
    ],
    stats: [
      { label: 'Rain Forecast', value: '+14', unit: 'mm' },
      { label: 'Irrigation', value: 'Paused', unit: 'auto' },
      { label: 'Water Saved', value: '32,000', unit: 'L' },
      { label: 'Forecast Confidence', value: '87%', unit: '', extra: 87 },
    ],
    stageLabel: 'Rainfall Scheduling',
  },
  {
    tag: '04 · Water-use dashboard',
    title1: 'Waste Down.',
    title2: 'Yield Protected.',
    desc: 'One live view of water used, waste avoided and plant stress in every field, so managers can prove savings and spot problem zones before yield is affected.',
    buttons: [
      { label: 'Open Water Analytics', action: 'nav', target: 'analytics' },
    ],
    stats: [
      { label: 'Water Waste', value: '−34%', unit: 'vs. last season' },
      { label: 'Water Stress', value: 'Minimal', unit: 'all zones' },
      { label: 'Litres per Hectare', value: '−21%', unit: '', extra: 79 },
      { label: 'Audit Report', value: 'Ready', unit: 'PDF · CSV' },
    ],
    stageLabel: 'Water Dashboard',
  },
  {
    tag: '05 · Abnormal sensor alerts',
    title1: 'Catch Faults',
    title2: 'Before Crops Do.',
    desc: 'Every reading is compared with neighbouring nodes and its own history. Stuck, spiking or drifting sensors are flagged within minutes and recalibrated without a site visit.',
    buttons: [
      { label: 'Review Alerts & Leaks', action: 'nav', target: 'platform' },
    ],
    stats: [
      { label: 'Alert', value: 'Node #14', unit: 'drift' },
      { label: 'Status', value: 'Calibrated', unit: 'auto', extra: 100 },
      { label: 'Detection Time', value: '4', unit: 'min' },
      { label: 'Action Needed', value: 'None', unit: '0 tasks' },
    ],
    stageLabel: 'Anomaly Alerts',
  },
  {
    tag: '06 · What-if water constraints',
    title1: 'Plan For Drought',
    title2: 'Before It Arrives.',
    desc: 'Replay your fields with less water. The sandbox shows the trade-off between yield, stress and cost so you can choose an allocation plan and push it to the live schedule.',
    buttons: [
      { label: 'Run What-If Scenario', action: 'nav', target: 'predictor' },
    ],
    stats: [
      { label: 'Allocation', value: '25%', unit: 'drought' },
      { label: 'Yield Impact', value: '−4.2%', unit: '', extra: 42 },
      { label: 'Peak Stress', value: 'Moderate', unit: 'week 6' },
      { label: 'Water Saved', value: '18%', unit: 'vs. baseline' },
    ],
    stageLabel: 'What-If Sandbox',
  },
  {
    tag: '07 · Low-connectivity support',
    title1: 'Works Where',
    title2: 'Signal Doesn’t.',
    desc: 'Remote fields keep running without coverage. Nodes send compact LoRaWAN payloads and the edge gateway executes schedules offline, then syncs automatically when the link returns.',
    buttons: [
      { label: 'Check Edge Sync', action: 'nav', target: 'platform' },
      { label: 'Explore 3D Farm Twin', action: 'nav', target: 'digital-twin' },
    ],
    stats: [
      { label: 'Payload', value: '1.4', unit: 'KB' },
      { label: 'Protocol', value: 'LoRaWAN', unit: 'low power' },
      { label: 'Edge Gateway', value: 'Offline OK', unit: '', extra: 100 },
      { label: 'Catch-up', value: 'Auto', unit: 'on reconnect' },
    ],
    stageLabel: 'Offline Edge Sync',
  },
];

const PHASES = ['Sprouting', 'Vegetative', 'Budding', 'Blooming'];

export default function HomePage({ onNavigate }) {
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const railDotRef = useRef(null);
  const railLabelRef = useRef(null);
  const hudAbsRef = useRef(null);
  const hudDropRef = useRef(null);
  const hudRotRef = useRef(null);
  const ringRef = useRef(null);
  const phaseValRef = useRef(null);
  const ringPhaseRef = useRef(null);
  const boostStateRef = useRef({ boost: 0, bonus: 0 });
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const mx = document.documentElement.scrollHeight - window.innerHeight;
      const tp = mx > 0 ? window.scrollY / mx : 0;
      const idx = Math.min(SLIDES.length - 1, Math.floor(tp * SLIDES.length * 0.9999));
      if (railDotRef.current) railDotRef.current.style.top = `${tp * 100}%`;
      if (railLabelRef.current) {
        railLabelRef.current.textContent = idx
          ? `Stage 0${idx}: ${SLIDES[idx].stageLabel}`
          : SLIDES[0].stageLabel;
      }
      setActiveSlide(idx);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return undefined;

    const T = THREE;
    const renderer = new T.WebGLRenderer({
      canvas: cv,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = T.SRGBColorSpace;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;

    const scene = new T.Scene();
    const cam = new T.PerspectiveCamera(40, 1, 0.1, 100);
    const D = 11.9;
    cam.position.set(0, 6, 11);
    cam.lookAt(0, 1.75, 0);

    const hemiLight = new T.HemisphereLight(0xbfeee0, 0x16403a, 0.95);
    scene.add(hemiLight);
    const dl = new T.DirectionalLight(0xfff4e0, 2.8);
    dl.position.set(-3, 9, 6);
    dl.castShadow = true;
    dl.shadow.mapSize.set(1024, 1024);
    dl.shadow.bias = -0.0006;
    Object.assign(dl.shadow.camera, { left: -5, right: 5, top: 7, bottom: -3 });
    scene.add(dl);

    const rl = new T.PointLight(0x5fd6e6, 1.4, 16);
    rl.position.set(3, 3, -4);
    scene.add(rl);

    const W = new T.Group();
    const TILT = new T.Group();
    const P = new T.Group();
    scene.add(W);
    W.add(TILT);
    TILT.add(P);

    const cl = (x, a, b) => Math.max(a, Math.min(b, x));
    const sm = (x, a, b) => {
      const t = cl((x - a) / (b - a), 0, 1);
      return t * t * (3 - 2 * t);
    };
    const V = (a, b, c) => new T.Vector3(a, b, c);
    const BY = 0.85;

    function mk(w, h, fn, rep) {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      fn(c.getContext('2d'), w, h);
      const t = new T.CanvasTexture(c);
      t.colorSpace = T.SRGBColorSpace;
      t.wrapS = t.wrapT = T.RepeatWrapping;
      if (rep) t.repeat.set(rep[0], rep[1]);
      t.anisotropy = 4;
      return t;
    }

    const leafTex = mk(256, 256, (x, w, h) => {
      const g = x.createLinearGradient(0, h, 0, 0);
      g.addColorStop(0, '#1d5a2c');
      g.addColorStop(0.6, '#2e8a3f');
      g.addColorStop(1, '#4aa84e');
      x.fillStyle = g;
      x.fillRect(0, 0, w, h);
      x.strokeStyle = 'rgba(200,235,160,.38)';
      x.lineWidth = 1.5;
      for (let k = 0; k < 11; k++) {
        const y = h - 18 - k * 20;
        [-1, 1].forEach((d) => {
          x.beginPath();
          x.moveTo(w / 2, y);
          x.quadraticCurveTo(w / 2 + d * w * 0.22, y - 14, w / 2 + d * w * 0.46, y - 42);
          x.stroke();
        });
      }
      x.fillStyle = '#bfe28a';
      x.fillRect(w / 2 - 2, 0, 4, h);
    });

    const petTex = mk(128, 128, (x, w, h) => {
      const g = x.createLinearGradient(0, h, 0, 0);
      g.addColorStop(0, '#cfe9b0');
      g.addColorStop(0.35, '#ffffff');
      g.addColorStop(1, '#f3f8ee');
      x.fillStyle = g;
      x.fillRect(0, 0, w, h);
      x.strokeStyle = 'rgba(120,160,110,.28)';
      for (let i = 0; i < 9; i++) {
        x.beginPath();
        x.moveTo(w / 2, h);
        x.quadraticCurveTo(w / 2 + (i - 4) * 9, h * 0.5, w / 2 + (i - 4) * 14, h * 0.08);
        x.stroke();
      }
    });

    const petTexPink = mk(128, 128, (x, w, h) => {
      const g = x.createLinearGradient(0, h, 0, 0);
      g.addColorStop(0, '#c8427a');
      g.addColorStop(0.4, '#ff77b0');
      g.addColorStop(1, '#ffd0e4');
      x.fillStyle = g;
      x.fillRect(0, 0, w, h);
      x.strokeStyle = 'rgba(165,45,95,.32)';
      for (let i = 0; i < 9; i++) {
        x.beginPath();
        x.moveTo(w / 2, h);
        x.quadraticCurveTo(w / 2 + (i - 4) * 9, h * 0.5, w / 2 + (i - 4) * 14, h * 0.08);
        x.stroke();
      }
    });

    const soilTex = mk(
      256,
      256,
      (x, w, h) => {
        const g = x.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, '#3a2616');
        g.addColorStop(1, '#6a4a2e');
        x.fillStyle = g;
        x.fillRect(0, 0, w, h);
        for (let i = 0; i < 2400; i++) {
          x.fillStyle = `rgba(${Math.random() < 0.5 ? '20,10,5' : '200,170,130'},${Math.random() * 0.25})`;
          const s = Math.random() * 3 + 0.5;
          x.fillRect(Math.random() * w, Math.random() * h, s, s);
        }
      },
      [3, 1]
    );

    const glowTex = mk(128, 128, (x) => {
      const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, 'rgba(95,214,230,.6)');
      g.addColorStop(1, 'rgba(95,214,230,0)');
      x.fillStyle = g;
      x.fillRect(0, 0, 128, 128);
    });

    // Glass dish
    const gm = new T.MeshStandardMaterial({
      color: 0xcff5ee,
      transparent: true,
      opacity: 0.14,
      roughness: 0.05,
      side: T.DoubleSide,
      depthWrite: false,
    });
    const wallG = new T.Mesh(new T.CylinderGeometry(1.72, 1.72, 2.05, 64, 1, true), gm);
    wallG.position.y = -0.28;
    TILT.add(wallG);

    const gel = new T.Mesh(
      new T.CylinderGeometry(1.64, 1.64, 1.38, 48),
      new T.MeshStandardMaterial({ color: 0x5fe0d0, transparent: true, opacity: 0.1, depthWrite: false })
    );
    gel.position.y = -0.56;
    TILT.add(gel);

    const base = new T.Mesh(
      new T.CylinderGeometry(1.78, 1.78, 0.1, 64),
      new T.MeshStandardMaterial({ color: 0xcff5ee, transparent: true, opacity: 0.3, roughness: 0.05 })
    );
    base.position.y = -1.32;
    TILT.add(base);

    const rimM = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5 });
    [0.75, -1.3].forEach((y) => {
      const r = new T.Mesh(new T.TorusGeometry(1.72, 0.028, 8, 80), rimM);
      r.rotation.x = Math.PI / 2;
      r.position.y = y;
      TILT.add(r);
    });

    // Floor rings & glow
    const fl = new T.Group();
    fl.position.y = -1.42;
    W.add(fl);
    [2.4, 3.4, 4.5].forEach((r) => {
      const m = new T.Mesh(
        new T.RingGeometry(r, r + 0.025, 96),
        new T.MeshBasicMaterial({ color: 0x8de3b5, transparent: true, opacity: 0.09, side: T.DoubleSide })
      );
      m.rotation.x = -Math.PI / 2;
      fl.add(m);
    });

    const lv = [];
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * 6.283;
      lv.push(Math.cos(a) * 2, 0, Math.sin(a) * 2, Math.cos(a) * 4.5, 0, Math.sin(a) * 4.5);
    }
    const lgm = new T.BufferGeometry();
    lgm.setAttribute('position', new T.Float32BufferAttribute(lv, 3));
    fl.add(
      new T.LineSegments(lgm, new T.LineBasicMaterial({ color: 0x8de3b5, transparent: true, opacity: 0.1 }))
    );

    const gd = new T.Mesh(
      new T.CircleGeometry(3, 48),
      new T.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending })
    );
    gd.rotation.x = -Math.PI / 2;
    gd.position.y = -1.4;
    W.add(gd);

    const haloT = mk(128, 128, (x) => {
      const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, 'rgba(150,240,200,.55)');
      g.addColorStop(0.5, 'rgba(60,170,150,.18)');
      g.addColorStop(1, 'rgba(60,170,150,0)');
      x.fillStyle = g;
      x.fillRect(0, 0, 128, 128);
    });
    const halo = new T.Mesh(
      new T.PlaneGeometry(11, 11),
      new T.MeshBasicMaterial({ map: haloT, transparent: true, depthWrite: false, blending: T.AdditiveBlending })
    );
    halo.position.set(0, 2.2, -3);
    W.add(halo);

    const rim = new T.PointLight(0xffb3d6, 1.8, 14);
    rim.position.set(-3, 5, -4);
    W.add(rim);

    // Slight warm golden sunray accent from the upper-right onto the plant
    const sunAccent = new T.PointLight(0xffe3a0, 1.35, 18);
    sunAccent.position.set(4.5, 6.2, 2.8);
    W.add(sunAccent);

    const sunRayGroup = new T.Group();
    W.add(sunRayGroup);
    const sunRayMats = [];
    [
      [3.3, 3.6, -0.4, 2.2, 9.6, -0.48, 0.0, 0.13, 0.15],
      [4.1, 4.1, 0.5, 1.5, 9.8, -0.44, 1.7, 0.1, -0.2],
      [2.6, 3.4, 0.8, 1.1, 8.8, -0.52, 3.1, 0.09, 0.3],
      [4.8, 4.3, -0.8, 2.6, 10.2, -0.42, 4.5, 0.08, -0.1],
    ].forEach(([rx, ry, rz, rw, rh, rotZ, phase, strength, rotY]) => {
      const rmRay = new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        side: T.DoubleSide,
        uniforms: {
          uTime: { value: 0 },
          uPhase: { value: phase },
          uStrength: { value: strength },
        },
        vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: `uniform float uTime;uniform float uPhase;uniform float uStrength;varying vec2 vUv;
void main(){
  float across=pow(sin(clamp(vUv.x,0.,1.)*3.14159265),2.4);
  float along=smoothstep(0.,0.52,vUv.y)*smoothstep(1.,0.72,vUv.y);
  float streak=.76+.24*sin(vUv.x*11.+uTime*.55+uPhase);
  float alpha=across*along*streak*uStrength;
  vec3 col=mix(vec3(.76,.97,.86),vec3(1.,.92,.68),smoothstep(.2,.9,vUv.y));
  gl_FragColor=vec4(col,alpha);
}`,
      });
      const rayMesh = new T.Mesh(new T.PlaneGeometry(rw, rh), rmRay);
      rayMesh.position.set(rx, ry, rz);
      rayMesh.rotation.z = rotZ;
      rayMesh.rotation.y = rotY;
      rayMesh.renderOrder = 3;
      rmRay.userData = { baseStrength: strength };
      sunRayGroup.add(rayMesh);
      sunRayMats.push(rmRay);
    });

    // Natural bottom grass meadow swaying in scroll-driven wind
    const GRASS_N = 900;
    const SEGS = 4;
    const gPos = [];
    const gUv = [];
    const gPhase = [];
    const gHeight = [];
    const gCol = [];
    const gIdx = [];
    const cRoot = new T.Color('#0c3318');
    const cMid = new T.Color('#277e3d');
    const cTip = new T.Color('#66c656');
    const cSunTip = new T.Color('#97e06b');
    const tmpG = new T.Color();
    let vOff = 0;

    for (let b = 0; b < GRASS_N; b++) {
      const gx = (Math.random() - 0.5) * 26.0;
      const gz = 1.65 + Math.random() * 1.45;
      const gy = -2.26 + (gz - 1.65) * 0.88;
      const h = 0.65 + Math.random() * 0.72;
      const wBase = 0.032 + Math.random() * 0.026;
      const yaw = (Math.random() - 0.5) * 0.9;
      const lean = (Math.random() - 0.35) * 0.24;
      const ph = Math.random() * 6.283;
      const rightKiss = Math.max(0, Math.min(1, (gx + 2) / 10));
      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);

      for (let s = 0; s <= SEGS; s++) {
        const t = s / SEGS;
        const w = wBase * (1 - t * 0.92);
        const y = gy + t * h;
        const cx = gx + lean * t * t;
        const cz = gz + lean * 0.35 * t * t;
        const px = cosY * w;
        const pz = sinY * w;

        if (t < 0.45) tmpG.copy(cRoot).lerp(cMid, t / 0.45);
        else tmpG.copy(cMid).lerp(cTip, (t - 0.45) / 0.55);
        if (t > 0.5 && rightKiss > 0) {
          tmpG.lerp(cSunTip, rightKiss * 0.38 * ((t - 0.5) / 0.5));
        }

        gPos.push(cx - px, y, cz - pz, cx + px, y, cz + pz);
        gUv.push(0, t, 1, t);
        gPhase.push(ph, ph);
        gHeight.push(h, h);
        gCol.push(tmpG.r, tmpG.g, tmpG.b, tmpG.r, tmpG.g, tmpG.b);
      }
      for (let s = 0; s < SEGS; s++) {
        const a = vOff + s * 2;
        gIdx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
      }
      vOff += (SEGS + 1) * 2;
    }

    const grassGeo = new T.BufferGeometry();
    grassGeo.setAttribute('position', new T.Float32BufferAttribute(gPos, 3));
    grassGeo.setAttribute('uv', new T.Float32BufferAttribute(gUv, 2));
    grassGeo.setAttribute('aPhase', new T.Float32BufferAttribute(gPhase, 1));
    grassGeo.setAttribute('aHeight', new T.Float32BufferAttribute(gHeight, 1));
    grassGeo.setAttribute('aColor', new T.Float32BufferAttribute(gCol, 3));
    grassGeo.setIndex(gIdx);

    const grassMat = new T.ShaderMaterial({
      transparent: true,
      side: T.DoubleSide,
      depthWrite: true,
      uniforms: {
        uTime: { value: 0 },
        uScroll: { value: 0 },
        uWind: { value: 0 },
      },
      vertexShader: `uniform float uTime;uniform float uScroll;uniform float uWind;
attribute float aPhase;attribute float aHeight;attribute vec3 aColor;
varying vec3 vColor;varying float vTip;
void main(){
  vColor=aColor;vTip=uv.y;vec3 pos=position;float h=uv.y;
  float gustWave=sin(uScroll*24.-pos.x*.55+aPhase*.4);
  float breeze=sin(uTime*1.85+aPhase+pos.x*.35)*.085;
  float scrollWind=(.12+uWind*.48)*(.45+.55*gustWave)+uWind*.28;
  float bend=(breeze+scrollWind*(.65+.35*sin(uTime*3.1+aPhase)))*h*h*aHeight;
  pos.x+=bend;
  pos.z+=cos(uTime*1.45+aPhase)*(.04+uWind*.12)*h*h;
  pos.y-=abs(bend)*.2*h;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.);
}`,
      fragmentShader: `varying vec3 vColor;varying float vTip;
void main(){
  float alpha=smoothstep(0.,.14,vTip)*(.92-.12*vTip);
  gl_FragColor=vec4(vColor,alpha);
}`,
    });
    const grassMesh = new T.Mesh(grassGeo, grassMat);
    grassMesh.frustumCulled = false;
    grassMesh.renderOrder = 2;
    scene.add(grassMesh);

    // Soil & Clods
    const soilM = new T.MeshStandardMaterial({ map: soilTex, roughness: 1 });
    const topM = new T.MeshStandardMaterial({ map: soilTex, color: 0xb09a88, roughness: 1 });
    const soil = new T.Mesh(new T.CylinderGeometry(1.64, 1.64, 0.62, 48), soilM);
    soil.position.y = 0.44;
    soil.receiveShadow = true;
    P.add(soil);

    const sg0 = new T.RingGeometry(0.02, 1.64, 48, 8);
    const sp0 = sg0.attributes.position;
    for (let i = 0; i < sp0.count; i++) {
      const x = sp0.getX(i);
      const y = sp0.getY(i);
      sp0.setZ(
        i,
        (Math.sin(x * 5) * Math.cos(y * 4) + Math.sin(x * 13 + y * 9) * 0.5) * 0.03 +
          (1 - Math.hypot(x, y) / 1.64) * 0.1
      );
    }
    sg0.computeVertexNormals();
    const top = new T.Mesh(sg0, topM);
    top.rotation.x = -Math.PI / 2;
    top.position.y = 0.76;
    top.receiveShadow = true;
    P.add(top);

    const clm = new T.MeshStandardMaterial({ color: 0x3b2818, roughness: 1 });
    for (let i = 0; i < 22; i++) {
      const a = Math.random() * 6.283;
      const r = 0.3 + Math.random() * 1.2;
      const c = new T.Mesh(new T.DodecahedronGeometry(0.05 + Math.random() * 0.06, 0), clm);
      c.scale.y = 0.6;
      c.position.set(Math.cos(a) * r, 0.8, Math.sin(a) * r);
      c.rotation.set(Math.random() * 3, Math.random() * 3, 0);
      c.castShadow = c.receiveShadow = true;
      P.add(c);
    }

    // Roots
    const RC = [];
    const rm = new T.MeshStandardMaterial({ color: 0xe8dcc0, roughness: 0.7 });
    const rootC = new T.Color(0xe8dcc0);
    const rootW = new T.Color(0xb9f2ee);
    for (let i = 0; i < 30; i++) {
      const a = Math.random() * 6.283;
      const r = 0.3 + Math.random() * 1;
      const d = -0.5 - Math.random() * 0.5;
      const pts = [];
      for (let k = 0; k <= 4; k++) {
        const f = k / 4;
        const rr = r * Math.pow(f, 1.3) + Math.sin(f * 7 + i) * 0.04 * f;
        pts.push(V(Math.cos(a) * rr, 0.13 + (d - 0.13) * Math.pow(f, 0.8), Math.sin(a) * rr));
      }
      const cu = new T.CatmullRomCurve3(pts);
      RC.push(cu);
      P.add(new T.Mesh(new T.TubeGeometry(cu, 18, 0.016 + Math.random() * 0.018, 5), rm));
      for (let h = 0; h < 3; h++) {
        const q = cu.getPoint(0.3 + Math.random() * 0.65);
        const b = a + (Math.random() - 0.5) * 1.4;
        const l = 0.15 + Math.random() * 0.25;
        P.add(
          new T.Mesh(
            new T.TubeGeometry(
              new T.CatmullRomCurve3([
                q,
                q.clone().add(V(Math.cos(b) * l * 0.5, -0.07, Math.sin(b) * l * 0.5)),
                q.clone().add(V(Math.cos(b) * l, -0.15 - Math.random() * 0.1, Math.sin(b) * l)),
              ]),
              8,
              0.006,
              4
            ),
            rm
          )
        );
      }
    }

    // Stem
    const stalkM = new T.MeshStandardMaterial({ color: 0x4f9a45, roughness: 0.6 });
    const stemM = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.55 });
    const SEG = 48;
    const RAD = 16;
    const spP = [];
    const spC = [];
    const spI = [];
    for (let k = 0; k <= SEG; k++) {
      const f = k / SEG;
      const cx = 0.06 * Math.sin(f * 2.6);
      const cz = 0.04 * Math.sin(f * 3.3 + 1);
      let nd = 0;
      for (let n = 0; n < 10; n++) nd += Math.exp(-Math.pow((f - (0.1 + n * 0.075)) / 0.018, 2));
      const r = (0.085 * (1 - f) + 0.032 * f) * (1 + 0.22 * Math.min(nd, 1) * (1 - f * 0.6));
      const cc = new T.Color(0x6b6a35)
        .lerp(new T.Color(0x5fb84c), Math.pow(f, 0.7))
        .lerp(new T.Color(0xa56a52), Math.min(nd, 1) * 0.35);
      for (let j = 0; j < RAD; j++) {
        const an = (j / RAD) * 6.2832;
        const rr = r * (1 + 0.07 * Math.cos(an * 5));
        spP.push(cx + Math.cos(an) * rr, f, cz + Math.sin(an) * rr);
        spC.push(cc.r, cc.g, cc.b);
      }
    }
    for (let k = 0; k < SEG; k++) {
      for (let j = 0; j < RAD; j++) {
        const a = k * RAD + j;
        const b = k * RAD + ((j + 1) % RAD);
        spI.push(a, a + RAD, b, b, a + RAD, b + RAD);
      }
    }
    const sgm = new T.BufferGeometry();
    sgm.setAttribute('position', new T.Float32BufferAttribute(spP, 3));
    sgm.setAttribute('color', new T.Float32BufferAttribute(spC, 3));
    sgm.setIndex(spI);
    sgm.computeVertexNormals();
    const stem = new T.Mesh(sgm, stemM);
    stem.position.y = BY;
    stem.castShadow = true;
    P.add(stem);

    // Leaves
    const LL = 1.35;
    const lg = new T.PlaneGeometry(1, LL, 8, 24).translate(0, LL / 2, 0);
    const lp = lg.attributes.position;
    for (let i = 0; i < lp.count; i++) {
      const t = lp.getY(i) / LL;
      const sx = lp.getX(i);
      const w = 0.78 * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.7)), 0.85) * (1 - 0.1 * t);
      const x = sx * w;
      lp.setX(i, x);
      lp.setZ(i, -Math.abs(x) * 0.45 + t * t * 0.45 + Math.sin(t * 14 + (sx > 0 ? 0 : 2)) * 0.02 * Math.abs(sx));
    }
    lg.computeVertexNormals();
    const lm = new T.MeshStandardMaterial({
      map: leafTex,
      bumpMap: leafTex,
      bumpScale: 0.5,
      roughness: 0.35,
      side: T.DoubleSide,
      emissive: 0x0a2a10,
      emissiveIntensity: 0.2,
    });
    const leaves = [];
    for (let i = 0; i < 10; i++) {
      const p = new T.Object3D();
      const l = new T.Mesh(lg, lm);
      l.castShadow = true;
      l.position.z = 0.03;
      l.rotation.x = 1 - i * 0.04;
      p.add(l);
      p.rotation.y = i * 2.4;
      p.userData = { f: 0.1 + i * 0.075, i, s: 0.9 + Math.random() * 0.2 };
      P.add(p);
      leaves.push(p);
    }

    // Flowers
    const fpg = new T.PlaneGeometry(1, 0.8, 6, 14).translate(0, 0.4, 0);
    const fpa = fpg.attributes.position;
    for (let i = 0; i < fpa.count; i++) {
      const t = fpa.getY(i) / 0.8;
      const sx = fpa.getX(i);
      fpa.setX(i, sx * 0.62 * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.65)), 0.7));
      fpa.setZ(i, t * t * 0.12 - sx * sx * 0.3 * t + Math.sin(t * 10) * 0.015 * Math.abs(sx));
    }
    fpg.computeVertexNormals();
    const fpm = new T.MeshStandardMaterial({
      map: petTex,
      side: T.DoubleSide,
      roughness: 0.55,
      emissive: 0x2a3a30,
      emissiveIntensity: 0.15,
    });
    const sepm = new T.MeshStandardMaterial({ color: 0x3f8a3a, roughness: 0.7 });

    function mkFlower(L, fm, nn, sepS) {
      fm = fm || fpm;
      nn = nn || 5;
      sepS = sepS || 1;
      const F = new T.Group();
      const H = new T.Group();
      const pv = [];
      if (L > 0.05) F.add(new T.Mesh(new T.CylinderGeometry(0.018, 0.026, L, 8).translate(0, L / 2, 0), stalkM));
      H.position.y = L;
      F.add(H);
      [
        [nn, 0, 1, 1.25, 0.16],
        [nn, 0.63, 0.82, 0.95, 0.1],
      ].forEach(([n, ph, sc, to, tc]) => {
        for (let i = 0; i < n; i++) {
          const q = new T.Object3D();
          const pt = new T.Mesh(fpg, fm);
          pt.scale.setScalar(sc);
          q.add(pt);
          q.rotation.y = (i / n) * 6.283 + ph;
          q.position.y = sc < 1 ? 0.03 : 0;
          H.add(q);
          pv.push([pt, to, tc, (Math.random() - 0.5) * 0.1, (sc < 1 ? 0.12 : 0) + (i / n) * 0.18]);
        }
      });
      const sep = [];
      for (let i = 0; i < 6; i++) {
        const q = new T.Object3D();
        const c = new T.Mesh(new T.ConeGeometry(0.07, 0.34 * sepS, 6).translate(0, 0.17 * sepS, 0), sepm);
        c.scale.set(2, 1, 1.4);
        c.rotation.x = 0.15;
        sep.push(c);
        q.add(c);
        q.rotation.y = i * 1.0472;
        q.position.y = -0.01;
        H.add(q);
      }
      const sv = [];
      const ap = [];
      for (let i = 0; i < 22; i++) {
        const a = Math.random() * 6.283;
        const r = 0.05 + Math.random() * 0.25;
        const h = 0.16 + Math.random() * 0.16;
        sv.push(0, 0.03, 0, Math.cos(a) * r, 0.03 + h, Math.sin(a) * r);
        ap.push(Math.cos(a) * r, 0.03 + h, Math.sin(a) * r);
      }
      const SG = new T.Group();
      const g1 = new T.BufferGeometry();
      const g2 = new T.BufferGeometry();
      g1.setAttribute('position', new T.Float32BufferAttribute(sv, 3));
      g2.setAttribute('position', new T.Float32BufferAttribute(ap, 3));
      SG.add(
        new T.LineSegments(g1, new T.LineBasicMaterial({ color: 0xeaf5d0 })),
        new T.Points(g2, new T.PointsMaterial({ color: 0xffd54a, size: 0.06 })),
        new T.Mesh(new T.CylinderGeometry(0.008, 0.014, 0.3, 6).translate(0, 0.15, 0), stalkM)
      );
      H.add(SG);
      F.userData.upd = (o) => {
        pv.forEach(([m, to, tc, j, d]) => {
          const e = sm(o * 1.4 - d, 0, 1);
          m.rotation.x = tc + (to - tc) * e + j * e;
        });
        sep.forEach((c) => {
          c.rotation.x = 0.12 + 1.15 * sm(o * 1.2, 0, 1);
        });
        SG.scale.setScalar(0.15 + 0.85 * o);
      };
      F.traverse((o) => {
        if (o.isMesh) o.castShadow = true;
      });
      return F;
    }

    const fpmTop = fpm.clone();
    fpmTop.map = petTexPink;
    fpmTop.color.set(0xff8ec0);
    fpmTop.emissive.set(0x8a1c4a);
    fpmTop.emissiveIntensity = 0.36;
    const bl = new T.PointLight(0xff8cb8, 0, 7);
    P.add(bl);

    const flowers = [
      [0, 0, 1.22, 0],
      [0.72, 1.2, 1.25, 0.95],
      [0.5, 3.4, 1.05, 0.6],
      [0.6, 5.3, 1, 1],
      [0.34, 2.2, 0.95, 0.8],
    ].map(([f, a, sz, tl], i) => {
      const o = new T.Object3D();
      const F = i ? mkFlower(0.4) : mkFlower(0.05, fpmTop, 8, 2);
      F.rotation.z = -tl;
      o.add(F);
      o.rotation.y = -a;
      o.userData = { f, a, sz, i, F, tl };
      P.add(o);
      return o;
    });

    // Water Drops & Trails
    const N = 150;
    const K = 5;
    const pos = new Float32Array(N * 3);
    const al = new Float32Array(N);
    const ag = new Float32Array(N);
    const zs = new Float32Array(N).fill(1);
    const vel = new Float32Array(N * 3);
    const stt = new Uint8Array(N);
    const lif = new Float32Array(N);
    const loc = new Float32Array(N * 3);
    const tpo = new Float32Array(N * K * 3);
    const tal = new Float32Array(N * K);

    const pg = new T.BufferGeometry();
    pg.setAttribute('position', new T.BufferAttribute(pos, 3));
    pg.setAttribute('a', new T.BufferAttribute(al, 1));
    pg.setAttribute('r', new T.BufferAttribute(ag, 1));
    pg.setAttribute('z', new T.BufferAttribute(zs, 1));

    const pm = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: false,
      uniforms: { s: { value: 1 }, k: { value: 0 } },
      vertexShader:
        'attribute float a;attribute float r;attribute float z;varying float v;varying float q;uniform float s;void main(){v=a;q=r;vec4 m=modelViewMatrix*vec4(position,1.);gl_PointSize=z*.3*s/-m.z*(.45+.55*min(a*2.,1.));gl_Position=projectionMatrix*m;}',
      fragmentShader: `uniform float k;varying float v;varying float q;
void main(){vec2 p=vec2(gl_PointCoord.x-.5,.5-gl_PointCoord.y)*2.;float c=cos(q),s=sin(q);vec2 u=vec2(p.x*c+p.y*s,-p.x*s+p.y*c);
float w=u.x<.15?.4*clamp((u.x+.95)/1.1,0.,1.):sqrt(max(.16-(u.x-.15)*(u.x-.15),0.));
float e=smoothstep(0.,.07,w-abs(u.y));if(e<=0.)discard;
vec2 h=(u-vec2(.15,0.))/.45;float hh=dot(h,h);float z=sqrt(max(1.-hh,0.));vec2 hs=vec2(h.x*c-h.y*s,h.x*s+h.y*c);vec3 n=normalize(vec3(hs,z+.15));
vec3 L=normalize(vec3(-.5,.7,.6));float sp=pow(max(dot(reflect(-L,n),vec3(0.,0.,1.)),0.),40.);
float rim=pow(1.-n.z,1.6);float ca=smoothstep(.6,0.,length(hs-vec2(.3,-.4)))*step(hh,1.);
vec3 col=mix(vec3(.55,.86,.98),vec3(.08,.48,.68),rim*1.2)+vec3(sp)+vec3(.7,.95,1.)*ca;
gl_FragColor=vec4(col,clamp((.3+rim*.55+sp+ca*.6)*e*v*k,0.,1.));}`,
    });
    const pts = new T.Points(pg, pm);
    pts.frustumCulled = false;
    pts.renderOrder = 5;
    scene.add(pts);

    const tg2 = new T.BufferGeometry();
    tg2.setAttribute('position', new T.BufferAttribute(tpo, 3));
    tg2.setAttribute('a', new T.BufferAttribute(tal, 1));
    const tm2 = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: T.AdditiveBlending,
      uniforms: { s: { value: 1 }, k: { value: 0 } },
      vertexShader:
        'attribute float a;varying float v;uniform float s;void main(){v=a;vec4 m=modelViewMatrix*vec4(position,1.);gl_PointSize=.1*s/-m.z;gl_Position=projectionMatrix*m;}',
      fragmentShader:
        'uniform float k;varying float v;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(.55,.9,1.,smoothstep(.5,0.,d)*v*k);}',
    });
    const trail = new T.Points(tg2, tm2);
    trail.frustumCulled = false;
    trail.renderOrder = 4;
    scene.add(trail);

    let halfW = 7;
    let halfH = 4.3;
    let tx = 0;
    let kick = 0;
    let sAcc = 0;
    let cur = 0;
    const GR = -10;
    const TV = new T.Vector3();
    const yAt = (r) => 0.78 + Math.max(0, 1 - r / 1.64) * 0.1;

    const sM = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: T.AdditiveBlending,
      uniforms: { s: { value: 1 }, k: { value: 1 } },
      vertexShader:
        'attribute float a;varying float v;uniform float s;void main(){v=a;vec4 m=modelViewMatrix*vec4(position,1.);gl_PointSize=.22*s/-m.z*(.6+.4*a);gl_Position=projectionMatrix*m;}',
      fragmentShader:
        'uniform float k;varying float v;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(.5,.95,1.,smoothstep(.5,0.,d)*v*k);}',
    });

    const SN = 56;
    const sps = new Float32Array(SN * 3);
    const sal = new Float32Array(SN);
    const sPr = new Float32Array(SN).fill(-1);
    const sSp = new Float32Array(SN);
    const sC = new Uint8Array(SN);
    const sS = new Float32Array(SN * 3);

    const sg = new T.BufferGeometry();
    sg.setAttribute('position', new T.BufferAttribute(sps, 3));
    sg.setAttribute('a', new T.BufferAttribute(sal, 1));
    const sPts = new T.Points(sg, sM);
    sPts.frustumCulled = false;
    sPts.renderOrder = 6;
    P.add(sPts);

    const tipA = new Float32Array(RC.length);
    const tipP = new Float32Array(RC.length * 3);
    RC.forEach((c, i) => {
      const e = c.getPoint(1);
      tipP.set([e.x, e.y, e.z], i * 3);
    });
    const tg3 = new T.BufferGeometry();
    tg3.setAttribute('position', new T.BufferAttribute(tipP, 3));
    tg3.setAttribute('a', new T.BufferAttribute(tipA, 1));
    const tipPts = new T.Points(tg3, sM);
    tipPts.frustumCulled = false;
    tipPts.renderOrder = 6;
    P.add(tipPts);

    const rips = [];
    for (let i = 0; i < 10; i++) {
      const m = new T.Mesh(
        new T.RingGeometry(0.9, 1, 40),
        new T.MeshBasicMaterial({ color: 0xbff4ff, transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false })
      );
      m.rotation.x = -Math.PI / 2;
      m.visible = false;
      m.userData = { t: 1 };
      P.add(m);
      rips.push(m);
    }

    const free = () => {
      for (let n = 0; n < N; n++) {
        const i = (cur + n) % N;
        if (!stt[i]) {
          cur = i + 1;
          return i;
        }
      }
      return -1;
    };

    function spawn(i) {
      const e = Math.random() < 0.72;
      const x0 = e ? (Math.random() * 2 - 1) * halfW * 1.02 : (Math.random() < 0.5 ? -1 : 1) * halfW * 1.06;
      const y0 = e ? halfH * 1.08 : halfH * (0.05 + Math.random() * 0.95);
      const r = Math.sqrt(Math.random()) * 1.35;
      const an = Math.random() * 6.283;
      const lx = Math.cos(an) * r;
      const lz = Math.sin(an) * r;
      const T0 = 0.6 + Math.random() * 0.3;
      loc[i * 3] = lx;
      loc[i * 3 + 1] = yAt(r);
      loc[i * 3 + 2] = lz;
      TV.set(lx, yAt(r) + 0.03, lz);
      P.localToWorld(TV);
      const z0 = TV.z + (Math.random() - 0.5) * 2;
      pos[i * 3] = x0;
      pos[i * 3 + 1] = y0;
      pos[i * 3 + 2] = z0;
      vel[i * 3] = (TV.x - x0) / T0;
      vel[i * 3 + 1] = (TV.y - y0 - 0.5 * GR * T0 * T0) / T0;
      vel[i * 3 + 2] = (TV.z - z0) / T0;
      lif[i] = T0;
      zs[i] = 0.8 + Math.random() * 0.45;
      stt[i] = 1;
    }

    function hit(i) {
      const lx = loc[i * 3];
      const ly = loc[i * 3 + 1];
      const lz = loc[i * 3 + 2];
      TV.set(lx, ly + 0.03, lz);
      P.localToWorld(TV);
      const rp = rips.find((m) => m.userData.t >= 1);
      if (rp) {
        rp.position.set(lx, ly + 0.025, lz);
        rp.userData.t = 0;
        rp.visible = true;
      }
      for (let n = 0; n < 5; n++) {
        const j = free();
        if (j < 0) break;
        pos[j * 3] = TV.x;
        pos[j * 3 + 1] = TV.y;
        pos[j * 3 + 2] = TV.z;
        vel[j * 3] = (Math.random() - 0.5) * 1.8;
        vel[j * 3 + 1] = 1.5 + Math.random() * 1.8;
        vel[j * 3 + 2] = (Math.random() - 0.5) * 1.2;
        lif[j] = 0.4 + Math.random() * 0.25;
        zs[j] = 0.3 + Math.random() * 0.2;
        stt[j] = 2;
      }
      const k = sPr.findIndex((v) => v < 0);
      if (k >= 0) {
        sPr[k] = 0;
        sSp[k] = 0.55 + Math.random() * 0.3;
        sC[k] = (Math.random() * RC.length) | 0;
        sS.set([lx, ly, lz], k * 3);
      }
    }

    function size() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      renderer.setSize(w, h, false);
      cam.aspect = w / h;
      cam.updateProjectionMatrix();
      halfH = Math.tan((20 * Math.PI) / 180) * D;
      halfW = halfH * cam.aspect;
      tx = w > 900 ? halfW * 0.5 : 0;
      W.position.x = tx;
      W.scale.setScalar(w > 900 ? 1.1 : 0.7);
      W.position.y = w <= 900 ? 1.2 : 0;
      pm.uniforms.s.value = tm2.uniforms.s.value = sM.uniforms.s.value =
        renderer.domElement.height / (2 * Math.tan((20 * Math.PI) / 180));
    }

    window.addEventListener('resize', size);
    size();

    let p = 0;
    let g = 0;
    let bn = 0;
    let wet = 0.15;
    let drive = 0;
    let driveT = 0;
    let act = 0;
    let lastY = window.scrollY;
    let last = performance.now();
    let rafId = 0;

    function rain(dt) {
      sAcc += dt * (act * 40 + boostStateRef.current.boost * 50);
      while (sAcc >= 1) {
        sAcc--;
        const i = free();
        if (i >= 0) spawn(i);
      }
      kick *= Math.exp(-dt * 1.4);
      for (let i = 0; i < N; i++) {
        const s = stt[i];
        if (!s) {
          al[i] = 0;
          for (let j = 0; j < K; j++) tal[i * K + j] = 0;
          continue;
        }
        vel[i * 3 + 1] += GR * dt;
        for (let c = 0; c < 3; c++) pos[i * 3 + c] += vel[i * 3 + c] * dt;
        lif[i] -= dt;
        ag[i] = Math.atan2(vel[i * 3 + 1], vel[i * 3]);
        if (s === 1) {
          al[i] = 1;
          if (lif[i] <= 0) {
            hit(i);
            stt[i] = 0;
            al[i] = 0;
          }
        } else {
          al[i] = cl(lif[i] * 3.5, 0, 1) * 0.9;
          if (lif[i] <= 0) {
            stt[i] = 0;
            al[i] = 0;
          }
        }
        for (let j = 1; j <= K; j++) {
          const n = i * K + j - 1;
          for (let c = 0; c < 3; c++) tpo[n * 3 + c] = pos[i * 3 + c] - vel[i * 3 + c] * 0.014 * j;
          tal[n] = stt[i] === 1 ? (1 - j / (K + 1)) * 0.7 : 0;
        }
      }

      for (let k = 0; k < SN; k++) {
        let q = sPr[k];
        if (q < 0) {
          sal[k] = 0;
          continue;
        }
        q += dt * sSp[k];
        if (q >= 1) {
          sPr[k] = -1;
          sal[k] = 0;
          tipA[sC[k]] = 1;
          kick = Math.min(kick + 0.07, 0.7);
          continue;
        }
        sPr[k] = q;
        const c = RC[sC[k]];
        let x;
        let y;
        let z;
        if (q < 0.4) {
          const u = q / 0.4;
          const e = u * u;
          const m = c.getPoint(0.3);
          x = sS[k * 3] + (m.x - sS[k * 3]) * e;
          y = sS[k * 3 + 1] + (m.y - sS[k * 3 + 1]) * e;
          z = sS[k * 3 + 2] + (m.z - sS[k * 3 + 2]) * e;
        } else {
          const u = (q - 0.4) / 0.6;
          const m = c.getPoint(0.3 + 0.7 * (1 - (1 - u) * (1 - u)));
          x = m.x;
          y = m.y;
          z = m.z;
        }
        sps[k * 3] = x;
        sps[k * 3 + 1] = y;
        sps[k * 3 + 2] = z;
        sal[k] = Math.min(q * 10, 1) * (1 - sm(q, 0.85, 1));
      }
      for (let i = 0; i < tipA.length; i++) tipA[i] *= Math.exp(-dt * 2.2);
      rips.forEach((m) => {
        const d = m.userData;
        if (d.t >= 1) {
          m.visible = false;
          return;
        }
        d.t += dt * 1.6;
        m.scale.setScalar(0.12 + d.t * 0.55);
        m.material.opacity = Math.max(0, 1 - d.t) * 0.55;
      });
      pg.attributes.position.needsUpdate = true;
      pg.attributes.a.needsUpdate = true;
      pg.attributes.r.needsUpdate = true;
      pg.attributes.z.needsUpdate = true;
      tg2.attributes.position.needsUpdate = true;
      tg2.attributes.a.needsUpdate = true;
      sg.attributes.position.needsUpdate = true;
      sg.attributes.a.needsUpdate = true;
      tg3.attributes.a.needsUpdate = true;
    }

    function frame(now) {
      const frameNow = Number.isFinite(now) ? now : performance.now();
      const dt = Math.max(0, Math.min((frameNow - last) / 1000, 0.05));
      last = frameNow;
      const mx = document.documentElement.scrollHeight - window.innerHeight;
      const tp = mx > 0 ? window.scrollY / mx : 0;
      p += (tp - p) * Math.min(dt * 9, 1);

      const dy = window.scrollY - lastY;
      lastY = window.scrollY;
      if (dy > 0) driveT += dy / window.innerHeight;
      drive += (driveT - drive) * Math.min(dt * 11, 1);

      const mv = driveT - drive > 0.006;
      act += ((mv ? 1 : 0) - act) * Math.min(dt * (mv ? 10 : 7), 1);
      pm.uniforms.k.value = tm2.uniforms.k.value = 1;

      bn += (boostStateRef.current.bonus - bn) * Math.min(dt * 1.5, 1);
      g = cl(0.12 + 0.88 * sm(p, 0, 0.8) + bn, 0, 1);
      const Hs = 2 + 1.15 * g;
      const sx = 0.85 + g * 0.4;
      stem.scale.set(sx, Hs, sx);

      const off = (f) => [0.06 * Math.sin(f * 2.6) * sx, 0.04 * Math.sin(f * 3.3 + 1) * sx];
      leaves.forEach((l) => {
        const f = l.userData.f;
        const i = l.userData.i;
        const u = i < 4 ? 1 : sm(g, 0.1 + (i - 4) * 0.08, 0.22 + (i - 4) * 0.08);
        const o = off(f);
        l.position.set(o[0], BY + f * Hs, o[1]);
        l.scale.setScalar(u * (0.5 + 0.22 * g) * (1.2 - f * 0.4) * l.userData.s + 0.001);
        l.children[0].rotation.x =
          (1.25 - i * 0.07) * (0.35 + 0.65 * u) + Math.sin(now / 650 + i * 1.7) * 0.035;
      });

      flowers.forEach((o) => {
        const u = o.userData;
        const topF = u.i === 0;
        const op = topF
          ? sm(p, 0.8, 0.99)
          : [0, sm(g, 0.5, 0.75), sm(g, 0.55, 0.8), sm(g, 0.6, 0.85), sm(g, 0.45, 0.7)][u.i];
        const f = u.f || 1;
        const q = off(f);
        u.F.userData.upd(op);
        u.F.rotation.z = -u.tl + Math.sin(now / 800 + u.i * 2) * (topF ? 0.02 : 0.05);
        o.scale.setScalar((0.5 + 0.5 * op) * u.sz * sm(g, topF ? 0.4 : 0.35, topF ? 0.65 : 0.55) + 0.001);
        o.position.set(q[0] + (u.f ? Math.cos(u.a) * 0.04 : 0), BY + f * Hs, q[1] + (u.f ? Math.sin(u.a) * 0.04 : 0));
        if (topF) {
          bl.position.set(q[0], BY + Hs + 0.7, q[1]);
          bl.intensity = op * 3;
        }
      });

      P.rotation.y = -0.3 + p * Math.PI * 3;
      const sunBoost = cl(p, 0, 1);
      dl.intensity = 2.6 + sunBoost * 1.65;
      sunAccent.intensity = 1.2 + sunBoost * 1.75;
      hemiLight.intensity = 0.95 + sunBoost * 0.35;
      renderer.toneMappingExposure = 1.08 + sunBoost * 0.22;
      if (stageRef.current) {
        stageRef.current.style.setProperty('--sun', sunBoost.toFixed(3));
      }
      const tiltRad = cl(p, 0, 1) * ((35 * Math.PI) / 180);
      TILT.rotation.x = tiltRad;
      fl.rotation.y += dt * 0.3;
      grassMat.uniforms.uTime.value = now * 0.001;
      grassMat.uniforms.uScroll.value = p;
      grassMat.uniforms.uWind.value = act;
      sunRayMats.forEach((m) => {
        m.uniforms.uTime.value = now * 0.001;
        m.uniforms.uStrength.value = (m.userData.baseStrength || 0.22) * (1 + sunBoost * 1.15);
      });
      boostStateRef.current.boost = Math.max(0, boostStateRef.current.boost - dt * 0.5);
      wet += (cl(0.15 + p * 0.7 + bn * 1.2 + boostStateRef.current.boost * 0.3 + kick * 0.4, 0, 1) - wet) * Math.min(dt * 2, 1);
      const k = 1 - 0.3 * wet;
      soilM.color.setRGB(k, k * 0.97, k * 0.94);
      rm.color.copy(rootC).lerp(rootW, wet * 0.6);
      rm.emissive.setRGB(0.05, 0.55, 0.62).multiplyScalar(wet * 0.8);

      rain(dt);

      if (hudAbsRef.current) hudAbsRef.current.textContent = `+${Math.round(wet * 18)} ml`;
      if (hudDropRef.current) hudDropRef.current.textContent = `${Math.round(act * 1420).toLocaleString()}/s`;
      if (hudRotRef.current) {
        const yawDeg = Math.round((((P.rotation.y * 57.2958) % 360) + 360) % 360);
        const tiltDeg = Math.round(tiltRad * 57.2958);
        hudRotRef.current.textContent = `${yawDeg}° · Tilt ${tiltDeg}°`;
      }
      const phaseIdx = Math.min(3, Math.floor(g * 3.99));
      if (phaseValRef.current) phaseValRef.current.textContent = PHASES[phaseIdx];
      if (ringPhaseRef.current) ringPhaseRef.current.textContent = `0${phaseIdx + 1}/04`;
      if (ringRef.current) ringRef.current.style.setProperty('--r', String(g * 100));

      renderer.render(scene, cam);
      rafId = requestAnimationFrame(frame);
    }

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', size);
      renderer.dispose();
    };
  }, []);

  const handleBtnClick = (btn) => {
    boostStateRef.current.boost = 1;
    boostStateRef.current.bonus = Math.min(boostStateRef.current.bonus + 0.07, 0.3);
    if (btn.action === 'nav' && btn.target) {
      onNavigate(btn.target);
    } else if (btn.action === 'scroll') {
      window.scrollBy({ top: window.innerHeight * 1.15, behavior: 'smooth' });
    }
  };

  return (
    <div>
      <div className="home-sp" />
      <div className="home-stage" ref={stageRef}>
        <div className="home-sun-wash" aria-hidden="true" />
        <canvas ref={canvasRef} className="home-canvas" />

        <div id="rail">
          <span id="rd" ref={railDotRef} />
          <span className="rt" id="r1">
            Scroll to nourish &amp; rotate
          </span>
          <span className="rt" id="r2" ref={railLabelRef}>
            Plant Twin
          </span>
          <span className="mw" />
        </div>

        <div id="hud">
          Root Absorption: <b ref={hudAbsRef}>+3 ml</b>
          <br />
          Droplet Count: <b ref={hudDropRef}>0/s</b>
          <br />
          3D Rotation: <b ref={hudRotRef}>343°</b>
        </div>

        {SLIDES.map((s, idx) => (
          <div key={s.tag} className={`slide ${activeSlide === idx ? 'on' : ''}`}>
            <span className="home-tag st" style={{ '--i': 0 }}>
              {s.tag}
            </span>
            <h1 className="st" style={{ '--i': 1 }}>
              {s.title1}
              <br />
              <span className="ac">{s.title2}</span>
            </h1>
            <p>
              {s.desc.split(' ').map((word, wIdx) => (
                <React.Fragment key={`${idx}-${wIdx}`}>
                  <span className="w" style={{ '--j': 3 + wIdx }}>
                    {word}
                  </span>{' '}
                </React.Fragment>
              ))}
            </p>
            <div className="bt st" style={{ '--i': 4 }}>
              {s.buttons.map((btn, bIdx) => (
                <button
                  key={btn.label}
                  type="button"
                  className={bIdx ? 'b2' : 'b1'}
                  onClick={() => handleBtnClick(btn)}
                >
                  {btn.label}
                </button>
              ))}
            </div>
            <div className="gr">
              {s.stats.map((st, sIdx) => (
                <div key={st.label} className="sc st" style={{ '--i': 5 + sIdx }}>
                  <div className="sl">{st.label}</div>
                  {st.extra === 'ring' ? (
                    <div className="sv" ref={phaseValRef}>
                      {st.value}
                    </div>
                  ) : (
                    <div className="sv">
                      {st.value}
                      {st.unit && <small>{st.unit}</small>}
                    </div>
                  )}
                  {st.extra === 'spark' && (
                    <svg className="sk" viewBox="0 0 120 40">
                      <polyline
                        points="0,32 18,28 34,30 52,18 70,22 88,10 104,16 120,4"
                        fill="none"
                        stroke="#8de3b5"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                  {st.extra === 'ring' && (
                    <div className="ring" ref={ringRef}>
                      <span>
                        Phase
                        <br />
                        <b ref={ringPhaseRef}>01/04</b>
                      </span>
                    </div>
                  )}
                  {typeof st.extra === 'number' && (
                    <div className="bar">
                      <i style={{ width: `${st.extra}%` }} />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
