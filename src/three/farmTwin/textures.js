import * as THREE from 'three';

let cachedFarmTextures = null;

function createCanvasTex(w, h, drawFn, repeat) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  drawFn(ctx, w, h);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  if (repeat) tex.repeat.set(repeat[0], repeat[1]);
  tex.anisotropy = 4;
  return tex;
}

function blendPixelBlock(data, w, h, x0, y0, bw, bh, cr, cg, cb, alpha) {
  const inv = 1 - alpha;
  const xEnd = Math.min(w, x0 + bw);
  const yEnd = Math.min(h, y0 + bh);
  for (let y = y0; y < yEnd; y++) {
    let idx = (y * w + x0) * 4;
    for (let x = x0; x < xEnd; x++) {
      data[idx] = data[idx] * inv + cr * alpha;
      data[idx + 1] = data[idx + 1] * inv + cg * alpha;
      data[idx + 2] = data[idx + 2] * inv + cb * alpha;
      idx += 4;
    }
  }
}

export function createFarmTextures() {
  if (cachedFarmTextures) {
    return cachedFarmTextures;
  }

  // Plowed furrow soil texture with organic micro-grain
  const soilTex = createCanvasTex(
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = '#5a412b';
      ctx.fillRect(0, 0, w, h);

      for (let y = 0; y < h; y += 24) {
        const g = ctx.createLinearGradient(0, y, 0, y + 24);
        g.addColorStop(0, 'rgba(30, 18, 9, 0.42)');
        g.addColorStop(0.45, 'rgba(130, 96, 65, 0.22)');
        g.addColorStop(1, 'rgba(30, 18, 9, 0.42)');
        ctx.fillStyle = g;
        ctx.fillRect(0, y, w, 24);
      }

      const img = ctx.getImageData(0, 0, w, h);
      const data = img.data;
      for (let i = 0; i < 6500; i++) {
        const dark = Math.random() < 0.55;
        const sz = (1 + Math.random() * 3.2) | 0 || 1;
        const x0 = (Math.random() * w) | 0;
        const y0 = (Math.random() * h) | 0;
        if (dark) {
          blendPixelBlock(data, w, h, x0, y0, sz, sz, 24, 14, 7, 0.15 + Math.random() * 0.25);
        } else {
          blendPixelBlock(data, w, h, x0, y0, sz, sz, 176, 140, 102, 0.1 + Math.random() * 0.2);
        }
      }
      ctx.putImageData(img, 0, 0);
    },
    [3, 3]
  );

  // Geological cross-section strata for diorama sides
  const strataTex = createCanvasTex(
    512,
    256,
    (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#3e2b1b');
      g.addColorStop(0.22, '#4d3522');
      g.addColorStop(0.24, '#2d2117');
      g.addColorStop(0.55, '#3b2e24');
      g.addColorStop(0.75, '#1d3235');
      g.addColorStop(1, '#102124');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      for (let k = 0; k < 14; k++) {
        ctx.strokeStyle =
          k > 8 ? 'rgba(95, 214, 230, 0.14)' : 'rgba(20, 12, 6, 0.28)';
        ctx.lineWidth = 1.5 + Math.random() * 2;
        ctx.beginPath();
        const baseY = (k / 14) * h;
        for (let x = 0; x <= w; x += 20) {
          const yy = baseY + Math.sin(x * 0.03 + k) * 4;
          if (x === 0) ctx.moveTo(x, yy);
          else ctx.lineTo(x, yy);
        }
        ctx.stroke();
      }

      const img = ctx.getImageData(0, 0, w, h);
      const data = img.data;
      for (let i = 0; i < 2000; i++) {
        const sz = (1 + Math.random() * 2.5) | 0;
        blendPixelBlock(
          data,
          w,
          h,
          (Math.random() * w) | 0,
          (Math.random() * h) | 0,
          sz,
          sz,
          215,
          195,
          165,
          Math.random() * 0.12
        );
      }
      ctx.putImageData(img, 0, 0);
    },
    [4, 1]
  );

  // Flowing irrigation canal water
  const canalTex = createCanvasTex(
    256,
    256,
    (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, '#0c4f63');
      g.addColorStop(0.5, '#17758a');
      g.addColorStop(1, '#0d5669');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      for (let i = 0; i < 36; i++) {
        const y = Math.random() * h;
        const x = Math.random() * w;
        const len = 30 + Math.random() * 75;
        ctx.strokeStyle = `rgba(145, 235, 250, ${0.12 + Math.random() * 0.22})`;
        ctx.lineWidth = 1.5 + Math.random() * 2;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + len * 0.5, y - 5, x + len, y);
        ctx.stroke();
      }
    },
    [2, 5]
  );

  // Paved farm road with dashed markings
  const roadTex = createCanvasTex(
    512,
    128,
    (ctx, w, h) => {
      ctx.fillStyle = '#263235';
      ctx.fillRect(0, 0, w, h);

      const img = ctx.getImageData(0, 0, w, h);
      const data = img.data;
      for (let i = 0; i < 2400; i++) {
        blendPixelBlock(
          data,
          w,
          h,
          (Math.random() * w) | 0,
          (Math.random() * h) | 0,
          2,
          2,
          255,
          255,
          255,
          Math.random() * 0.05
        );
      }
      ctx.putImageData(img, 0, 0);

      ctx.fillStyle = 'rgba(180, 200, 195, 0.35)';
      ctx.fillRect(0, 4, w, 4);
      ctx.fillRect(0, h - 8, w, 4);

      ctx.fillStyle = 'rgba(247, 185, 85, 0.72)';
      for (let x = 16; x < w; x += 64) {
        ctx.fillRect(x, h / 2 - 2, 34, 4);
      }
    },
    [4, 1]
  );

  // Soft grass / embankment border texture
  const grassTex = createCanvasTex(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#1e4a35';
      ctx.fillRect(0, 0, w, h);
      const img = ctx.getImageData(0, 0, w, h);
      const data = img.data;
      for (let i = 0; i < 4200; i++) {
        const x0 = (Math.random() * w) | 0;
        const y0 = (Math.random() * h) | 0;
        if (Math.random() < 0.5) {
          blendPixelBlock(data, w, h, x0, y0, 2, 4, 60, 145, 85, 0.15 + Math.random() * 0.25);
        } else {
          blendPixelBlock(data, w, h, x0, y0, 2, 4, 18, 45, 30, 0.15 + Math.random() * 0.25);
        }
      }
      ctx.putImageData(img, 0, 0);
    },
    [6, 6]
  );

  // Soft glow sprite
  const glowTex = createCanvasTex(128, 128, (ctx) => {
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(95, 214, 230, 0.65)');
    g.addColorStop(0.5, 'rgba(141, 227, 181, 0.22)');
    g.addColorStop(1, 'rgba(95, 214, 230, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
  });

  cachedFarmTextures = {
    soilTex,
    strataTex,
    canalTex,
    roadTex,
    grassTex,
    glowTex,
  };
  return cachedFarmTextures;
}
