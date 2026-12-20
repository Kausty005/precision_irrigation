import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Bright, stylized 3D isometric floating farm island diorama
 * matching the pastel mint-cream & white dashboard aesthetic.
 */
export default function IsometricFarmDiorama({ height = 390, mode = 'analytics' }) {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    const width = container.clientWidth || 520;
    const h = container.clientHeight || height;

    const scene = new THREE.Scene();

    // Narrow FOV gives a crisp isometric diorama look
    const camera = new THREE.PerspectiveCamera(28, width / h, 0.1, 100);
    camera.position.set(16.5, 13.5, 16.5);
    camera.lookAt(0, 0.3, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, h);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    // Bright, cheerful daylight lighting
    const hemi = new THREE.HemisphereLight(0xffffff, 0x9cd4a0, 1.25);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfff6e5, 1.4);
    sun.position.set(12, 20, 10);
    scene.add(sun);

    const fill = new THREE.DirectionalLight(0xd9f2ff, 0.45);
    fill.position.set(-10, 8, -10);
    scene.add(fill);

    const island = new THREE.Group();
    scene.add(island);

    // 1. Layered earth/soil base slab
    const baseBottomGeo = new THREE.BoxGeometry(8.6, 0.55, 8.6);
    const baseBottomMat = new THREE.MeshLambertMaterial({ color: 0xa68967 });
    const baseBottom = new THREE.Mesh(baseBottomGeo, baseBottomMat);
    baseBottom.position.y = -0.55;
    island.add(baseBottom);

    const baseMidGeo = new THREE.BoxGeometry(8.9, 0.38, 8.9);
    const baseMidMat = new THREE.MeshLambertMaterial({ color: 0xcab08c });
    const baseMid = new THREE.Mesh(baseMidGeo, baseMidMat);
    baseMid.position.y = -0.15;
    island.add(baseMid);

    // 2. Lush pastel-green grass top
    const grassGeo = new THREE.BoxGeometry(9.0, 0.28, 9.0);
    const grassMat = new THREE.MeshLambertMaterial({ color: 0xa5d87a });
    const grass = new THREE.Mesh(grassGeo, grassMat);
    grass.position.y = 0.16;
    island.add(grass);

    // 3. Rolling green hills in the back corner
    const hillGeo1 = new THREE.SphereGeometry(2.4, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2);
    const hillMat = new THREE.MeshLambertMaterial({ color: 0x94cf68 });
    const hill1 = new THREE.Mesh(hillGeo1, hillMat);
    hill1.scale.set(1.3, 0.72, 1.15);
    hill1.position.set(-1.3, 0.25, -1.6);
    island.add(hill1);

    const hill2 = new THREE.Mesh(hillGeo1, hillMat);
    hill2.scale.set(0.95, 0.55, 0.95);
    hill2.position.set(1.4, 0.25, -2.1);
    island.add(hill2);

    // 4. Winding blue irrigation river
    const riverMat = new THREE.MeshPhongMaterial({
      color: 0x67c5eb,
      emissive: 0x1b6d8c,
      emissiveIntensity: 0.2,
      shininess: 80,
    });
    const riverPts = [
      [-1.5, 4.4],
      [-0.7, 2.2],
      [0.3, 0.2],
      [1.2, -1.8],
      [2.5, -4.4],
    ];
    const riverSegGeo = new THREE.BoxGeometry(1.15, 0.08, 2.6);
    const riverMeshes = [];
    for (let i = 0; i < riverPts.length - 1; i += 1) {
      const [x1, z1] = riverPts[i];
      const [x2, z2] = riverPts[i + 1];
      const seg = new THREE.Mesh(riverSegGeo, riverMat);
      seg.position.set((x1 + x2) / 2, 0.31, (z1 + z2) / 2);
      seg.rotation.y = Math.atan2(x2 - x1, z2 - z1);
      island.add(seg);
      riverMeshes.push(seg);
    }

    // Small wooden bridge over the river
    const bridgeGeo = new THREE.BoxGeometry(1.75, 0.14, 0.85);
    const bridgeMat = new THREE.MeshLambertMaterial({ color: 0x9c6d44 });
    const bridge = new THREE.Mesh(bridgeGeo, bridgeMat);
    bridge.position.set(0.15, 0.42, 0.5);
    bridge.rotation.y = 0.42;
    island.add(bridge);

    // 5. Little red-roofed farmhouse
    const houseBodyGeo = new THREE.BoxGeometry(1.25, 0.9, 1.05);
    const houseBodyMat = new THREE.MeshLambertMaterial({ color: 0xfbf9f3 });
    const houseBody = new THREE.Mesh(houseBodyGeo, houseBodyMat);
    houseBody.position.set(2.3, 0.75, 1.4);
    island.add(houseBody);

    const roofGeo = new THREE.ConeGeometry(0.98, 0.65, 4);
    const roofMat = new THREE.MeshLambertMaterial({ color: 0xd65b4a });
    const roof = new THREE.Mesh(roofGeo, roofMat);
    roof.position.set(2.3, 1.5, 1.4);
    roof.rotation.y = Math.PI / 4;
    island.add(roof);

    // 6. Solar panels next to the field
    const panelGeo = new THREE.BoxGeometry(0.95, 0.06, 0.62);
    const panelMat = new THREE.MeshPhongMaterial({ color: 0x265c94, shininess: 90 });
    const panels = [];
    for (let p = 0; p < 3; p += 1) {
      const pm = new THREE.Mesh(panelGeo, panelMat);
      pm.position.set(-2.5 + p * 1.1, 0.52, 1.6);
      pm.rotation.x = 0.45;
      island.add(pm);
      panels.push(pm);
    }

    // 7. Rounded stylized 3D trees
    const trunkGeo = new THREE.CylinderGeometry(0.08, 0.11, 0.55, 8);
    const trunkMat = new THREE.MeshLambertMaterial({ color: 0x8a6140 });
    const crownGeo = new THREE.SphereGeometry(0.42, 14, 12);
    const crownMat1 = new THREE.MeshLambertMaterial({ color: 0x67b854 });
    const crownMat2 = new THREE.MeshLambertMaterial({ color: 0x7bc962 });

    const treeCoords = [
      [-3.3, 0.3, -1.5],
      [-2.7, 0.3, -2.6],
      [-3.5, 0.3, 0.2],
      [3.3, 0.3, -0.8],
      [3.6, 0.3, 0.4],
      [-0.4, 1.35, -2.1],
      [1.4, 1.05, -2.5],
    ];
    treeCoords.forEach(([tx, ty, tz], i) => {
      const tr = new THREE.Mesh(trunkGeo, trunkMat);
      tr.position.set(tx, ty + 0.25, tz);
      island.add(tr);

      const cr = new THREE.Mesh(crownGeo, i % 2 === 0 ? crownMat1 : crownMat2);
      cr.position.set(tx, ty + 0.72, tz);
      cr.scale.setScalar(0.85 + (i % 3) * 0.16);
      island.add(cr);
    });

    // 8. Spinning irrigation sprinklers / wind-water towers
    const poleGeo = new THREE.CylinderGeometry(0.04, 0.05, 1.5, 8);
    const poleMat = new THREE.MeshLambertMaterial({ color: 0xeaf0ec });
    const rotorGeo = new THREE.BoxGeometry(0.95, 0.05, 0.07);
    const rotorMat = new THREE.MeshLambertMaterial({ color: 0x4ca6c9 });
    const rotors = [];

    const towerCoords = [
      [-1.3, 1.55, -1.5],
      [1.3, 1.15, -1.8],
      [-2.6, 0.3, 3.1],
    ];
    towerCoords.forEach(([wx, wy, wz]) => {
      const pole = new THREE.Mesh(poleGeo, poleMat);
      pole.position.set(wx, wy + 0.75, wz);
      island.add(pole);

      const rotor = new THREE.Mesh(rotorGeo, rotorMat);
      rotor.position.set(wx, wy + 1.5, wz);
      island.add(rotor);
      rotors.push(rotor);
    });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 520;
      const nh = container.clientHeight || height;
      camera.aspect = w / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(w, nh);
    };
    window.addEventListener('resize', onResize);

    let rafId = 0;
    const clock = new THREE.Clock();
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      // Gentle floating diorama bob + subtle slow sway
      island.position.y = Math.sin(t * 1.1) * 0.14;
      island.rotation.y = Math.sin(t * 0.35) * 0.14;

      for (let i = 0; i < rotors.length; i += 1) {
        rotors[i].rotation.y = t * 2.4 + i;
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      baseBottomGeo.dispose();
      baseBottomMat.dispose();
      baseMidGeo.dispose();
      baseMidMat.dispose();
      grassGeo.dispose();
      grassMat.dispose();
      hillGeo1.dispose();
      hillMat.dispose();
      riverSegGeo.dispose();
      riverMat.dispose();
      bridgeGeo.dispose();
      bridgeMat.dispose();
      houseBodyGeo.dispose();
      houseBodyMat.dispose();
      roofGeo.dispose();
      roofMat.dispose();
      panelGeo.dispose();
      panelMat.dispose();
      trunkGeo.dispose();
      trunkMat.dispose();
      crownGeo.dispose();
      crownMat1.dispose();
      crownMat2.dispose();
      poleGeo.dispose();
      poleMat.dispose();
      rotorGeo.dispose();
      rotorMat.dispose();
      renderer.dispose();
      if (renderer.domElement && renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [height, mode]);

  return (
    <div
      ref={mountRef}
      style={{
        width: '100%',
        height,
        position: 'relative',
      }}
    />
  );
}
