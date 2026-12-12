import * as THREE from 'three';
import type { SceneId } from '@/lib/types';
import {
  createAccretionDiskTexture,
  createPlanetTextures,
  createSaturnRingTexture,
  createStarSurfaceTexture,
} from './textures';

export interface AnimatedOrbiter {
  group: THREE.Object3D;
  radius: number;
  eccentricity?: number;
  inclination?: number;
  speed: number;
  phase: number;
  spinSpeed?: number;
  spinTarget?: THREE.Object3D;
}

export interface BuiltSceneRig {
  root: THREE.Group;
  orbitLinesGroup: THREE.Group;
  interactables: THREE.Object3D[];
  focusAnchors: Map<string, { target: THREE.Object3D; viewDistance: number }>;
  defaultCameraPos: THREE.Vector3;
  defaultCameraTarget: THREE.Vector3;
  update: (dt: number, elapsed: number, timeScale: number) => void;
  dispose: () => void;
}

function createOrbitRingLine(
  radius: number,
  color: number,
  opacity: number,
  eccentricity = 0,
  inclination = 0
): THREE.LineLoop {
  const segments = 128;
  const positions = new Float32Array(segments * 3);
  const b = radius * Math.sqrt(1 - eccentricity * eccentricity);
  for (let i = 0; i < segments; i++) {
    const theta = (i / segments) * Math.PI * 2;
    const x = radius * (Math.cos(theta) - eccentricity);
    const z = b * Math.sin(theta);
    positions[i * 3] = x;
    positions[i * 3 + 1] = 0;
    positions[i * 3 + 2] = z;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.LineBasicMaterial({
    color,
    transparent: true,
    opacity,
  });
  const loop = new THREE.LineLoop(geo, mat);
  loop.rotation.x = inclination;
  return loop;
}

function createRadialRingGeometry(innerRadius: number, outerRadius: number, segments = 96): THREE.RingGeometry {
  const geo = new THREE.RingGeometry(innerRadius, outerRadius, segments);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  const v3 = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v3.fromBufferAttribute(pos, i);
    const r = v3.length();
    const u = (r - innerRadius) / (outerRadius - innerRadius);
    uv.setXY(i, u, 0.5);
  }
  geo.rotateX(-Math.PI / 2);
  return geo;
}

/**
 * Builds a composite 9-part Cassini-class robotic orbiter (THREE.Group)
 * with varied metalness/roughness across gold foil, white ceramic dish, and matte graphite trusses.
 */
function buildCassiniProbeGroup(): THREE.Group {
  const probe = new THREE.Group();
  probe.userData.objectId = 'cassini-probe';

  const goldFoilMat = new THREE.MeshStandardMaterial({
    color: 0xd9a441,
    metalness: 0.88,
    roughness: 0.28,
  });
  const dishCeramicMat = new THREE.MeshStandardMaterial({
    color: 0xeef1fa,
    metalness: 0.12,
    roughness: 0.62,
    side: THREE.DoubleSide,
  });
  const darkCarbonMat = new THREE.MeshStandardMaterial({
    color: 0x262b3d,
    metalness: 0.45,
    roughness: 0.72,
  });
  const titaniumMat = new THREE.MeshStandardMaterial({
    color: 0x9aa4bd,
    metalness: 0.82,
    roughness: 0.25,
  });

  // 1. Parabolic High-Gain Dish (LatheGeometry)
  const dishPoints: THREE.Vector2[] = [];
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    dishPoints.push(new THREE.Vector2(t * 0.58, t * t * 0.18));
  }
  const dish = new THREE.Mesh(new THREE.LatheGeometry(dishPoints, 28), dishCeramicMat);
  dish.position.y = 0.44;
  dish.userData.objectId = 'cassini-probe';
  probe.add(dish);

  // 2. Dish Feed Horn Tripod + Receiver Tip
  const feedStem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.04, 0.34, 12), titaniumMat);
  feedStem.position.y = 0.62;
  probe.add(feedStem);

  const feedCap = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.05, 0.07, 16), darkCarbonMat);
  feedCap.position.y = 0.78;
  probe.add(feedCap);

  // 3. Upper Gold-Foil Avionics Bus (12-sided cylinder)
  const upperBus = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.36, 12), goldFoilMat);
  upperBus.position.y = 0.22;
  upperBus.userData.objectId = 'cassini-probe';
  probe.add(upperBus);

  // 4. Lower Propulsion Module
  const lowerBus = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.38, 12), darkCarbonMat);
  lowerBus.position.y = -0.15;
  lowerBus.userData.objectId = 'cassini-probe';
  probe.add(lowerBus);

  // 5. Twin Main Engine Nozzles
  for (const xOff of [-0.1, 0.1]) {
    const nozzle = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.16, 14, 1, true), titaniumMat);
    nozzle.position.set(xOff, -0.4, 0);
    probe.add(nozzle);
  }

  // 6. Three Radioisotope Thermoelectric Generators (RTGs) mounted radially
  for (let i = 0; i < 3; i++) {
    const angle = (i / 3) * Math.PI * 2 + 0.4;
    const rtg = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.34, 10), darkCarbonMat);
    rtg.position.set(Math.cos(angle) * 0.36, -0.16, Math.sin(angle) * 0.36);
    rtg.rotation.z = Math.cos(angle) * 0.55;
    rtg.rotation.x = -Math.sin(angle) * 0.55;
    probe.add(rtg);
  }

  // 7. Optical Remote Sensing Pallet (Camera / Spectrometer block)
  const sensorBlock = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.2), titaniumMat);
  sensorBlock.position.set(0.38, 0.18, 0.06);
  probe.add(sensorBlock);

  const lensRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.05, 0.015, 8, 16),
    new THREE.MeshStandardMaterial({ color: 0x50c6e8, emissive: 0x50c6e8, emissiveIntensity: 0.6 })
  );
  lensRing.position.set(0.51, 0.18, 0.06);
  lensRing.rotation.y = Math.PI / 2;
  probe.add(lensRing);

  // 8. Long Magnetometer Boom (TubeGeometry)
  const boomCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.3, 0.12, 0),
    new THREE.Vector3(-0.95, 0.24, 0.12),
    new THREE.Vector3(-1.55, 0.36, 0.22),
  ]);
  const boom = new THREE.Mesh(new THREE.TubeGeometry(boomCurve, 12, 0.018, 6, false), titaniumMat);
  probe.add(boom);

  // 9. Magnetometer Tip Sensor
  const magTip = new THREE.Mesh(new THREE.OctahedronGeometry(0.055, 0), goldFoilMat);
  magTip.position.set(-1.55, 0.36, 0.22);
  probe.add(magTip);

  return probe;
}

