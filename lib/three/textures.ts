import * as THREE from 'three';

function hash2D(x: number, y: number, seed: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

function valueNoise(x: number, y: number, seed: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);

  const a = hash2D(xi, yi, seed);
  const b = hash2D(xi + 1, yi, seed);
  const c = hash2D(xi, yi + 1, seed);
  const d = hash2D(xi + 1, yi + 1, seed);

  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

function fbm(x: number, y: number, seed: number, octaves = 4): number {
  let value = 0;
  let amplitude = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    value += amplitude * valueNoise(x * freq, y * freq, seed + i * 19);
    freq *= 2.02;
    amplitude *= 0.5;
  }
  return value;
}

export interface ProceduralTextureSet {
  map: THREE.CanvasTexture;
  bumpMap?: THREE.CanvasTexture;
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = Math.min(8, Math.max(1, maxAnisotropy));
  tex.needsUpdate = true;
  return tex;
}

export function createStarSurfaceTexture(
  palette: [string, string, string],
  seed: number,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const w = 256;
  const h = 128;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(w, h);

  const c0 = new THREE.Color(palette[0]);
  const c1 = new THREE.Color(palette[1]);
  const c2 = new THREE.Color(palette[2]);
  const tmp = new THREE.Color();

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const u = (x / w) * 8;
      const v = (y / h) * 4;
      const n = fbm(u, v, seed, 4);
      const granules = fbm(u * 2.7, v * 2.7, seed + 51, 3);
      const t = Math.min(1, Math.max(0, n * 0.65 + granules * 0.35));
      if (t < 0.5) {
        tmp.copy(c0).lerp(c1, t * 2);
      } else {
        tmp.copy(c1).lerp(c2, (t - 0.5) * 2);
      }
      const idx = (y * w + x) * 4;
      img.data[idx] = Math.round(tmp.r * 255);
      img.data[idx + 1] = Math.round(tmp.g * 255);
      img.data[idx + 2] = Math.round(tmp.b * 255);
      img.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return finalizeTexture(canvas, true, maxAnisotropy);
}

