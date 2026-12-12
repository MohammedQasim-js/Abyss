import * as THREE from 'three';
import type { ExplorerModelPreset } from '@/lib/data/explorer-objects';

export interface ObjectViewerRig {
  root: THREE.Group;
  defaultCameraPos: THREE.Vector3;
  equatorialCameraPos: THREE.Vector3;
  polarCameraPos: THREE.Vector3;
  defaultTarget: THREE.Vector3;
  minDistance: number;
  maxDistance: number;
  update: (dt: number, elapsed: number, playing: boolean) => void;
  dispose: () => void;
}

type PlanetSurfaceKind =
  | 'sun'
  | 'earth'
  | 'mars'
  | 'jupiter'
  | 'saturn'
  | 'enceladus'
  | 'europa'
  | 'trappist-1e'
  | 'mercury'
  | 'venus'
  | 'uranus'
  | 'neptune'
  | 'moon';

function createRadialGlowTexture(
  innerColor: string,
  midColor: string,
  outerColor: string
): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      2,
      size / 2,
      size / 2,
      size / 2
    );
    grad.addColorStop(0, innerColor);
    grad.addColorStop(0.35, midColor);
    grad.addColorStop(0.7, outerColor);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createPlanetTextures(
  kind: PlanetSurfaceKind,
  maxAnisotropy: number
): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const w = 512;
  const h = 256;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = w;
  colorCanvas.height = h;
  const cCtx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bCtx = bumpCanvas.getContext('2d')!;

  const hash = (x: number, y: number, seed: number) => {
    const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
    return n - Math.floor(n);
  };

  const smoothNoise = (x: number, y: number, seed: number) => {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const xf = x - xi;
    const yf = y - yi;
    const u = xf * xf * (3 - 2 * xf);
    const v = yf * yf * (3 - 2 * yf);
    const a = hash(xi, yi, seed);
    const b = hash(xi + 1, yi, seed);
    const c = hash(xi, yi + 1, seed);
    const d = hash(xi + 1, yi + 1, seed);
    return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v;
  };

  const fbm = (x: number, y: number, seed: number, octaves = 4) => {
    let val = 0;
    let amp = 0.5;
    let freq = 1;
    for (let i = 0; i < octaves; i++) {
      val += smoothNoise(x * freq, y * freq, seed + i * 19) * amp;
      freq *= 2.02;
      amp *= 0.5;
    }
    return val;
  };

  const colorData = cCtx.createImageData(w, h);
  const bumpData = bCtx.createImageData(w, h);

  for (let py = 0; py < h; py++) {
    const v = py / h;
    const lat = (v - 0.5) * Math.PI;
    const absLat = Math.abs(v - 0.5) * 2;
    for (let px = 0; px < w; px++) {
      const u = px / w;
      const lon = u * Math.PI * 2;
      const sx = Math.cos(lon) * Math.cos(lat) * 2.5;
      const sy = Math.sin(lat) * 2.5;
      const sz = Math.sin(lon) * Math.cos(lat) * 2.5;

      let r = 120;
      let g = 130;
      let b = 155;
      let bump = 128;

      if (kind === 'sun') {
        const gran = fbm(sx * 3.4 + sz * 1.4, sy * 3.4 + sz * 2.2, 3, 5);
        const cells = fbm(sx * 7.2, sy * 7.2 + sz * 5.0, 17, 3);
        const spot = fbm(sx * 1.6, sy * 1.6 + sz, 41, 3);
        const intensity = Math.min(1, Math.max(0, gran * 0.7 + cells * 0.45 - (spot > 0.72 ? 0.35 : 0)));
        r = 215 + intensity * 40;
        g = 95 + intensity * 140;
        b = 18 + intensity * 82;
        bump = Math.floor(intensity * 255);
      } else if (kind === 'earth') {
        const cont = fbm(sx * 1.35 + 4.1, sy * 1.35 + sz * 1.15, 7, 5);
        const detail = fbm(sx * 4.5, sy * 4.5 + sz * 3.8, 22, 3);
        if (absLat > 0.85 + detail * 0.08) {
          r = 228;
          g = 236;
          b = 246;
          bump = 165;
        } else if (cont > 0.52) {
          const elev = (cont - 0.52) / 0.48;
          const arid = absLat < 0.32 && detail > 0.54;
          r = arid ? 168 + elev * 35 : 46 + elev * 78 + detail * 28;
          g = arid ? 142 + elev * 24 : 96 + elev * 44 + detail * 22;
          b = arid ? 96 + elev * 15 : 54 + elev * 26;
          bump = Math.floor(155 + elev * 95);
        } else {
          const depth = cont / 0.52;
          r = 16 + depth * 20;
          g = 48 + depth * 64;
          b = 104 + depth * 72;
          bump = 110;
        }
      } else if (kind === 'mars') {
        const reg = fbm(sx * 1.6, sy * 1.6 + sz * 1.4, 11, 5);
        const canyon = Math.exp(-Math.pow((v - 0.53) * 26, 2)) * (u > 0.32 && u < 0.62 ? 1 : 0);
        if (absLat > 0.89 + reg * 0.05) {
          r = 232;
          g = 224;
          b = 218;
          bump = 170;
        } else {
          const shade = reg - canyon * 0.25;
          r = 148 + shade * 78;
          g = 68 + shade * 56;
          b = 42 + shade * 34;
          bump = Math.floor(Math.max(20, Math.min(250, 120 + (reg - 0.5) * 180 - canyon * 75)));
        }
      } else if (kind === 'jupiter') {
        const turb = fbm(sx * 3.1 + Math.sin(v * 18) * 0.4, sy * 6.5 + sz * 2.2, 31, 4);
        const bandWave = Math.sin(v * Math.PI * 13 + turb * 2.2) * 0.5 + 0.5;
        const fineBand = Math.cos(v * Math.PI * 26 - turb * 1.4) * 0.5 + 0.5;
        const mix = bandWave * 0.68 + fineBand * 0.32;
        r = 166 + mix * 66;
        g = 128 + mix * 74;
        b = 96 + mix * 68;
        const dLon = ((u - 0.58 + 1.5) % 1) - 0.5;
        const dLat = v - 0.63;
        const spotDist = Math.sqrt(Math.pow(dLon / 0.085, 2) + Math.pow(dLat / 0.052, 2));
        if (spotDist < 1.15) {
          const t = Math.max(0, 1 - spotDist / 1.15);
          r = r * (1 - t) + 196 * t;
          g = g * (1 - t) + 84 * t;
          b = b * (1 - t) + 52 * t;
        }
        bump = Math.floor(110 + mix * 55);
      } else if (kind === 'saturn') {
        const turb = fbm(sx * 2.1, sy * 5.0 + sz * 1.8, 52, 3);
        const band = Math.sin(v * Math.PI * 14 + turb * 1.1) * 0.5 + 0.5;
        const polarDark = absLat > 0.78 ? (absLat - 0.78) * 1.6 : 0;
        r = Math.max(80, 186 + band * 44 - polarDark * 55);
        g = Math.max(76, 162 + band * 42 - polarDark * 42);
        b = Math.max(74, 120 + band * 34 - polarDark * 12);
        bump = Math.floor(120 + band * 30);
      } else if (kind === 'enceladus' || kind === 'europa') {
        const ice = fbm(sx * 2.6, sy * 2.6 + sz * 2.2, kind === 'enceladus' ? 63 : 71, 4);
        const ridge1 = Math.abs(Math.sin((sx * 4.5 + sy * 3.1 + ice * 3.5) * 2.2));
        const ridge2 = Math.abs(Math.sin((sz * 5.2 - sy * 4.0 + ice * 2.8) * 2.0));
        const crack = ridge1 < 0.08 || ridge2 < 0.07 ? 1 : 0;
        if (kind === 'enceladus') {
          const southStripe = v > 0.74 && Math.abs(Math.sin(u * Math.PI * 8 + ice * 2)) < 0.14 ? 1 : 0;
          r = southStripe ? 115 : crack ? 182 : 226 + ice * 22;
          g = southStripe ? 204 : crack ? 216 : 234 + ice * 18;
          b = southStripe ? 242 : crack ? 236 : 244 + ice * 11;
          bump = southStripe ? 65 : crack ? 95 : Math.floor(140 + ice * 70);
        } else {
          r = crack ? 168 : 212 + ice * 26;
          g = crack ? 132 : 208 + ice * 24;
          b = crack ? 104 : 196 + ice * 26;
          bump = crack ? 85 : Math.floor(145 + ice * 65);
        }
      } else if (kind === 'trappist-1e') {
        const cont = fbm(sx * 1.5, sy * 1.5 + sz * 1.4, 88, 5);
        const terminator = Math.abs(u - 0.5) * 2;
        if (terminator > 0.72) {
          r = 175 + cont * 42;
          g = 198 + cont * 36;
          b = 224 + cont * 26;
          bump = Math.floor(145 + cont * 60);
        } else if (cont > 0.54) {
          r = 128 + cont * 46;
          g = 76 + cont * 38;
          b = 64 + cont * 28;
          bump = Math.floor(155 + cont * 80);
        } else {
          r = 22 + cont * 28;
          g = 54 + cont * 58;
          b = 98 + cont * 68;
          bump = 112;
        }
      } else if (kind === 'mercury' || kind === 'moon') {
        const cr = fbm(sx * 3.2, sy * 3.2 + sz * 2.8, kind === 'moon' ? 99 : 107, 5);
        const shade = 95 + cr * 98;
        r = shade;
        g = shade * 0.97;
        b = shade * 0.94;
        bump = Math.floor(60 + cr * 175);
      } else if (kind === 'venus') {
        const swirl = fbm(sx * 2.2, sy * 3.4 + sz * 1.9, 113, 4);
        r = 205 + swirl * 35;
        g = 166 + swirl * 36;
        b = 104 + swirl * 28;
        bump = Math.floor(120 + swirl * 35);
      } else if (kind === 'uranus') {
        const haze = fbm(sx * 1.8, sy * 2.8 + sz * 1.5, 121, 3);
        r = 122 + haze * 28;
        g = 204 + haze * 24;
        b = 216 + haze * 24;
        bump = 128;
      } else if (kind === 'neptune') {
        const band = Math.sin(v * Math.PI * 10 + fbm(sx * 2.2, sy * 3.2, 131, 3) * 1.5) * 0.5 + 0.5;
        r = 42 + band * 34;
        g = 86 + band * 56;
        b = 192 + band * 48;
        bump = Math.floor(120 + band * 35);
      }

      const idx = (py * w + px) * 4;
      colorData.data[idx] = Math.min(255, Math.max(0, Math.round(r)));
      colorData.data[idx + 1] = Math.min(255, Math.max(0, Math.round(g)));
      colorData.data[idx + 2] = Math.min(255, Math.max(0, Math.round(b)));
      colorData.data[idx + 3] = 255;

      bumpData.data[idx] = bump;
      bumpData.data[idx + 1] = bump;
      bumpData.data[idx + 2] = bump;
      bumpData.data[idx + 3] = 255;
    }
  }

  cCtx.putImageData(colorData, 0, 0);
  bCtx.putImageData(bumpData, 0, 0);

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.anisotropy = Math.min(8, maxAnisotropy);
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.anisotropy = Math.min(8, maxAnisotropy);
  bumpMap.needsUpdate = true;

  return { map, bumpMap };
}

function createCloudTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const w = 512;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(w, h);

  const hash = (x: number, y: number, s: number) => {
    const n = Math.sin(x * 91.7 + y * 241.3 + s * 37.1) * 43758.5453;
    return n - Math.floor(n);
  };
  const noise = (x: number, y: number, s: number) => {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const xf = x - xi;
    const yf = y - yi;
    const u = xf * xf * (3 - 2 * xf);
    const v = yf * yf * (3 - 2 * yf);
    return (
      (hash(xi, yi, s) * (1 - u) + hash(xi + 1, yi, s) * u) * (1 - v) +
      (hash(xi, yi + 1, s) * (1 - u) + hash(xi + 1, yi + 1, s) * u) * v
    );
  };

  for (let py = 0; py < h; py++) {
    const v = py / h;
    const lat = (v - 0.5) * Math.PI;
    for (let px = 0; px < w; px++) {
      const u = px / w;
      const lon = u * Math.PI * 2;
      const sx = Math.cos(lon) * Math.cos(lat) * 3.2;
      const sy = Math.sin(lat) * 3.2;
      const sz = Math.sin(lon) * Math.cos(lat) * 3.2;
      const n =
        noise(sx + sz, sy * 1.4, 5) * 0.6 +
        noise(sx * 2.5, sy * 2.5 + sz * 2.1, 13) * 0.4;
      const alpha = n > 0.53 ? Math.min(220, Math.floor((n - 0.53) * 460)) : 0;
      const idx = (py * w + px) * 4;
      img.data[idx] = 242;
      img.data[idx + 1] = 248;
      img.data[idx + 2] = 255;
      img.data[idx + 3] = alpha;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.anisotropy = Math.min(4, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

function createSaturnRingTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const w = 512;
  const h = 32;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  for (let x = 0; x < w; x++) {
    const t = x / w;
    let alpha = 0;
    let r = 218;
    let g = 196;
    let b = 158;

    if (t > 0.04 && t < 0.24) {
      alpha = 0.26 + Math.sin(t * 140) * 0.08;
      r = 165;
      g = 152;
      b = 132;
    } else if (t >= 0.24 && t < 0.61) {
      alpha = 0.86 + Math.sin(t * 210) * 0.1;
      r = 228;
      g = 206;
      b = 166;
    } else if (t >= 0.61 && t < 0.675) {
      alpha = 0.04;
    } else if (t >= 0.675 && t < 0.94) {
      alpha = 0.65 + Math.cos(t * 180) * 0.12;
      r = 205;
      g = 188;
      b = 154;
      if (t > 0.855 && t < 0.87) alpha = 0.05;
    } else if (t >= 0.96 && t < 0.985) {
      alpha = 0.42;
      r = 232;
      g = 220;
      b = 195;
    }

    ctx.fillStyle = `rgba(${r},${g},${b},${Math.max(0, Math.min(1, alpha))})`;
    ctx.fillRect(x, 0, 1, h);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

function createAccretionDiskTexture(
  palette: 'amber' | 'violet-amber',
  maxAnisotropy: number
): THREE.CanvasTexture {
  const w = 512;
  const h = 32;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  for (let x = 0; x < w; x++) {
    const t = x / w;
    const envelope = Math.sin(Math.pow(t, 0.7) * Math.PI);
    const streaks = 0.72 + Math.sin(t * 85) * 0.18 + Math.cos(t * 165) * 0.1;
    const alpha = Math.max(0, Math.min(1, envelope * streaks * 0.95));
    let r = 255;
    let g = 215;
    let b = 140;
    if (palette === 'amber') {
      r = Math.round(255 - t * 65);
      g = Math.round(230 - t * 140);
      b = Math.round(165 - t * 125);
    } else {
      r = Math.round(255 - t * 105);
      g = Math.round(212 - t * 125);
      b = Math.round(150 + t * 85);
    }
    ctx.fillStyle = `rgba(${r},${g},${b},${alpha})`;
    ctx.fillRect(x, 0, 1, h);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

function createRadialRingGeo(innerR: number, outerR: number, segments = 128): THREE.RingGeometry {
  const geo = new THREE.RingGeometry(innerR, outerR, segments, 1);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  const v3 = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v3.fromBufferAttribute(pos, i);
    const dist = v3.length();
    const u = (dist - innerR) / Math.max(0.0001, outerR - innerR);
    uv.setXY(i, u, 0.5);
  }
  geo.rotateX(-Math.PI / 2);
  return geo;
}

function createOrbitLine(
  radius: number,
  color = 0x50c6e8,
  opacity = 0.25,
  eccentricity = 0,
  inclinationRad = 0
): THREE.LineLoop {
  const segments = 128;
  const pts: THREE.Vector3[] = [];
  const b = radius * Math.sqrt(Math.max(0.1, 1 - eccentricity * eccentricity));
  const c = radius * eccentricity;
  for (let i = 0; i < segments; i++) {
    const a = (i / segments) * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(a) * radius - c, 0, Math.sin(a) * b));
  }
  const geo = new THREE.BufferGeometry().setFromPoints(pts);
  const mat = new THREE.LineBasicMaterial({
    color,
    transparent: true,
    opacity,
  });
  const loop = new THREE.LineLoop(geo, mat);
  loop.rotation.z = inclinationRad;
  return loop;
}

function createStarfield(count: number, minR: number, maxR: number): THREE.InstancedMesh {
  const geo = new THREE.OctahedronGeometry(0.09, 0);
  const mat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const mesh = new THREE.InstancedMesh(geo, mat, count);
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  const palette = [0xf5f4ff, 0xa8d8ff, 0xffe4b5, 0xc4b5fd, 0xdbeafe];

  for (let i = 0; i < count; i++) {
    const u = ((i * 73.137) % 1000) / 1000;
    const v = ((i * 191.771) % 1000) / 1000;
    const theta = u * Math.PI * 2;
    const phi = Math.acos(2 * v - 1);
    const r = minR + (((i * 31.415) % 100) / 100) * (maxR - minR);
    dummy.position.set(
      r * Math.sin(phi) * Math.cos(theta),
      r * Math.cos(phi),
      r * Math.sin(phi) * Math.sin(theta)
    );
    const s = 0.45 + ((i * 17) % 10) * 0.14;
    dummy.scale.setScalar(s);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    color.setHex(palette[i % palette.length]);
    mesh.setColorAt(i, color);
  }
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  return mesh;
}

export function buildExplorerObjectRig(
  preset: ExplorerModelPreset,
  maxAnisotropy = 4
): ObjectViewerRig {
  const root = new THREE.Group();
  const stars = createStarfield(480, 44, 105);
  root.add(stars);

  let defaultCameraPos = new THREE.Vector3(0, 2.2, 9.2);
  let equatorialCameraPos = new THREE.Vector3(9.4, 0.4, 1.4);
  let polarCameraPos = new THREE.Vector3(0, 9.8, 1.4);
  const defaultTarget = new THREE.Vector3(0, 0, 0);
  let minDistance = 3.8;
  let maxDistance = 26;

  const spinTargets: Array<{ obj: THREE.Object3D; speed: number; axis?: 'x' | 'y' | 'z' }> = [];
  const orbiters: Array<{
    group: THREE.Object3D;
    radius: number;
    speed: number;
    phase: number;
    eccentricity?: number;
    inclination?: number;
  }> = [];
  const pulseTargets: Array<{ obj: THREE.Object3D; base: number; amp: number; speed: number }> = [];

  if (preset === 'sun') {
    defaultCameraPos = new THREE.Vector3(0, 2.0, 9.8);
    equatorialCameraPos = new THREE.Vector3(9.6, 0.3, 1.2);
    polarCameraPos = new THREE.Vector3(0, 10.2, 1.4);

    const sunTex = createPlanetTextures('sun', maxAnisotropy);
    const photosphere = new THREE.Mesh(
      new THREE.SphereGeometry(2.65, 48, 36),
      new THREE.MeshBasicMaterial({ map: sunTex.map })
    );
    root.add(photosphere);
    spinTargets.push({ obj: photosphere, speed: 0.14 });

    const coronaTex = createRadialGlowTexture(
      'rgba(255, 226, 130, 0.92)',
      'rgba(244, 146, 56, 0.42)',
      'rgba(180, 74, 24, 0.08)'
    );
    const coronaSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: coronaTex,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    coronaSprite.scale.set(9.2, 9.2, 1);
    root.add(coronaSprite);
    pulseTargets.push({ obj: coronaSprite, base: 9.2, amp: 0.28, speed: 1.4 });

    const loopGroup = new THREE.Group();
    const loopMat = new THREE.MeshBasicMaterial({
      color: 0xffa64d,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const loopConfigs = [
      { rotY: 0.2, rotZ: 0.35, radius: 0.85, tube: 0.05 },
      { rotY: 2.1, rotZ: -0.45, radius: 1.05, tube: 0.045 },
      { rotY: 4.1, rotZ: 0.18, radius: 0.75, tube: 0.04 },
    ];
    for (const cfg of loopConfigs) {
      const arc = new THREE.Mesh(
        new THREE.TorusGeometry(cfg.radius, cfg.tube, 10, 32, Math.PI),
        loopMat
      );
      const holder = new THREE.Group();
      holder.rotation.set(0, cfg.rotY, cfg.rotZ);
      arc.position.set(2.55, 0, 0);
      arc.rotation.z = -Math.PI / 2;
      holder.add(arc);
      loopGroup.add(holder);
    }
    root.add(loopGroup);
    spinTargets.push({ obj: loopGroup, speed: 0.14 });

    const sunLight = new THREE.PointLight(0xffcf82, 2.2, 40);
    root.add(sunLight);
  } else if (preset === 'earth') {
    defaultCameraPos = new THREE.Vector3(0, 2.1, 8.6);
    equatorialCameraPos = new THREE.Vector3(8.5, 0.4, 1.5);
    polarCameraPos = new THREE.Vector3(0, 9.0, 1.5);

    const earthTilt = new THREE.Group();
    earthTilt.rotation.z = THREE.MathUtils.degToRad(23.44);
    const tex = createPlanetTextures('earth', maxAnisotropy);
    const globe = new THREE.Mesh(
      new THREE.SphereGeometry(2.45, 48, 36),
      new THREE.MeshStandardMaterial({
        map: tex.map,
        bumpMap: tex.bumpMap,
        bumpScale: 0.06,
        roughness: 0.68,
        metalness: 0.08,
      })
    );
    earthTilt.add(globe);

    const clouds = new THREE.Mesh(
      new THREE.SphereGeometry(2.51, 44, 32),
      new THREE.MeshStandardMaterial({
        map: createCloudTexture(maxAnisotropy),
        transparent: true,
        opacity: 0.85,
        roughness: 0.9,
        depthWrite: false,
      })
    );
    earthTilt.add(clouds);

    const atmosphere = new THREE.Mesh(
      new THREE.SphereGeometry(2.62, 36, 26),
      new THREE.MeshBasicMaterial({
        color: 0x50c6e8,
        transparent: true,
        opacity: 0.16,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    earthTilt.add(atmosphere);
    root.add(earthTilt);
    spinTargets.push({ obj: globe, speed: 0.22 });
    spinTargets.push({ obj: clouds, speed: 0.29 });

    const moonOrbit = createOrbitLine(5.2, 0x50c6e8, 0.26, 0.05, 0.09);
    root.add(moonOrbit);
    const moonGroup = new THREE.Group();
    const moonTex = createPlanetTextures('moon', maxAnisotropy);
    const moonBody = new THREE.Mesh(
      new THREE.SphereGeometry(0.56, 28, 20),
      new THREE.MeshStandardMaterial({
        map: moonTex.map,
        bumpMap: moonTex.bumpMap,
        bumpScale: 0.05,
        roughness: 0.92,
      })
    );
    moonGroup.add(moonBody);
    root.add(moonGroup);
    orbiters.push({ group: moonGroup, radius: 5.2, speed: 0.36, phase: 0.7, inclination: 0.09 });
    spinTargets.push({ obj: moonBody, speed: 0.2 });
  } else if (preset === 'mars') {
    defaultCameraPos = new THREE.Vector3(0, 1.8, 8.4);
    equatorialCameraPos = new THREE.Vector3(8.2, 0.5, 1.5);
    polarCameraPos = new THREE.Vector3(0, 8.6, 1.6);

    const marsTilt = new THREE.Group();
    marsTilt.rotation.z = THREE.MathUtils.degToRad(25.19);
    const tex = createPlanetTextures('mars', maxAnisotropy);
    const globe = new THREE.Mesh(
      new THREE.SphereGeometry(2.4, 44, 32),
      new THREE.MeshStandardMaterial({
        map: tex.map,
        bumpMap: tex.bumpMap,
        bumpScale: 0.08,
        roughness: 0.86,
        metalness: 0.03,
      })
    );
    marsTilt.add(globe);

    const dustHaze = new THREE.Mesh(
      new THREE.SphereGeometry(2.53, 32, 22),
      new THREE.MeshBasicMaterial({
        color: 0xe29268,
        transparent: true,
        opacity: 0.13,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    marsTilt.add(dustHaze);
    root.add(marsTilt);
    spinTargets.push({ obj: globe, speed: 0.24 });

    const moonSpecs = [
      { r: 3.7, size: 0.18, speed: 0.85, phase: 0.4, inc: 0.04 },
      { r: 5.1, size: 0.13, speed: 0.42, phase: 2.9, inc: 0.08 },
    ];
    for (const ms of moonSpecs) {
      root.add(createOrbitLine(ms.r, 0xa5a7c4, 0.22, 0.02, ms.inc));
      const mg = new THREE.Group();
      const rock = new THREE.Mesh(
        new THREE.DodecahedronGeometry(ms.size, 1),
        new THREE.MeshStandardMaterial({ color: 0x9c8e84, roughness: 0.94 })
      );
      rock.scale.set(1.25, 0.9, 1.0);
      mg.add(rock);
      root.add(mg);
      orbiters.push({ group: mg, radius: ms.r, speed: ms.speed, phase: ms.phase, inclination: ms.inc });
    }
  } else if (preset === 'jupiter') {
    defaultCameraPos = new THREE.Vector3(0, 2.4, 10.6);
    equatorialCameraPos = new THREE.Vector3(10.4, 0.6, 2.0);
    polarCameraPos = new THREE.Vector3(0, 11.2, 2.0);
    maxDistance = 28;

    const jGroup = new THREE.Group();
    const tex = createPlanetTextures('jupiter', maxAnisotropy);
    const globe = new THREE.Mesh(
      new THREE.SphereGeometry(2.85, 48, 34),
      new THREE.MeshStandardMaterial({
        map: tex.map,
        bumpMap: tex.bumpMap,
        bumpScale: 0.03,
        roughness: 0.74,
        metalness: 0.03,
      })
    );
    globe.scale.set(1, 0.935, 1);
    jGroup.add(globe);

    const gossamerRing = new THREE.Mesh(
      createRadialRingGeo(3.45, 4.35, 72),
      new THREE.MeshBasicMaterial({
        color: 0xc9b08e,
        transparent: true,
        opacity: 0.14,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    jGroup.add(gossamerRing);
    root.add(jGroup);
    spinTargets.push({ obj: globe, speed: 0.42 });

    const moons = [
      { r: 4.7, size: 0.22, color: 0xe6c160, speed: 0.95, phase: 0.4 },
      { r: 5.7, size: 0.2, color: 0xd7e4f2, speed: 0.65, phase: 2.1 },
      { r: 6.9, size: 0.3, color: 0xb7b1a6, speed: 0.42, phase: 4.0 },
      { r: 8.1, size: 0.27, color: 0x89847c, speed: 0.28, phase: 5.2 },
    ];
    for (const m of moons) {
      root.add(createOrbitLine(m.r, 0x6f759a, 0.24));
      const mg = new THREE.Group();
      const sphere = new THREE.Mesh(
        new THREE.SphereGeometry(m.size, 18, 14),
        new THREE.MeshStandardMaterial({ color: m.color, roughness: 0.8 })
      );
      mg.add(sphere);
      root.add(mg);
      orbiters.push({ group: mg, radius: m.r, speed: m.speed, phase: m.phase });
    }
  } else if (preset === 'saturn') {
    defaultCameraPos = new THREE.Vector3(6.8, 4.2, 10.6);
    equatorialCameraPos = new THREE.Vector3(12.2, 0.7, 2.2);
    polarCameraPos = new THREE.Vector3(0, 12.8, 2.2);
    minDistance = 5.5;
    maxDistance = 30;

    const saturnGroup = new THREE.Group();
    saturnGroup.rotation.z = THREE.MathUtils.degToRad(26.73);

    const tex = createPlanetTextures('saturn', maxAnisotropy);
    const globe = new THREE.Mesh(
      new THREE.SphereGeometry(2.55, 48, 34),
      new THREE.MeshStandardMaterial({
        map: tex.map,
        bumpMap: tex.bumpMap,
        bumpScale: 0.025,
        roughness: 0.76,
        metalness: 0.04,
      })
    );
    globe.scale.set(1, 0.902, 1);
    saturnGroup.add(globe);

    const haze = new THREE.Mesh(
      new THREE.SphereGeometry(2.65, 32, 22),
      new THREE.MeshBasicMaterial({
        color: 0xe6c47e,
        transparent: true,
        opacity: 0.1,
        depthWrite: false,
      })
    );
    haze.scale.set(1, 0.902, 1);
    saturnGroup.add(haze);

    const ringTex = createSaturnRingTexture(maxAnisotropy);
    const ringMesh = new THREE.Mesh(
      createRadialRingGeo(3.25, 6.45, 128),
      new THREE.MeshStandardMaterial({
        map: ringTex,
        transparent: true,
        side: THREE.DoubleSide,
        roughness: 0.62,
        metalness: 0.08,
        depthWrite: false,
      })
    );
    saturnGroup.add(ringMesh);
    root.add(saturnGroup);
    spinTargets.push({ obj: globe, speed: 0.34 });

    const satTilt = THREE.MathUtils.degToRad(26.73);
    const encOrbit = createOrbitLine(7.4, 0x50c6e8, 0.28, 0, satTilt);
    root.add(encOrbit);
    const encGroup = new THREE.Group();
    encGroup.add(
      new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 18, 14),
        new THREE.MeshStandardMaterial({ color: 0xe8f3ff, roughness: 0.45 })
      )
    );
    root.add(encGroup);
    orbiters.push({ group: encGroup, radius: 7.4, speed: 0.48, phase: 0.6, inclination: satTilt });

    const titanOrbit = createOrbitLine(8.9, 0xe5a952, 0.22, 0, satTilt);
    root.add(titanOrbit);
    const titanGroup = new THREE.Group();
    titanGroup.add(
      new THREE.Mesh(
        new THREE.SphereGeometry(0.38, 20, 16),
        new THREE.MeshStandardMaterial({ color: 0xdba55b, roughness: 0.7 })
      )
    );
    root.add(titanGroup);
    orbiters.push({ group: titanGroup, radius: 8.9, speed: 0.25, phase: 3.4, inclination: satTilt });
  } else if (preset === 'enceladus') {
    defaultCameraPos = new THREE.Vector3(0, -1.0, 8.2);
    equatorialCameraPos = new THREE.Vector3(8.0, 0.4, 1.4);
    polarCameraPos = new THREE.Vector3(0, -8.4, 1.8);

    const encGroup = new THREE.Group();
    const tex = createPlanetTextures('enceladus', maxAnisotropy);
    const globe = new THREE.Mesh(
      new THREE.SphereGeometry(2.35, 44, 32),
      new THREE.MeshStandardMaterial({
        map: tex.map,
        bumpMap: tex.bumpMap,
        bumpScale: 0.06,
        roughness: 0.42,
        metalness: 0.08,
      })
    );
    encGroup.add(globe);

    const plumeGroup = new THREE.Group();
    const plumeMat = new THREE.MeshBasicMaterial({
      color: 0x7ddff8,
      transparent: true,
      opacity: 0.26,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    const plumeOffsets = [
      { x: -0.45, z: 0.15, tiltX: -0.14, tiltZ: 0.18 },
      { x: 0.0, z: -0.2, tiltX: 0.08, tiltZ: 0.0 },
      { x: 0.42, z: 0.2, tiltX: -0.1, tiltZ: -0.2 },
    ];
    for (const po of plumeOffsets) {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.95, 2.9, 20, 1, true), plumeMat);
      cone.position.set(po.x, -3.45, po.z);
      cone.rotation.set(po.tiltX, 0, po.tiltZ);
      plumeGroup.add(cone);
    }
    const plumeGlow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: createRadialGlowTexture(
          'rgba(160, 236, 255, 0.72)',
          'rgba(80, 198, 232, 0.25)',
          'rgba(80, 198, 232, 0)'
        ),
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    plumeGlow.position.set(0, -2.7, 0);
    plumeGlow.scale.set(3.8, 3.2, 1);
    plumeGroup.add(plumeGlow);
    encGroup.add(plumeGroup);
    root.add(encGroup);
    spinTargets.push({ obj: encGroup, speed: 0.2 });
    pulseTargets.push({ obj: plumeGlow, base: 3.5, amp: 0.25, speed: 2.2 });
  } else if (preset === 'europa') {
    defaultCameraPos = new THREE.Vector3(0, 1.8, 8.2);
    equatorialCameraPos = new THREE.Vector3(8.2, 0.4, 1.4);
    polarCameraPos = new THREE.Vector3(0, 8.6, 1.4);

    const tex = createPlanetTextures('europa', maxAnisotropy);
    const globe = new THREE.Mesh(
      new THREE.SphereGeometry(2.4, 48, 34),
      new THREE.MeshStandardMaterial({
        map: tex.map,
        bumpMap: tex.bumpMap,
        bumpScale: 0.055,
        roughness: 0.48,
        metalness: 0.06,
      })
    );
    root.add(globe);

    const iceHalo = new THREE.Mesh(
      new THREE.SphereGeometry(2.54, 32, 22),
      new THREE.MeshBasicMaterial({
        color: 0x8ad8f5,
        transparent: true,
        opacity: 0.12,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    root.add(iceHalo);

    const fieldRing1 = createOrbitLine(3.3, 0x50c6e8, 0.22, 0, Math.PI / 2.2);
    const fieldRing2 = createOrbitLine(3.3, 0xa78bfa, 0.18, 0, -Math.PI / 2.2);
    fieldRing2.rotation.y = Math.PI / 2;
    root.add(fieldRing1, fieldRing2);
    spinTargets.push({ obj: globe, speed: 0.2 });
    spinTargets.push({ obj: fieldRing1, speed: 0.08 });
  } else if (preset === 'orion-nebula') {
    defaultCameraPos = new THREE.Vector3(0, 2.2, 11.4);
    equatorialCameraPos = new THREE.Vector3(11.2, 0.8, 2.4);
    polarCameraPos = new THREE.Vector3(0, 12.2, 2.2);
    minDistance = 5.0;
    maxDistance = 28;

    const nebGroup = new THREE.Group();
    const violetTex = createRadialGlowTexture(
      'rgba(182, 132, 255, 0.62)',
      'rgba(109, 74, 255, 0.28)',
      'rgba(45, 28, 120, 0.02)'
    );
    const tealTex = createRadialGlowTexture(
      'rgba(110, 224, 255, 0.56)',
      'rgba(80, 198, 232, 0.24)',
      'rgba(22, 72, 110, 0.02)'
    );
    const roseTex = createRadialGlowTexture(
      'rgba(255, 166, 134, 0.54)',
      'rgba(218, 96, 140, 0.24)',
      'rgba(96, 28, 62, 0.02)'
    );

    const cloudSpecs: Array<{
      pos: [number, number, number];
      scale: number;
      tex: THREE.CanvasTexture;
    }> = [
      { pos: [0, 0, 0], scale: 8.2, tex: tealTex },
      { pos: [-2.1, 1.0, -1.2], scale: 7.4, tex: violetTex },
      { pos: [2.4, -0.7, -0.8], scale: 7.0, tex: roseTex },
      { pos: [-1.4, -1.5, 1.4], scale: 6.2, tex: violetTex },
      { pos: [1.6, 1.5, 1.2], scale: 6.4, tex: tealTex },
      { pos: [0.4, -0.4, -2.2], scale: 7.8, tex: roseTex },
      { pos: [-3.0, -0.4, 0.2], scale: 5.8, tex: roseTex },
      { pos: [3.1, 0.6, -1.8], scale: 6.1, tex: violetTex },
    ];
    for (const cs of cloudSpecs) {
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: cs.tex,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      sp.position.set(cs.pos[0], cs.pos[1], cs.pos[2]);
      sp.scale.set(cs.scale, cs.scale * 0.86, 1);
      nebGroup.add(sp);
    }

    const starGlowTex = createRadialGlowTexture(
      'rgba(255, 255, 255, 1)',
      'rgba(166, 232, 255, 0.65)',
      'rgba(80, 198, 232, 0)'
    );
    const trapeziumCoords: Array<[number, number, number]> = [
      [-0.55, 0.3, 0.2],
      [0.45, 0.5, -0.15],
      [0.25, -0.45, 0.35],
      [-0.35, -0.25, -0.4],
    ];
    for (const [tx, ty, tz] of trapeziumCoords) {
      const core = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 16, 12),
        new THREE.MeshBasicMaterial({ color: 0xeef9ff })
      );
      core.position.set(tx, ty, tz);
      nebGroup.add(core);
      const halo = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: starGlowTex,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      halo.position.set(tx, ty, tz);
      halo.scale.set(1.85, 1.85, 1);
      nebGroup.add(halo);
    }

    const youngCount = 260;
    const youngStars = new THREE.InstancedMesh(
      new THREE.OctahedronGeometry(0.06, 0),
      new THREE.MeshBasicMaterial({ color: 0xffffff }),
      youngCount
    );
    const dummy = new THREE.Object3D();
    const col = new THREE.Color();
    const palette = [0xd8f2ff, 0xfff0d4, 0xc9b8ff, 0x8ce2ff];
    for (let i = 0; i < youngCount; i++) {
      const phi = i * 2.39996;
      const r = 0.6 + (((i * 29) % 100) / 100) * 6.4;
      const y = (((i * 53) % 100) / 100 - 0.5) * 4.5;
      dummy.position.set(Math.cos(phi) * r, y, Math.sin(phi) * r);
      dummy.scale.setScalar(0.5 + (i % 5) * 0.25);
      dummy.updateMatrix();
      youngStars.setMatrixAt(i, dummy.matrix);
      col.setHex(palette[i % palette.length]);
      youngStars.setColorAt(i, col);
    }
    youngStars.instanceMatrix.needsUpdate = true;
    if (youngStars.instanceColor) youngStars.instanceColor.needsUpdate = true;
    nebGroup.add(youngStars);

    root.add(nebGroup);
    spinTargets.push({ obj: nebGroup, speed: 0.08 });
  } else if (preset === 'andromeda-galaxy') {
    defaultCameraPos = new THREE.Vector3(0, 7.6, 13.8);
    equatorialCameraPos = new THREE.Vector3(14.5, 2.2, 3.0);
    polarCameraPos = new THREE.Vector3(0, 16.5, 2.0);
    minDistance = 6.0;
    maxDistance = 34;

    const galGroup = new THREE.Group();
    galGroup.rotation.x = THREE.MathUtils.degToRad(24);
    galGroup.rotation.z = THREE.MathUtils.degToRad(-12);

    const coreGlowTex = createRadialGlowTexture(
      'rgba(255, 249, 232, 0.92)',
      'rgba(242, 189, 118, 0.42)',
      'rgba(109, 74, 255, 0.01)'
    );
    const bulgeOuter = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: coreGlowTex,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    bulgeOuter.scale.set(7.6, 5.4, 1);
    galGroup.add(bulgeOuter);

    const innerNucleusTex = createRadialGlowTexture(
      'rgba(255, 252, 242, 0.95)',
      'rgba(255, 224, 168, 0.45)',
      'rgba(235, 170, 95, 0.0)'
    );
    const bulgeInner = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: innerNucleusTex,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    bulgeInner.scale.set(3.2, 2.2, 1);
    galGroup.add(bulgeInner);

    // Dense feathered galactic bulge star cluster replacing solid core geometry
    const bulgeCount = 420;
    const bulgeStars = new THREE.InstancedMesh(
      new THREE.OctahedronGeometry(0.055, 0),
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.88,
      }),
      bulgeCount
    );
    const bDummy = new THREE.Object3D();
    const bCol = new THREE.Color();
    const bInner = new THREE.Color('#FFF6DE');
    const bOuter = new THREE.Color('#EAB974');
    const bRand = (seed: number) => {
      const n = Math.sin(seed * 91.7 + 413.3) * 43758.5453;
      return n - Math.floor(n);
    };
    for (let i = 0; i < bulgeCount; i++) {
      const u = bRand(i * 2.3 + 0.5);
      const r = Math.pow(u, 1.55) * 2.45;
      const theta = bRand(i * 4.7 + 1.2) * Math.PI * 2;
      const y = (bRand(i * 6.1 + 3.7) - 0.5) * 1.15 * Math.exp(-r * 0.65);
      bDummy.position.set(Math.cos(theta) * r * 1.15, y, Math.sin(theta) * r);
      bDummy.scale.setScalar(0.45 + bRand(i * 8.3) * 0.9);
      bDummy.updateMatrix();
      bulgeStars.setMatrixAt(i, bDummy.matrix);
      bCol.copy(bInner).lerp(bOuter, Math.min(r / 2.2, 1));
      bulgeStars.setColorAt(i, bCol);
    }
    bulgeStars.instanceMatrix.needsUpdate = true;
    if (bulgeStars.instanceColor) bulgeStars.instanceColor.needsUpdate = true;
    galGroup.add(bulgeStars);

    const starCount = 1800;
    const diskMesh = new THREE.InstancedMesh(
      new THREE.OctahedronGeometry(0.062, 0),
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.92,
      }),
      starCount
    );
    const dummy = new THREE.Object3D();
    const col = new THREE.Color();
    const coreColor = new THREE.Color('#FFE0A3');
    const midColor = new THREE.Color('#B7A6FF');
    const armColor = new THREE.Color('#70D6FF');

    const rand = (seed: number) => {
      const n = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
      return n - Math.floor(n);
    };

    for (let i = 0; i < starCount; i++) {
      const arm = i % 2;
      const t = Math.pow(rand(i * 1.7 + 0.3), 0.72);
      const r = 0.65 + t * 8.2;
      const spiralAngle = arm * Math.PI + r * 0.62;
      const scatter = (rand(i * 3.1 + 1.4) - 0.5) * (0.55 + t * 1.25);
      const theta = spiralAngle + scatter;
      const y = (rand(i * 5.3 + 2.1) - 0.5) * (0.65 * Math.exp(-r * 0.25) + 0.14);

      dummy.position.set(Math.cos(theta) * r, y, Math.sin(theta) * r);
      const scale = 0.45 + rand(i * 7.7) * (t < 0.25 ? 1.25 : 0.95);
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      diskMesh.setMatrixAt(i, dummy.matrix);

      if (t < 0.3) {
        col.copy(coreColor).lerp(midColor, t / 0.3);
      } else {
        col.copy(midColor).lerp(armColor, (t - 0.3) / 0.7);
      }
      diskMesh.setColorAt(i, col);
    }
    diskMesh.instanceMatrix.needsUpdate = true;
    if (diskMesh.instanceColor) diskMesh.instanceColor.needsUpdate = true;
    galGroup.add(diskMesh);

    const knotTex = createRadialGlowTexture(
      'rgba(130, 210, 255, 0.36)',
      'rgba(109, 74, 255, 0.14)',
      'rgba(20, 20, 48, 0.01)'
    );
    for (let i = 0; i < 18; i++) {
      const arm = i % 2;
      const r = 2.0 + (i / 18) * 6.2;
      const theta = arm * Math.PI + r * 0.62;
      const puff = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: knotTex,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      puff.position.set(Math.cos(theta) * r, 0, Math.sin(theta) * r);
      puff.scale.set(2.4, 2.4, 1);
      galGroup.add(puff);
    }

    root.add(galGroup);
    spinTargets.push({ obj: galGroup, speed: 0.09 });
  } else if (preset === 'sagittarius-a' || preset === 'm87-star') {
    const isM87 = preset === 'm87-star';
    defaultCameraPos = new THREE.Vector3(0, 3.2, isM87 ? 12.2 : 10.6);
    equatorialCameraPos = new THREE.Vector3(11.4, 0.8, 2.0);
    polarCameraPos = new THREE.Vector3(0, 12.5, 2.2);
    minDistance = 4.6;
    maxDistance = 30;

    const bhGroup = new THREE.Group();
    bhGroup.rotation.z = THREE.MathUtils.degToRad(isM87 ? -16 : 12);

    const shadow = new THREE.Mesh(
      new THREE.SphereGeometry(1.72, 42, 30),
      new THREE.MeshBasicMaterial({ color: 0x020308 })
    );
    bhGroup.add(shadow);

    const photonRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.94, 0.085, 16, 96),
      new THREE.MeshBasicMaterial({
        color: isM87 ? 0xffd28e : 0xffe4b0,
        transparent: true,
        opacity: 0.92,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    bhGroup.add(photonRing);

    const lensedArch = new THREE.Mesh(
      new THREE.TorusGeometry(2.55, 0.24, 16, 96),
      new THREE.MeshBasicMaterial({
        color: isM87 ? 0xf29f54 : 0xe5a952,
        transparent: true,
        opacity: 0.34,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    lensedArch.rotation.x = THREE.MathUtils.degToRad(14);
    bhGroup.add(lensedArch);

    const diskTex = createAccretionDiskTexture(isM87 ? 'violet-amber' : 'amber', maxAnisotropy);
    const accretionDisk = new THREE.Mesh(
      createRadialRingGeo(2.05, 5.9, 128),
      new THREE.MeshBasicMaterial({
        map: diskTex,
        transparent: true,
        opacity: 0.92,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    bhGroup.add(accretionDisk);
    spinTargets.push({ obj: accretionDisk, speed: isM87 ? 0.32 : 0.48 });

    const glow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: createRadialGlowTexture(
          'rgba(255, 200, 120, 0.55)',
          'rgba(229, 145, 65, 0.18)',
          'rgba(109, 74, 255, 0.01)'
        ),
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    glow.scale.set(11.5, 7.6, 1);
    bhGroup.add(glow);

    if (isM87) {
      const jetMat = new THREE.MeshBasicMaterial({
        color: 0x50c6e8,
        transparent: true,
        opacity: 0.45,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const jetCoreMat = new THREE.MeshBasicMaterial({
        color: 0xe6f8ff,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const northJet = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.1, 7.8, 20, 1, true), jetMat);
      northJet.position.y = 4.9;
      const southJet = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.42, 7.8, 20, 1, true), jetMat);
      southJet.position.y = -4.9;
      const northCore = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.04, 7.6, 12), jetCoreMat);
      northCore.position.y = 4.8;
      const southCore = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.12, 7.6, 12), jetCoreMat);
      southCore.position.y = -4.8;
      bhGroup.add(northJet, southJet, northCore, southCore);
      pulseTargets.push({ obj: northJet, base: 1.0, amp: 0.06, speed: 2.0 });
    } else {
      const s2Orbit = createOrbitLine(5.8, 0x50c6e8, 0.35, 0.62, 0.45);
      bhGroup.add(s2Orbit);
      const s2Group = new THREE.Group();
      s2Group.add(
        new THREE.Mesh(
          new THREE.SphereGeometry(0.17, 14, 10),
          new THREE.MeshBasicMaterial({ color: 0x9de6ff })
        )
      );
      bhGroup.add(s2Group);
      orbiters.push({
        group: s2Group,
        radius: 5.8,
        speed: 0.65,
        phase: 0.5,
        eccentricity: 0.62,
        inclination: 0.45,
      });
    }

    root.add(bhGroup);
  } else if (preset === 'crab-pulsar') {
    defaultCameraPos = new THREE.Vector3(0, 2.8, 10.6);
    equatorialCameraPos = new THREE.Vector3(10.8, 0.8, 1.8);
    polarCameraPos = new THREE.Vector3(0, 11.4, 2.2);

    const pulsarGroup = new THREE.Group();
    const neutronStar = new THREE.Mesh(
      new THREE.SphereGeometry(0.45, 24, 18),
      new THREE.MeshBasicMaterial({ color: 0xeefbff })
    );
    pulsarGroup.add(neutronStar);

    const beamRig = new THREE.Group();
    beamRig.rotation.z = THREE.MathUtils.degToRad(30);
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0x70e4ff,
      transparent: true,
      opacity: 0.52,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const beamTop = new THREE.Mesh(new THREE.ConeGeometry(0.82, 6.2, 20, 1, true), beamMat);
    beamTop.position.y = 3.3;
    beamTop.rotation.x = Math.PI;
    const beamBottom = new THREE.Mesh(new THREE.ConeGeometry(0.82, 6.2, 20, 1, true), beamMat);
    beamBottom.position.y = -3.3;
    beamRig.add(beamTop, beamBottom);
    pulsarGroup.add(beamRig);
    spinTargets.push({ obj: beamRig, speed: 2.8 });

    const torus = new THREE.Mesh(
      new THREE.TorusGeometry(2.35, 0.24, 16, 80),
      new THREE.MeshBasicMaterial({
        color: 0x50c6e8,
        transparent: true,
        opacity: 0.36,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    torus.rotation.x = Math.PI / 2;
    pulsarGroup.add(torus);

    const filamentMat = new THREE.MeshBasicMaterial({
      color: 0xe27d60,
      wireframe: true,
      transparent: true,
      opacity: 0.24,
    });
    const shell = new THREE.Mesh(new THREE.IcosahedronGeometry(4.4, 2), filamentMat);
    pulsarGroup.add(shell);
    spinTargets.push({ obj: shell, speed: 0.08 });

    const synchGlow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: createRadialGlowTexture(
          'rgba(160, 238, 255, 0.72)',
          'rgba(109, 74, 255, 0.24)',
          'rgba(226, 125, 96, 0.02)'
        ),
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    synchGlow.scale.set(9.4, 8.2, 1);
    pulsarGroup.add(synchGlow);

    root.add(pulsarGroup);
  } else if (preset === 'trappist-1e') {
    defaultCameraPos = new THREE.Vector3(0, 3.6, 11.4);
    equatorialCameraPos = new THREE.Vector3(11.6, 1.0, 2.2);
    polarCameraPos = new THREE.Vector3(0, 13.0, 2.0);
    minDistance = 4.6;
    maxDistance = 28;

    const starGroup = new THREE.Group();
    starGroup.position.set(-4.6, 0, -1.8);
    const dwarf = new THREE.Mesh(
      new THREE.SphereGeometry(1.55, 32, 24),
      new THREE.MeshBasicMaterial({ color: 0xe65c3a })
    );
    starGroup.add(dwarf);
    const dwarfGlow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: createRadialGlowTexture(
          'rgba(255, 160, 110, 0.9)',
          'rgba(218, 72, 48, 0.42)',
          'rgba(120, 22, 18, 0)'
        ),
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    dwarfGlow.scale.set(6.4, 6.4, 1);
    starGroup.add(dwarfGlow);
    const dwarfLight = new THREE.PointLight(0xff8c66, 2.8, 35);
    starGroup.add(dwarfLight);
    root.add(starGroup);

    const tex = createPlanetTextures('trappist-1e', maxAnisotropy);
    const planetE = new THREE.Mesh(
      new THREE.SphereGeometry(2.15, 44, 32),
      new THREE.MeshStandardMaterial({
        map: tex.map,
        bumpMap: tex.bumpMap,
        bumpScale: 0.06,
        roughness: 0.72,
        metalness: 0.06,
      })
    );
    planetE.position.set(1.2, 0, 0.8);
    root.add(planetE);
    spinTargets.push({ obj: planetE, speed: 0.14 });

    const atmo = new THREE.Mesh(
      new THREE.SphereGeometry(2.28, 32, 22),
      new THREE.MeshBasicMaterial({
        color: 0x70d4f0,
        transparent: true,
        opacity: 0.16,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    atmo.position.copy(planetE.position);
    root.add(atmo);

    const siblingOrbit = createOrbitLine(8.2, 0xa78bfa, 0.22);
    siblingOrbit.position.copy(starGroup.position);
    root.add(siblingOrbit);
    const sibGroup = new THREE.Group();
    sibGroup.add(
      new THREE.Mesh(
        new THREE.SphereGeometry(0.45, 20, 14),
        new THREE.MeshStandardMaterial({ color: 0xb7c6de, roughness: 0.78 })
      )
    );
    starGroup.add(sibGroup);
    orbiters.push({ group: sibGroup, radius: 8.2, speed: 0.35, phase: 1.1 });
  } else {
    // Solar System Orrery (illustrative compressed scale)
    defaultCameraPos = new THREE.Vector3(0, 11.2, 18.6);
    equatorialCameraPos = new THREE.Vector3(21.0, 2.6, 4.0);
    polarCameraPos = new THREE.Vector3(0, 24.5, 2.6);
    minDistance = 7.2;
    maxDistance = 42;

    const sunTex = createPlanetTextures('sun', maxAnisotropy);
    const sun = new THREE.Mesh(
      new THREE.SphereGeometry(1.9, 36, 26),
      new THREE.MeshBasicMaterial({ map: sunTex.map })
    );
    root.add(sun);
    spinTargets.push({ obj: sun, speed: 0.16 });

    const sunGlow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: createRadialGlowTexture(
          'rgba(255, 232, 148, 0.92)',
          'rgba(244, 152, 62, 0.38)',
          'rgba(200, 90, 30, 0)'
        ),
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    sunGlow.scale.set(6.8, 6.8, 1);
    root.add(sunGlow);
    root.add(new THREE.PointLight(0xffe0a8, 2.8, 60));

    const saturnRingTex = createSaturnRingTexture(maxAnisotropy);
    const planetDefs: Array<{
      kind: PlanetSurfaceKind;
      r: number;
      size: number;
      speed: number;
      phase: number;
      ring?: boolean;
    }> = [
      { kind: 'mercury', r: 3.1, size: 0.24, speed: 1.15, phase: 0.4 },
      { kind: 'venus', r: 4.3, size: 0.36, speed: 0.85, phase: 2.1 },
      { kind: 'earth', r: 5.7, size: 0.42, speed: 0.65, phase: 3.8 },
      { kind: 'mars', r: 7.1, size: 0.31, speed: 0.5, phase: 5.2 },
      { kind: 'jupiter', r: 9.4, size: 0.92, speed: 0.29, phase: 1.1 },
      { kind: 'saturn', r: 12.2, size: 0.78, speed: 0.21, phase: 4.2, ring: true },
      { kind: 'uranus', r: 14.8, size: 0.52, speed: 0.14, phase: 2.6 },
      { kind: 'neptune', r: 17.0, size: 0.5, speed: 0.1, phase: 5.7 },
    ];

    for (const p of planetDefs) {
      root.add(createOrbitLine(p.r, 0x64709e, 0.24));
      const pGroup = new THREE.Group();
      const pTex = createPlanetTextures(p.kind, maxAnisotropy);
      const body = new THREE.Mesh(
        new THREE.SphereGeometry(p.size, 24, 18),
        new THREE.MeshStandardMaterial({
          map: pTex.map,
          roughness: 0.76,
          metalness: 0.04,
        })
      );
      pGroup.add(body);
      if (p.ring) {
        const rings = new THREE.Mesh(
          createRadialRingGeo(p.size * 1.35, p.size * 2.45, 64),
          new THREE.MeshBasicMaterial({
            map: saturnRingTex,
            transparent: true,
            side: THREE.DoubleSide,
            depthWrite: false,
          })
        );
        rings.rotation.z = THREE.MathUtils.degToRad(26.7);
        pGroup.add(rings);
      }
      root.add(pGroup);
      orbiters.push({ group: pGroup, radius: p.r, speed: p.speed, phase: p.phase });
      spinTargets.push({ obj: body, speed: 0.5 });
    }
  }

  let simTime = 0;

  const update = (dt: number, _elapsed: number, playing: boolean) => {
    if (playing) {
      simTime += dt;
    }

    for (const target of spinTargets) {
      if (!playing) continue;
      if (target.axis === 'x') {
        target.obj.rotation.x += dt * target.speed;
      } else if (target.axis === 'z') {
        target.obj.rotation.z += dt * target.speed;
      } else {
        target.obj.rotation.y += dt * target.speed;
      }
    }

    for (const orb of orbiters) {
      const angle = orb.phase + simTime * orb.speed;
      const e = orb.eccentricity ?? 0;
      const b = orb.radius * Math.sqrt(Math.max(0.1, 1 - e * e));
      const c = orb.radius * e;
      const inc = orb.inclination ?? 0;
      const lx = Math.cos(angle) * orb.radius - c;
      const lz = Math.sin(angle) * b;
      orb.group.position.set(lx * Math.cos(inc), lx * Math.sin(inc), lz);
    }

    for (const pulse of pulseTargets) {
      const s = pulse.base + Math.sin(simTime * pulse.speed) * pulse.amp;
      if (pulse.obj instanceof THREE.Sprite) {
        pulse.obj.scale.set(s, s, 1);
      } else {
        pulse.obj.scale.setScalar(s);
      }
    }
  };

  const dispose = () => {
    const disposedGeos = new Set<THREE.BufferGeometry>();
    const disposedMats = new Set<THREE.Material>();
    const disposedTex = new Set<THREE.Texture>();

    root.traverse((obj) => {
      if (
        obj instanceof THREE.Mesh ||
        obj instanceof THREE.Line ||
        obj instanceof THREE.Points ||
        obj instanceof THREE.Sprite
      ) {
        if ('geometry' in obj && obj.geometry && !disposedGeos.has(obj.geometry)) {
          disposedGeos.add(obj.geometry);
          obj.geometry.dispose();
        }
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const mat of mats) {
          if (!mat || disposedMats.has(mat)) continue;
          disposedMats.add(mat);
          for (const value of Object.values(mat)) {
            if (value instanceof THREE.Texture && !disposedTex.has(value)) {
              disposedTex.add(value);
              value.dispose();
            }
          }
          mat.dispose();
        }
      }
    });
  };

  // Position all orbiting bodies on initial frame before first render
  update(0, 0, false);

  return {
    root,
    defaultCameraPos,
    equatorialCameraPos,
    polarCameraPos,
    defaultTarget,
    minDistance,
    maxDistance,
    update,
    dispose,
  };
}