/**
 * Creates an InstancedMesh deep-space starfield with subtle OBAFGKM spectral color variation.
 */
export function createStarfieldInstancedMesh(count = 850): THREE.InstancedMesh {
  const geo = new THREE.OctahedronGeometry(0.14, 0);
  const mat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const mesh = new THREE.InstancedMesh(geo, mat, count);
  mesh.frustumCulled = false;

  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  const palette = [0xcad8f5, 0xe8e8f8, 0xf2d9b1, 0x9fc2f5, 0xd4c8f0];

  const rand = (seed: number) => {
    const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
    return x - Math.floor(x);
  };

  for (let i = 0; i < count; i++) {
    const u = rand(i * 3.17 + 1.1) * 2 - 1;
    const phi = rand(i * 7.31 + 2.9) * Math.PI * 2;
    const sinTheta = Math.sqrt(Math.max(0, 1 - u * u));
    const dist = 96 + rand(i * 11.43 + 5.7) * 70;

    dummy.position.set(
      dist * sinTheta * Math.cos(phi),
      dist * u,
      dist * sinTheta * Math.sin(phi)
    );
    const scale = 0.45 + rand(i * 5.91 + 0.7) * 1.1;
    dummy.scale.setScalar(scale);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);

    color.setHex(palette[i % palette.length]);
    mesh.setColorAt(i, color);
  }
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.computeBoundingSphere();
  return mesh;
}