export function createPlanetTextures(
  kind: 'mercury' | 'venus' | 'earth' | 'mars' | 'jupiter' | 'saturn' | 'uranus' | 'neptune' | 'enceladus' | 'trappist-e',
  maxAnisotropy: number
): ProceduralTextureSet {
  const w = 256;
  const h = 128;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = w;
  colorCanvas.height = h;
  const cCtx = colorCanvas.getContext('2d')!;
  const cImg = cCtx.createImageData(w, h);

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bCtx = bumpCanvas.getContext('2d')!;
  const bImg = bCtx.createImageData(w, h);

  const tmp = new THREE.Color();

  for (let y = 0; y < h; y++) {
    const lat = (y / h - 0.5) * 2; // -1 to 1
    const absLat = Math.abs(lat);
    for (let x = 0; x < w; x++) {
      const u = (x / w) * 6;
      const v = (y / h) * 3;
      const idx = (y * w + x) * 4;
      let bumpVal = 0.5;

      if (kind === 'earth' || kind === 'trappist-e') {
        const n = fbm(u * 1.2, v * 1.2, kind === 'earth' ? 11 : 47, 4);
        const polarIce = absLat > 0.82 - n * 0.1;
        if (polarIce) {
          tmp.set('#E2ECF8');
          bumpVal = 0.72;
        } else if (n > 0.54) {
          // Continents
          const elev = (n - 0.54) / 0.46;
          if (kind === 'earth') {
            tmp.set('#2F6B4F').lerp(new THREE.Color('#8E7A56'), Math.min(1, elev * 1.4));
          } else {
            tmp.set('#3A5A6B').lerp(new THREE.Color('#7C6A5B'), Math.min(1, elev * 1.3));
          }
          bumpVal = 0.58 + elev * 0.4;
        } else {
          // Deep to shallow ocean
          const depth = n / 0.54;
          tmp.set('#0F284E').lerp(new THREE.Color('#1E5E8A'), depth);
          bumpVal = 0.28;
        }
      } else if (kind === 'jupiter' || kind === 'saturn') {
        const swirl = fbm(u * 1.4, v * 3.5, kind === 'jupiter' ? 7 : 23, 3) * 0.12;
        const band = Math.sin((lat + swirl) * (kind === 'jupiter' ? 16 : 12)) * 0.5 + 0.5;
        if (kind === 'jupiter') {
          tmp.set('#9F714D').lerp(new THREE.Color('#E8D3B3'), band);
          // Subtle Great Red Spot oval
          const dx = (x / w - 0.35) * 7.5;
          const dy = (lat - 0.25) * 9.5;
          const spot = Math.exp(-(dx * dx + dy * dy));
          if (spot > 0.15) {
            tmp.lerp(new THREE.Color('#C45C3B'), spot * 0.8);
          }
        } else {
          tmp.set('#B4976A').lerp(new THREE.Color('#EAD8B4'), band * 0.85);
          if (absLat > 0.75) {
            tmp.lerp(new THREE.Color('#6F7C8A'), (absLat - 0.75) * 2.2);
          }
        }
        bumpVal = 0.45 + band * 0.25;
      } else if (kind === 'mars') {
        const n = fbm(u * 1.5, v * 1.5, 31, 4);
        if (absLat > 0.86) {
          tmp.set('#E6DED8');
          bumpVal = 0.7;
        } else {
          tmp.set('#7A3624').lerp(new THREE.Color('#D37B54'), n);
          bumpVal = 0.3 + n * 0.65;
        }
      } else if (kind === 'mercury') {
        const n = fbm(u * 2.2, v * 2.2, 5, 4);
        tmp.set('#535664').lerp(new THREE.Color('#A2A5B5'), n);
        bumpVal = 0.2 + n * 0.78;
      } else if (kind === 'venus') {
        const n = fbm(u * 1.3, v * 2.4, 17, 3);
        tmp.set('#B98E4B').lerp(new THREE.Color('#ECD5A0'), n);
        bumpVal = 0.45 + n * 0.2;
      } else if (kind === 'uranus') {
        const band = Math.sin(lat * 6) * 0.5 + 0.5;
        tmp.set('#6BAFC2').lerp(new THREE.Color('#A7DCE8'), band * 0.6);
        bumpVal = 0.5;
      } else if (kind === 'neptune') {
        const swirl = fbm(u * 1.6, v * 2.4, 61, 3);
        tmp.set('#21428F').lerp(new THREE.Color('#5088E0'), swirl);
        bumpVal = 0.45 + swirl * 0.2;
      } else {
        // Enceladus icy crust with subtle bluish-white tiger stripes near south pole
        const n = fbm(u * 2.0, v * 2.0, 73, 4);
        tmp.set('#C6D6E8').lerp(new THREE.Color('#F5FAFF'), n);
        if (lat > 0.55) {
          const stripe = Math.sin(u * 10 + n * 4);
          if (stripe > 0.72) {
            tmp.lerp(new THREE.Color('#50C6E8'), 0.65);
          }
        }
        bumpVal = 0.35 + n * 0.55;
      }

      cImg.data[idx] = Math.round(tmp.r * 255);
      cImg.data[idx + 1] = Math.round(tmp.g * 255);
      cImg.data[idx + 2] = Math.round(tmp.b * 255);
      cImg.data[idx + 3] = 255;

      const bByte = Math.round(Math.min(1, Math.max(0, bumpVal)) * 255);
      bImg.data[idx] = bByte;
      bImg.data[idx + 1] = bByte;
      bImg.data[idx + 2] = bByte;
      bImg.data[idx + 3] = 255;
    }
  }

  cCtx.putImageData(cImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);

  return {
    map: finalizeTexture(colorCanvas, true, maxAnisotropy),
    bumpMap: finalizeTexture(bumpCanvas, false, maxAnisotropy),
  };
}

export function createSaturnRingTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const w = 512;
  const h = 16;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(w, h);

  const tmp = new THREE.Color();
  for (let x = 0; x < w; x++) {
    const r = x / (w - 1); // 0 = inner edge, 1 = outer edge
    let alpha = 0;
    if (r < 0.08) {
      // D Ring (faint)
      alpha = 0.08;
      tmp.set('#7A7368');
    } else if (r < 0.28) {
      // C Ring (translucent dusky)
      alpha = 0.28 + Math.sin(r * 140) * 0.06;
      tmp.set('#9E8D74');
    } else if (r < 0.61) {
      // B Ring (bright dense ice bands)
      const ripple = Math.sin(r * 240) * 0.08 + Math.cos(r * 90) * 0.06;
      alpha = 0.88 + ripple;
      tmp.set('#DFC79C').lerp(new THREE.Color('#F2E3C2'), 0.5 + ripple * 2);
    } else if (r < 0.68) {
      // Cassini Division (clear dark gap)
      alpha = 0.04;
      tmp.set('#282534');
    } else if (r < 0.93) {
      // A Ring with Encke gap around 0.86
      if (r > 0.855 && r < 0.875) {
        alpha = 0.05;
        tmp.set('#282534');
      } else {
        const ripple = Math.sin(r * 210) * 0.07;
        alpha = 0.65 + ripple;
        tmp.set('#C9B490').lerp(new THREE.Color('#E3D0AC'), 0.5 + ripple);
      }
    } else if (r > 0.96 && r < 0.985) {
      // Thin F Ring
      alpha = 0.42;
      tmp.set('#E2D5BC');
    } else {
      alpha = 0;
    }

    const rByte = Math.round(tmp.r * 255);
    const gByte = Math.round(tmp.g * 255);
    const bByte = Math.round(tmp.b * 255);
    const aByte = Math.round(Math.min(1, Math.max(0, alpha)) * 255);

    for (let y = 0; y < h; y++) {
      const idx = (y * w + x) * 4;
      img.data[idx] = rByte;
      img.data[idx + 1] = gByte;
      img.data[idx + 2] = bByte;
      img.data[idx + 3] = aByte;
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = finalizeTexture(canvas, true, maxAnisotropy);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

export function createAccretionDiskTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);

  const innerGold = new THREE.Color('#FFF1CF');
  const midAmber = new THREE.Color('#E5943C');
  const outerVioletBlue = new THREE.Color('#50C6E8');
  const tmp = new THREE.Color();

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (x / size - 0.5) * 2;
      const dy = (y / size - 0.5) * 2;
      const dist = Math.hypot(dx, dy);
      const angle = Math.atan2(dy, dx);
      const idx = (y * size + x) * 4;

      if (dist < 0.29 || dist > 0.98) {
        img.data[idx + 3] = 0;
        continue;
      }

      const normR = (dist - 0.29) / 0.69;
      const spiral = Math.sin(angle * 4 + dist * 22) * 0.5 + 0.5;
      const streaks = Math.cos(angle * 9 - dist * 35) * 0.5 + 0.5;
      // Relativistic Doppler beaming approximation: brighter on approaching side (cos(angle) > 0)
      const doppler = 0.65 + 0.35 * Math.cos(angle - 0.4);

      if (normR < 0.35) {
        tmp.copy(innerGold).lerp(midAmber, normR / 0.35);
      } else {
        tmp.copy(midAmber).lerp(outerVioletBlue, (normR - 0.35) / 0.65);
      }

      const radialFade = Math.sin(normR * Math.PI);
      const intensity = Math.min(1, (0.55 + spiral * 0.3 + streaks * 0.15) * doppler);
      const alpha = radialFade * intensity * 0.92;

      img.data[idx] = Math.round(tmp.r * 255);
      img.data[idx + 1] = Math.round(tmp.g * 255);
      img.data[idx + 2] = Math.round(tmp.b * 255);
      img.data[idx + 3] = Math.round(Math.min(1, Math.max(0, alpha)) * 255);
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = finalizeTexture(canvas, true, maxAnisotropy);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}