export function buildCelestialScene(sceneId: SceneId, maxAnisotropy: number): BuiltSceneRig {
  const root = new THREE.Group();
  const orbitLinesGroup = new THREE.Group();
  root.add(orbitLinesGroup);

  const interactables: THREE.Object3D[] = [];
  const focusAnchors = new Map<string, { target: THREE.Object3D; viewDistance: number }>();
  const orbiters: AnimatedOrbiter[] = [];
  const spinTargets: Array<{ obj: THREE.Object3D; speed: number; axis?: 'x' | 'y' | 'z' }> = [];

  const registerInteractable = (
    objectId: string,
    targetGroup: THREE.Object3D,
    viewDistance: number,
    hitRadius: number
  ) => {
    focusAnchors.set(objectId, { target: targetGroup, viewDistance });
    // Invisible simplified raycast proxy sphere for smooth picking
    const proxy = new THREE.Mesh(
      new THREE.SphereGeometry(hitRadius, 10, 10),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    proxy.userData.objectId = objectId;
    targetGroup.add(proxy);
    interactables.push(proxy);
  };

  let defaultCameraPos = new THREE.Vector3(0, 16, 30);
  let defaultCameraTarget = new THREE.Vector3(0, 0, 0);

  if (sceneId === 'solar-system') {
    defaultCameraPos = new THREE.Vector3(0, 18, 32);

    // 1. Composite Sun (Photosphere + Inner Corona + Solar Prominence Loops)
    const sunGroup = new THREE.Group();
    const sunTex = createStarSurfaceTexture(['#D96B27', '#F2A93B', '#FFF0B8'], 3, maxAnisotropy);
    const sunCore = new THREE.Mesh(
      new THREE.SphereGeometry(2.6, 32, 24),
      new THREE.MeshStandardMaterial({
        map: sunTex,
        emissive: new THREE.Color('#E88B2E'),
        emissiveMap: sunTex,
        emissiveIntensity: 1.35,
        roughness: 0.4,
      })
    );
    sunGroup.add(sunCore);

    const corona = new THREE.Mesh(
      new THREE.SphereGeometry(3.05, 24, 18),
      new THREE.MeshBasicMaterial({
        color: 0xf5b85c,
        transparent: true,
        opacity: 0.16,
        depthWrite: false,
      })
    );
    sunGroup.add(corona);

    // Prominence arcs
    for (let i = 0; i < 3; i++) {
      const arc = new THREE.Mesh(
        new THREE.TorusGeometry(0.65, 0.035, 8, 24, Math.PI),
        new THREE.MeshBasicMaterial({ color: 0xffb35c, transparent: true, opacity: 0.65 })
      );
      arc.position.set(Math.cos(i * 2.1) * 2.55, (i - 1) * 0.5, Math.sin(i * 2.1) * 2.55);
      arc.rotation.y = -i * 2.1;
      sunGroup.add(arc);
    }

    root.add(sunGroup);
    spinTargets.push({ obj: sunGroup, speed: 0.12 });
    registerInteractable('sun', sunGroup, 9.5, 3.1);

    // Planets configuration (compressed logarithmic radii/spacing for clear simultaneous observation)
    const planetDefs: Array<{
      id?: string;
      kind: 'mercury' | 'venus' | 'earth' | 'mars' | 'jupiter' | 'saturn' | 'uranus' | 'neptune';
      orbitR: number;
      radius: number;
      speed: number;
      phase: number;
      tilt: number;
      ecc?: number;
      hasRings?: boolean;
      hasMoon?: boolean;
      moonsCount?: number;
    }> = [
      { id: 'mercury', kind: 'mercury', orbitR: 5.2, radius: 0.42, speed: 0.95, phase: 0.6, tilt: 0.03, ecc: 0.2 },
      { kind: 'venus', orbitR: 7.4, radius: 0.68, speed: 0.68, phase: 2.1, tilt: 0.05 },
      { id: 'earth', kind: 'earth', orbitR: 10.2, radius: 0.78, speed: 0.5, phase: 0.9, tilt: 0.41, hasMoon: true },
      { id: 'mars', kind: 'mars', orbitR: 13.0, radius: 0.55, speed: 0.38, phase: 3.9, tilt: 0.44 },
      { id: 'jupiter', kind: 'jupiter', orbitR: 18.6, radius: 1.75, speed: 0.2, phase: 5.3, tilt: 0.05, moonsCount: 3 },
      { kind: 'saturn', orbitR: 23.8, radius: 1.45, speed: 0.14, phase: 1.7, tilt: 0.46, hasRings: true },
      { kind: 'uranus', orbitR: 28.4, radius: 0.98, speed: 0.1, phase: 4.5, tilt: 1.2 },
      { kind: 'neptune', orbitR: 32.4, radius: 0.94, speed: 0.08, phase: 2.9, tilt: 0.49 },
    ];

    const saturnRingTex = createSaturnRingTexture(maxAnisotropy);

    for (const def of planetDefs) {
      const orbitLine = createOrbitRingLine(
        def.orbitR,
        def.id === 'earth' ? 0x50c6e8 : 0x5d648c,
        def.id === 'earth' ? 0.42 : 0.2,
        def.ecc ?? 0
      );
      orbitLinesGroup.add(orbitLine);

      const pGroup = new THREE.Group();
      const texSet = createPlanetTextures(def.kind, maxAnisotropy);
      const body = new THREE.Mesh(
        new THREE.SphereGeometry(def.radius, 28, 22),
        new THREE.MeshStandardMaterial({
          color: 0xffffff,
          map: texSet.map,
          bumpMap: texSet.bumpMap,
          bumpScale: 0.04,
          roughness: def.kind === 'earth' ? 0.55 : 0.82,
          metalness: 0.04,
        })
      );
      body.rotation.z = def.tilt;
      pGroup.add(body);

      if (def.hasMoon) {
        // Earth atmosphere rim + orbiting Moon
        const atmo = new THREE.Mesh(
          new THREE.SphereGeometry(def.radius * 1.07, 22, 16),
          new THREE.MeshBasicMaterial({
            color: 0x50c6e8,
            transparent: true,
            opacity: 0.18,
            depthWrite: false,
          })
        );
        pGroup.add(atmo);

        const moonPivot = new THREE.Group();
        const moon = new THREE.Mesh(
          new THREE.SphereGeometry(0.2, 14, 12),
          new THREE.MeshStandardMaterial({ color: 0xbac0cf, roughness: 0.92, metalness: 0.02 })
        );
        moon.position.set(1.55, 0.1, 0);
        moonPivot.add(moon);
        pGroup.add(moonPivot);
        spinTargets.push({ obj: moonPivot, speed: 1.6 });
      }

      if (def.moonsCount) {
        const jMoons = new THREE.Group();
        for (let m = 0; m < def.moonsCount; m++) {
          const moon = new THREE.Mesh(
            new THREE.SphereGeometry(0.14 + m * 0.03, 12, 10),
            new THREE.MeshStandardMaterial({ color: m === 0 ? 0xe5c068 : 0xc8d2e0, roughness: 0.85 })
          );
          const angle = m * 2.2;
          const dist = def.radius + 0.75 + m * 0.52;
          moon.position.set(Math.cos(angle) * dist, (m - 1) * 0.08, Math.sin(angle) * dist);
          jMoons.add(moon);
        }
        pGroup.add(jMoons);
        spinTargets.push({ obj: jMoons, speed: 0.9 });
      }

      if (def.hasRings) {
        const ring = new THREE.Mesh(
          createRadialRingGeometry(def.radius * 1.32, def.radius * 2.35, 72),
          new THREE.MeshStandardMaterial({
            map: saturnRingTex,
            transparent: true,
            side: THREE.DoubleSide,
            roughness: 0.65,
            depthWrite: false,
          })
        );
        ring.rotation.z = def.tilt;
        pGroup.add(ring);
      }

      root.add(pGroup);
      orbiters.push({
        group: pGroup,
        radius: def.orbitR,
        eccentricity: def.ecc ?? 0,
        speed: def.speed,
        phase: def.phase,
        spinSpeed: 0.6,
        spinTarget: body,
      });

      if (def.id) {
        registerInteractable(def.id, pGroup, Math.max(4.5, def.radius * 4.2), Math.max(1.1, def.radius * 1.45));
      }
    }

    // Main Asteroid Belt (InstancedMesh — 220 rocky asteroids between Mars & Jupiter)
    const beltCount = 220;
    const astGeo = new THREE.DodecahedronGeometry(0.11, 0);
    const astMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, metalness: 0.12 });
    const beltMesh = new THREE.InstancedMesh(astGeo, astMat, beltCount);
    beltMesh.frustumCulled = false;
    const dummy = new THREE.Object3D();
    const tint = new THREE.Color();
    for (let i = 0; i < beltCount; i++) {
      const angle = (i / beltCount) * Math.PI * 2 + (i % 7) * 0.03;
      const r = 14.9 + ((i * 37) % 100) / 100 * 1.85;
      const y = (((i * 29) % 100) / 100 - 0.5) * 0.85;
      dummy.position.set(Math.cos(angle) * r, y, Math.sin(angle) * r);
      dummy.rotation.set(i * 0.4, i * 0.7, i * 0.2);
      const s = 0.65 + ((i * 19) % 10) * 0.1;
      dummy.scale.set(s, s * 0.8, s * 1.15);
      dummy.updateMatrix();
      beltMesh.setMatrixAt(i, dummy.matrix);
      tint.setHSL(0.08, 0.14, 0.36 + ((i * 13) % 10) * 0.03);
      beltMesh.setColorAt(i, tint);
    }
    beltMesh.instanceMatrix.needsUpdate = true;
    if (beltMesh.instanceColor) beltMesh.instanceColor.needsUpdate = true;
    beltMesh.computeBoundingSphere();
    root.add(beltMesh);
    spinTargets.push({ obj: beltMesh, speed: 0.05 });
  } else if (sceneId === 'saturn-rings') {
    defaultCameraPos = new THREE.Vector3(10.5, 6.2, 13.5);

    // 1. Oblate Banded Saturn + Atmospheric Rim + Multi-Zone Ring Plane
    const saturnGroup = new THREE.Group();
    saturnGroup.rotation.z = THREE.MathUtils.degToRad(26.73);

    const saturnTex = createPlanetTextures('saturn', maxAnisotropy);
    const saturnBody = new THREE.Mesh(
      new THREE.SphereGeometry(3.5, 40, 28),
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: saturnTex.map,
        bumpMap: saturnTex.bumpMap,
        bumpScale: 0.025,
        roughness: 0.78,
        metalness: 0.03,
      })
    );
    // Real oblateness (~0.902 polar/equatorial ratio)
    saturnBody.scale.set(1, 0.902, 1);
    saturnGroup.add(saturnBody);

    const hazeShell = new THREE.Mesh(
      new THREE.SphereGeometry(3.62, 32, 22),
      new THREE.MeshBasicMaterial({
        color: 0xe5c27a,
        transparent: true,
        opacity: 0.1,
        depthWrite: false,
      })
    );
    hazeShell.scale.set(1, 0.902, 1);
    saturnGroup.add(hazeShell);

    const ringTex = createSaturnRingTexture(maxAnisotropy);
    const mainRings = new THREE.Mesh(
      createRadialRingGeometry(4.4, 8.6, 128),
      new THREE.MeshStandardMaterial({
        map: ringTex,
        transparent: true,
        side: THREE.DoubleSide,
        roughness: 0.62,
        metalness: 0.08,
        depthWrite: false,
      })
    );
    saturnGroup.add(mainRings);
    root.add(saturnGroup);
    spinTargets.push({ obj: saturnBody, speed: 0.25 });
    registerInteractable('saturn-detail', saturnGroup, 15.5, 4.0);

    // 2. Enceladus (Icy Ocean Moon + South-Polar Cryovolcanic Plume)
    const enceladusGroup = new THREE.Group();
    const encTex = createPlanetTextures('enceladus', maxAnisotropy);
    const encBody = new THREE.Mesh(
      new THREE.SphereGeometry(0.65, 24, 18),
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: encTex.map,
        bumpMap: encTex.bumpMap,
        bumpScale: 0.05,
        roughness: 0.42,
        metalness: 0.05,
      })
    );
    enceladusGroup.add(encBody);

    const plume = new THREE.Mesh(
      new THREE.ConeGeometry(0.32, 1.15, 16, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0x50c6e8,
        transparent: true,
        opacity: 0.34,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    plume.position.set(0, -1.1, 0);
    enceladusGroup.add(plume);
    root.add(enceladusGroup);

    const encOrbit = createOrbitRingLine(10.8, 0x50c6e8, 0.3, 0, THREE.MathUtils.degToRad(26.73));
    orbitLinesGroup.add(encOrbit);
    orbiters.push({
      group: enceladusGroup,
      radius: 10.8,
      inclination: THREE.MathUtils.degToRad(26.73),
      speed: 0.28,
      phase: 0.55,
      spinSpeed: 0.5,
      spinTarget: encBody,
    });
    registerInteractable('enceladus', enceladusGroup, 5.0, 1.2);

    // 3. Composite 9-Part Cassini-Class Spacecraft Probe orbiting in polar inclination
    const probeGroup = buildCassiniProbeGroup();
    probeGroup.scale.setScalar(1.35);
    root.add(probeGroup);

    const probeOrbit = createOrbitRingLine(9.8, 0xe5a952, 0.35, 0.14, THREE.MathUtils.degToRad(62));
    orbitLinesGroup.add(probeOrbit);
    orbiters.push({
      group: probeGroup,
      radius: 9.8,
      eccentricity: 0.14,
      inclination: THREE.MathUtils.degToRad(62),
      speed: 0.34,
      phase: 1.15,
    });
    registerInteractable('cassini-probe', probeGroup, 4.8, 1.4);
  } else if (sceneId === 'sagittarius-a') {
    defaultCameraPos = new THREE.Vector3(0, 7.5, 19.5);

    // 1. Sagittarius A* Composite Relativistic Assembly
    const bhGroup = new THREE.Group();

    // Event Horizon Shadow Sphere (pitch black light absorber)
    const horizon = new THREE.Mesh(
      new THREE.SphereGeometry(2.35, 36, 28),
      new THREE.MeshBasicMaterial({ color: 0x020308 })
    );
    bhGroup.add(horizon);

    // Bright Inner Photon Ring
    const photonRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.55, 0.085, 16, 80),
      new THREE.MeshBasicMaterial({ color: 0xffe4aa })
    );
    bhGroup.add(photonRing);

    // Secondary Gravitationally Lensed Einstein Halo (warped light bending over and under shadow)
    const lensedHaloUpper = new THREE.Mesh(
      new THREE.TorusGeometry(2.75, 0.16, 16, 80),
      new THREE.MeshBasicMaterial({
        color: 0xe59842,
        transparent: true,
        opacity: 0.48,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    bhGroup.add(lensedHaloUpper);

    const lensedHaloOuter = new THREE.Mesh(
      new THREE.TorusGeometry(3.25, 0.24, 14, 80),
      new THREE.MeshBasicMaterial({
        color: 0x50c6e8,
        transparent: true,
        opacity: 0.18,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    bhGroup.add(lensedHaloOuter);

    // Rotating Accretion Disk (Main Equatorial Plasma Sheet + Subtle Tilted Counter-Layer)
    const diskTex = createAccretionDiskTexture(maxAnisotropy);
    const mainDisk = new THREE.Mesh(
      new THREE.PlaneGeometry(18.5, 18.5),
      new THREE.MeshBasicMaterial({
        map: diskTex,
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    mainDisk.rotation.x = -Math.PI / 2 + 0.16;
    bhGroup.add(mainDisk);
    spinTargets.push({ obj: mainDisk, speed: 0.55, axis: 'z' });

    const secondaryPlasma = new THREE.Mesh(
      new THREE.PlaneGeometry(14.5, 14.5),
      new THREE.MeshBasicMaterial({
        map: diskTex,
        transparent: true,
        opacity: 0.52,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    secondaryPlasma.rotation.x = -Math.PI / 2 + 0.16;
    secondaryPlasma.rotation.z = 1.4;
    secondaryPlasma.position.y = 0.08;
    bhGroup.add(secondaryPlasma);
    spinTargets.push({ obj: secondaryPlasma, speed: 0.85, axis: 'z' });

    // Subtle Collimated Relativistic Polar Jets
    for (const dir of [-1, 1]) {
      const jet = new THREE.Mesh(
        new THREE.ConeGeometry(0.42, 7.2, 20, 1, true),
        new THREE.MeshBasicMaterial({
          color: 0x6d4aff,
          transparent: true,
          opacity: 0.11,
          side: THREE.DoubleSide,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      jet.position.y = dir * 5.2;
      if (dir === 1) jet.rotation.x = Math.PI;
      bhGroup.add(jet);
    }

    root.add(bhGroup);
    registerInteractable('sgr-a-star', bhGroup, 16.5, 3.4);

    // 2. Star S2 (S0-2) on its high-eccentricity relativistic orbit around Sgr A*
    const s2Group = new THREE.Group();
    const s2Core = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 20, 16),
      new THREE.MeshBasicMaterial({ color: 0xb8e6ff })
    );
    const s2Halo = new THREE.Mesh(
      new THREE.SphereGeometry(0.75, 16, 12),
      new THREE.MeshBasicMaterial({
        color: 0x50c6e8,
        transparent: true,
        opacity: 0.35,
        depthWrite: false,
      })
    );
    s2Group.add(s2Core, s2Halo);
    root.add(s2Group);

    const s2Orbit = createOrbitRingLine(11.5, 0x50c6e8, 0.55, 0.68, 0.38);
    orbitLinesGroup.add(s2Orbit);
    orbiters.push({
      group: s2Group,
      radius: 11.5,
      eccentricity: 0.68,
      inclination: 0.38,
      speed: 0.42,
      phase: 0.35,
    });
    registerInteractable('star-s2', s2Group, 6.0, 1.2);
  } else if (sceneId === 'trappist-1') {
    defaultCameraPos = new THREE.Vector3(0, 13.5, 20.5);

    // 1. TRAPPIST-1 Ultra-Cool M8V Red Dwarf
    const hostGroup = new THREE.Group();
    const dwarfTex = createStarSurfaceTexture(['#7B1D1A', '#C9442D', '#F28F4A'], 19, maxAnisotropy);
    const dwarfCore = new THREE.Mesh(
      new THREE.SphereGeometry(2.1, 32, 24),
      new THREE.MeshStandardMaterial({
        map: dwarfTex,
        emissive: new THREE.Color('#C43A24'),
        emissiveMap: dwarfTex,
        emissiveIntensity: 1.4,
        roughness: 0.5,
      })
    );
    const dwarfCorona = new THREE.Mesh(
      new THREE.SphereGeometry(2.55, 24, 18),
      new THREE.MeshBasicMaterial({
        color: 0xd95638,
        transparent: true,
        opacity: 0.18,
        depthWrite: false,
      })
    );
    hostGroup.add(dwarfCore, dwarfCorona);
    root.add(hostGroup);
    spinTargets.push({ obj: hostGroup, speed: 0.2 });
    registerInteractable('trappist-1-host', hostGroup, 8.5, 2.6);

    // Conservative Habitable Zone Annulus (covering planets e, f, g)
    const hzRing = new THREE.Mesh(
      createRadialRingGeometry(8.1, 13.8, 96),
      new THREE.MeshBasicMaterial({
        color: 0x50c6e8,
        transparent: true,
        opacity: 0.11,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    hzRing.position.y = -0.04;
    orbitLinesGroup.add(hzRing);

    // All 7 confirmed TRAPPIST-1 worlds (b through h) in proportional spacing
    const trappistPlanets = [
      { code: 'b', orbitR: 4.1, r: 0.42, speed: 1.45, color: 0xc87d65, phase: 0.4 },
      { code: 'c', orbitR: 5.5, r: 0.41, speed: 1.05, color: 0xb98d73, phase: 1.8 },
      { code: 'd', orbitR: 7.2, r: 0.34, speed: 0.78, color: 0x9aa4b5, phase: 3.1 },
      { id: 'trappist-1e', code: 'e', orbitR: 9.2, r: 0.44, speed: 0.58, color: 0x50c6e8, phase: 0.85, highlight: true },
      { code: 'f', orbitR: 11.4, r: 0.46, speed: 0.42, color: 0x67a7c2, phase: 4.3 },
      { code: 'g', orbitR: 13.4, r: 0.5, speed: 0.33, color: 0x7a96c4, phase: 2.5 },
      { code: 'h', orbitR: 16.0, r: 0.32, speed: 0.24, color: 0x8e95b0, phase: 5.2 },
    ];

    const trappistETex = createPlanetTextures('trappist-e', maxAnisotropy);
    const rockyTex = createPlanetTextures('mercury', maxAnisotropy);

    for (const tp of trappistPlanets) {
      orbitLinesGroup.add(
        createOrbitRingLine(tp.orbitR, tp.highlight ? 0x50c6e8 : 0x5d648c, tp.highlight ? 0.65 : 0.24)
      );
      const pGroup = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.SphereGeometry(tp.r, 24, 18),
        new THREE.MeshStandardMaterial({
          color: tp.highlight ? 0xffffff : tp.color,
          map: tp.highlight ? trappistETex.map : rockyTex.map,
          bumpMap: tp.highlight ? trappistETex.bumpMap : rockyTex.bumpMap,
          bumpScale: 0.03,
          roughness: tp.highlight ? 0.52 : 0.85,
        })
      );
      pGroup.add(body);

      if (tp.highlight) {
        const atmo = new THREE.Mesh(
          new THREE.SphereGeometry(tp.r * 1.15, 20, 14),
          new THREE.MeshBasicMaterial({
            color: 0x50c6e8,
            transparent: true,
            opacity: 0.26,
            depthWrite: false,
          })
        );
        pGroup.add(atmo);
      }

      root.add(pGroup);
      orbiters.push({
        group: pGroup,
        radius: tp.orbitR,
        speed: tp.speed,
        phase: tp.phase,
        spinSpeed: 0.4,
        spinTarget: body,
      });
      if (tp.id) {
        registerInteractable(tp.id, pGroup, 4.5, 1.15);
      }
    }
  } else if (sceneId === 'crab-pulsar') {
    defaultCameraPos = new THREE.Vector3(0, 7.5, 19.0);

    // 1. Composite Crab Pulsar (Neutron Star + Dipole Magnetic Field + Twin Beams + Wind Torus + Filament Shell)
    const pulsarSystem = new THREE.Group();

    const rotor = new THREE.Group();
    rotor.rotation.z = THREE.MathUtils.degToRad(34); // Magnetic dipole obliquity

    // Neutron Star Core
    const nsCore = new THREE.Mesh(
      new THREE.SphereGeometry(0.95, 28, 22),
      new THREE.MeshStandardMaterial({
        color: 0xeaf4ff,
        emissive: new THREE.Color('#83d4ff'),
        emissiveIntensity: 1.9,
        roughness: 0.15,
      })
    );
    rotor.add(nsCore);

    // Twin Relativistic Synchrotron Beams
    for (const dir of [-1, 1]) {
      const beam = new THREE.Mesh(
        new THREE.ConeGeometry(1.1, 11.5, 24, 1, true),
        new THREE.MeshBasicMaterial({
          color: 0x50c6e8,
          transparent: true,
          opacity: 0.36,
          side: THREE.DoubleSide,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      beam.position.y = dir * 6.2;
      if (dir === 1) beam.rotation.x = Math.PI;
      rotor.add(beam);
    }

    // 6 Magnetic Dipole Field Loops (TubeGeometry)
    const dipoleMat = new THREE.MeshBasicMaterial({
      color: 0xa78bfa,
      transparent: true,
      opacity: 0.42,
    });
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const pts: THREE.Vector3[] = [];
      for (let s = 0; s <= 16; s++) {
        const theta = (s / 16) * Math.PI;
        const r = 4.2 * Math.sin(theta) * Math.sin(theta);
        pts.push(
          new THREE.Vector3(
            r * Math.sin(theta) * Math.cos(angle),
            r * Math.cos(theta),
            r * Math.sin(theta) * Math.sin(angle)
          )
        );
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      const loop = new THREE.Mesh(new THREE.TubeGeometry(curve, 20, 0.032, 6, false), dipoleMat);
      rotor.add(loop);
    }

    pulsarSystem.add(rotor);
    spinTargets.push({ obj: rotor, speed: 2.2 });

    // Equatorial Pulsar Wind Nebula Torus (Chandra X-ray ring structure)
    const windTorus = new THREE.Mesh(
      new THREE.TorusGeometry(4.4, 0.55, 16, 64),
      new THREE.MeshBasicMaterial({
        color: 0x6d4aff,
        transparent: true,
        opacity: 0.24,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    windTorus.rotation.x = Math.PI / 2 - 0.35;
    pulsarSystem.add(windTorus);

    // Expanding Supernova Filamentary Ejecta (InstancedMesh — 180 warm amber & cyan filaments)
    const filCount = 180;
    const filGeo = new THREE.OctahedronGeometry(0.28, 0);
    const filMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.45,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const filMesh = new THREE.InstancedMesh(filGeo, filMat, filCount);
    filMesh.frustumCulled = false;
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    for (let i = 0; i < filCount; i++) {
      const u = ((i * 0.6180339) % 1) * 2 - 1;
      const phi = i * 2.39996;
      const sinT = Math.sqrt(Math.max(0, 1 - u * u));
      const r = 6.2 + ((i * 23) % 100) / 100 * 3.8;
      dummy.position.set(r * sinT * Math.cos(phi), r * u * 0.82, r * sinT * Math.sin(phi));
      dummy.rotation.set(i * 0.5, i * 0.9, i * 0.2);
      dummy.scale.set(0.45 + (i % 5) * 0.25, 1.8 + (i % 4) * 0.5, 0.45);
      dummy.updateMatrix();
      filMesh.setMatrixAt(i, dummy.matrix);
      color.setHex(i % 3 === 0 ? 0x50c6e8 : i % 3 === 1 ? 0xe59442 : 0xa78bfa);
      filMesh.setColorAt(i, color);
    }
    filMesh.instanceMatrix.needsUpdate = true;
    if (filMesh.instanceColor) filMesh.instanceColor.needsUpdate = true;
    filMesh.computeBoundingSphere();
    pulsarSystem.add(filMesh);
    spinTargets.push({ obj: filMesh, speed: 0.08 });

    root.add(pulsarSystem);
    registerInteractable('crab-neutron-star', pulsarSystem, 15.5, 3.2);
  }

  // Reusable scratch vector outside render loop (zero GC)
  const _pos = new THREE.Vector3();

  const positionOrbiters = (elapsed: number) => {
    for (const orb of orbiters) {
      const theta = orb.phase + elapsed * orb.speed;
      const e = orb.eccentricity ?? 0;
      const b = orb.radius * Math.sqrt(1 - e * e);
      const x = orb.radius * (Math.cos(theta) - e);
      const z = b * Math.sin(theta);
      if (orb.inclination) {
        const cosI = Math.cos(orb.inclination);
        const sinI = Math.sin(orb.inclination);
        _pos.set(x, -z * sinI, z * cosI);
      } else {
        _pos.set(x, 0, z);
      }
      orb.group.position.copy(_pos);
    }
  };

  // Place initial positions cleanly at t = 0
  positionOrbiters(0);

  let simTime = 0;

  return {
    root,
    orbitLinesGroup,
    interactables,
    focusAnchors,
    defaultCameraPos,
    defaultCameraTarget,
    update: (dt: number, _elapsed: number, timeScale: number) => {
      simTime += dt * timeScale;
      positionOrbiters(simTime);

      for (const orb of orbiters) {
        if (orb.spinTarget && orb.spinSpeed) {
          orb.spinTarget.rotation.y += dt * orb.spinSpeed * Math.max(0.25, timeScale);
        }
      }
      for (const st of spinTargets) {
        const step = dt * st.speed * Math.max(0.25, timeScale);
        if (st.axis === 'z') st.obj.rotation.z += step;
        else if (st.axis === 'x') st.obj.rotation.x += step;
        else st.obj.rotation.y += step;
      }
    },
    dispose: () => {
      root.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.LineLoop) {
          obj.geometry?.dispose();
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          for (const mat of mats) {
            if (!mat) continue;
            if ('map' in mat && mat.map instanceof THREE.Texture) mat.map.dispose();
            if ('bumpMap' in mat && mat.bumpMap instanceof THREE.Texture) mat.bumpMap.dispose();
            if ('emissiveMap' in mat && mat.emissiveMap instanceof THREE.Texture) mat.emissiveMap.dispose();
            mat.dispose();
          }
        }
      });
    },
  };
}
