import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { ASSET_IMAGES } from '../../lib/seedData';
import {
  afterDraw,
  attachStudioEnvironment,
  createParticleGlowTexture,
  createStudioRenderer,
  detectSoftwareGl,
  disposeSceneResources,
  isMobileViewport,
  prefersReducedMotion,
} from './webglUtils';

function getRiverCenterZ(x: number): number {
  return -10.5 + Math.sin(x * 0.065) * 4.8;
}

function getFarmlandHeight(x: number, z: number): number {
  const baseHills =
    Math.sin(x * 0.072) * Math.cos(z * 0.068) * 1.85 +
    Math.sin((x + z) * 0.04) * 1.1 +
    Math.sin(z * 0.22 + Math.sin(x * 0.08) * 1.1) * 0.2;
  const rz = getRiverCenterZ(x);
  const d = Math.abs(z - rz);
  const riverBlend = THREE.MathUtils.smoothstep(d, 2.3, 8.2);
  return THREE.MathUtils.lerp(-1.55, baseHills + 0.55, riverBlend);
}

interface HeroLandscape3DProps {
  enabled?: boolean;
}

interface BirdAgent {
  group: THREE.Group;
  leftWing: THREE.Group;
  rightWing: THREE.Group;
  phase: number;
  speed: number;
  flapRate: number;
  laneOffset: number;
  altitudeBase: number;
  progress: number;
}

interface FarmerAgent {
  group: THREE.Group;
  torso: THREE.Group;
  leftArm: THREE.Mesh;
  rightArm: THREE.Mesh;
  phase: number;
  mode: 'tend' | 'inspect';
}

export const HeroLandscape3D: React.FC<HeroLandscape3DProps> = ({ enabled = true }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [useStaticFallback, setUseStaticFallback] = useState(false);

  useEffect(() => {
    const reduced = prefersReducedMotion();
    if (!enabled || reduced) {
      setUseStaticFallback(true);
      return;
    }

    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const mobile = isMobileViewport();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = createStudioRenderer(
        container.clientWidth || window.innerWidth,
        container.clientHeight || window.innerHeight,
        isSoftwareGl
      );
    } catch {
      setUseStaticFallback(true);
      return;
    }

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const fogColor = new THREE.Color(0xdbeee5);
    scene.background = fogColor.clone();
    scene.fog = new THREE.FogExp2(0xdbeee5, 0.0105);

    const envTex = attachStudioEnvironment(scene, renderer);

    const camera = new THREE.PerspectiveCamera(
      46,
      (container.clientWidth || window.innerWidth) /
        (container.clientHeight || window.innerHeight),
      0.5,
      260
    );
    camera.position.set(1.5, 10.2, 29);
    camera.lookAt(3.5, 1.8, -11);

    // --- SKY DOME WITH LONG-DURATION ATMOSPHERIC SHADING ---
    const skyGeo = new THREE.SphereGeometry(165, 32, 24);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTopColor: { value: new THREE.Color(0x95cde0) },
        uMidColor: { value: new THREE.Color(0xd2ecea) },
        uHorizonColor: { value: new THREE.Color(0xf6f9ef) },
        uSunDir: { value: new THREE.Vector3(0.45, 0.34, -0.82).normalize() },
        uWarmth: { value: 0.0 },
      },
      vertexShader: `
        varying vec3 vWorldDir;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldDir = normalize(position);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        varying vec3 vWorldDir;
        uniform vec3 uTopColor;
        uniform vec3 uMidColor;
        uniform vec3 uHorizonColor;
        uniform vec3 uSunDir;
        uniform float uWarmth;
        void main() {
          float h = clamp(vWorldDir.y, 0.0, 1.0);
          vec3 col = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.32, h));
          col = mix(col, uTopColor, smoothstep(0.25, 0.85, h));
          float sunDot = max(dot(normalize(vWorldDir), uSunDir), 0.0);
          vec3 glowTint = mix(vec3(1.0, 0.94, 0.74), vec3(1.0, 0.82, 0.48), uWarmth);
          col += glowTint * pow(sunDot, 14.0) * 0.42;
          col += vec3(1.0, 0.98, 0.88) * pow(sunDot, 110.0) * 0.75;
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    scene.add(new THREE.Mesh(skyGeo, skyMat));

    // --- REALISTIC DAYLIGHT & SHADOWS ---
    const ambientLight = new THREE.AmbientLight(0xf3fbf7, 0.85);
    scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight(0xf6fcff, 0x2c6b47, 1.15);
    scene.add(hemiLight);

    const sunKeyLight = new THREE.DirectionalLight(0xfff1c9, 2.25);
    sunKeyLight.position.set(28, 24, -26);
    if (!isSoftwareGl) {
      sunKeyLight.castShadow = true;
      sunKeyLight.shadow.mapSize.width = mobile ? 1024 : 2048;
      sunKeyLight.shadow.mapSize.height = mobile ? 1024 : 2048;
      sunKeyLight.shadow.camera.near = 2;
      sunKeyLight.shadow.camera.far = 115;
      sunKeyLight.shadow.camera.left = -45;
      sunKeyLight.shadow.camera.right = 45;
      sunKeyLight.shadow.camera.top = 34;
      sunKeyLight.shadow.camera.bottom = -34;
      sunKeyLight.shadow.bias = -0.0005;
      sunKeyLight.shadow.normalBias = 0.03;
    }
    scene.add(sunKeyLight);

    const fillLight = new THREE.DirectionalLight(0xcbeee1, 0.72);
    fillLight.position.set(-22, 14, 24);
    scene.add(fillLight);

    // --- TERRAIN MESH ---
    const segs = mobile ? 60 : 104;
    const terrainGeo = new THREE.PlaneGeometry(145, 130, segs, segs);
    terrainGeo.rotateX(-Math.PI / 2);

    const posAttr = terrainGeo.attributes.position;
    const tColors = new Float32Array(posAttr.count * 3);
    const bankColor = new THREE.Color(0x6d6146);
    const lowColor = new THREE.Color(0x216e47);
    const midColor = new THREE.Color(0x3b9659);
    const crestColor = new THREE.Color(0x78bc69);
    const tmpColor = new THREE.Color();

    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const z = posAttr.getZ(i);
      const y = getFarmlandHeight(x, z);
      posAttr.setY(i, y);

      const dRiver = Math.abs(z - getRiverCenterZ(x));
      if (dRiver < 3.5) {
        tmpColor.copy(bankColor).lerp(lowColor, THREE.MathUtils.smoothstep(dRiver, 2.0, 3.5));
      } else {
        const t = THREE.MathUtils.clamp((y + 1.2) / 4.2, 0, 1);
        if (t < 0.5) {
          tmpColor.copy(lowColor).lerp(midColor, t * 2);
        } else {
          tmpColor.copy(midColor).lerp(crestColor, (t - 0.5) * 2);
        }
      }
      tColors[i * 3] = tmpColor.r;
      tColors[i * 3 + 1] = tmpColor.g;
      tColors[i * 3 + 2] = tmpColor.b;
    }
    terrainGeo.setAttribute('color', new THREE.BufferAttribute(tColors, 3));
    terrainGeo.computeVertexNormals();

    const terrainMesh = new THREE.Mesh(
      terrainGeo,
      new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.84, metalness: 0.03 })
    );
    terrainMesh.receiveShadow = !isSoftwareGl;
    scene.add(terrainMesh);

    // --- 1. FLOWING WINDING RIVER + STONE FOOTBRIDGE + RIPPLES ---
    const riverSegs = 80;
    const riverPositions: number[] = [];
    const riverIndices: number[] = [];
    const riverWidth = 5.4;
    const riverY = -0.82;

    for (let i = 0; i <= riverSegs; i++) {
      const x = -65 + (i / riverSegs) * 130;
      const z = getRiverCenterZ(x);
      riverPositions.push(x, riverY, z - riverWidth * 0.5);
      riverPositions.push(x, riverY, z + riverWidth * 0.5);
      if (i < riverSegs) {
        const base = i * 2;
        riverIndices.push(base, base + 1, base + 2);
        riverIndices.push(base + 1, base + 3, base + 2);
      }
    }
    const riverGeo = new THREE.BufferGeometry();
    riverGeo.setAttribute('position', new THREE.Float32BufferAttribute(riverPositions, 3));
    riverGeo.setIndex(riverIndices);
    riverGeo.computeVertexNormals();

    const riverMat = new THREE.MeshPhysicalMaterial({
      color: 0x3b969c,
      roughness: 0.08,
      metalness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      transparent: true,
      opacity: 0.88,
    });
    const riverMesh = new THREE.Mesh(riverGeo, riverMat);
    riverMesh.receiveShadow = !isSoftwareGl;
    scene.add(riverMesh);

    // Flowing surface shimmer streaks on river
    const riverStreamItems: { mesh: THREE.Mesh; x: number; zOffset: number; speed: number }[] = [];
    const streamGeo = new THREE.BoxGeometry(1.4, 0.02, 0.12);
    const streamMat = new THREE.MeshBasicMaterial({
      color: 0xe6fbff,
      transparent: true,
      opacity: 0.55,
    });
    for (let i = 0; i < (mobile ? 14 : 26); i++) {
      const m = new THREE.Mesh(streamGeo, streamMat);
      const sx = -45 + i * 3.5;
      const zOff = ((i % 5) - 2) * 0.72;
      m.position.set(sx, riverY + 0.03, getRiverCenterZ(sx) + zOff);
      scene.add(m);
      riverStreamItems.push({ mesh: m, x: sx, zOffset: zOff, speed: 2.2 + (i % 3) * 0.45 });
    }

    // Raindrop ripple rings on river surface
    const rippleRings: { mesh: THREE.Mesh; phase: number; x: number; zOff: number }[] = [];
    const rippleGeo = new THREE.RingGeometry(0.18, 0.25, 16);
    rippleGeo.rotateX(-Math.PI / 2);
    for (let i = 0; i < (mobile ? 6 : 12); i++) {
      const rm = new THREE.Mesh(
        rippleGeo,
        new THREE.MeshBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.0,
          side: THREE.DoubleSide,
        })
      );
      const rx = -22 + i * 4.2;
      const zOff = ((i % 3) - 1) * 1.1;
      rm.position.set(rx, riverY + 0.04, getRiverCenterZ(rx) + zOff);
      scene.add(rm);
      rippleRings.push({ mesh: rm, phase: i * 0.35, x: rx, zOff });
    }

    // Wooden arched footbridge over the river
    const bridgeGroup = new THREE.Group();
    const bridgeX = 6.5;
    bridgeGroup.position.set(bridgeX, riverY + 0.42, getRiverCenterZ(bridgeX));
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x785233, roughness: 0.85 });
    const bridgeDeck = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.22, 6.8), woodMat);
    bridgeDeck.position.y = 0.2;
    bridgeDeck.castShadow = !isSoftwareGl;
    bridgeDeck.receiveShadow = !isSoftwareGl;
    bridgeGroup.add(bridgeDeck);
    for (const sideX of [-1.05, 1.05]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 6.8), woodMat);
      rail.position.set(sideX, 0.85, 0);
      bridgeGroup.add(rail);
      for (let pz = -2.8; pz <= 2.8; pz += 1.4) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.9, 6), woodMat);
        post.position.set(sideX, 0.48, pz);
        bridgeGroup.add(post);
      }
    }
    scene.add(bridgeGroup);

    // --- 2. WATER PUMP HOUSE, IRRIGATION CANAL & ROTATING SPRINKLERS ---
    const pumpStation = new THREE.Group();
    const pumpX = -5.5;
    const pumpZ = getRiverCenterZ(pumpX) + 3.4;
    const pumpY = getFarmlandHeight(pumpX, pumpZ);
    pumpStation.position.set(pumpX, pumpY, pumpZ);

    const concreteMat = new THREE.MeshStandardMaterial({ color: 0xd9e0db, roughness: 0.85 });
    const pumpBlueMat = new THREE.MeshStandardMaterial({ color: 0x1e6f8c, roughness: 0.4, metalness: 0.5 });
    const solarMat = new THREE.MeshPhysicalMaterial({ color: 0x16325c, roughness: 0.18, metalness: 0.4, clearcoat: 0.9 });

    const pumpPad = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.3, 1.8), concreteMat);
    pumpPad.position.y = 0.15;
    const pumpMotor = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.85, 12), pumpBlueMat);
    pumpMotor.rotation.z = Math.PI / 2;
    pumpMotor.position.set(0, 0.55, 0);
    pumpMotor.castShadow = !isSoftwareGl;

    // Intake pipe into river
    const intakePipe = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 3.6, 8), pumpBlueMat);
    intakePipe.rotation.x = Math.PI / 2.4;
    intakePipe.position.set(0, 0.05, -1.7);

    // Solar panel driving the water pump
    const solarPole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.6, 8), concreteMat);
    solarPole.position.set(-0.7, 0.8, 0.45);
    const solarPanel = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.06, 0.95), solarMat);
    solarPanel.position.set(-0.7, 1.62, 0.45);
    solarPanel.rotation.x = 0.42;
    solarPanel.castShadow = !isSoftwareGl;

    pumpStation.add(pumpPad, pumpMotor, intakePipe, solarPole, solarPanel);
    scene.add(pumpStation);

    // Irrigation canal carrying pumped water across foreground terraced crop rows
    const canalZStart = pumpZ + 1.0;
    const canalLength = 15.5;
    const canalBed = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.25, canalLength),
      concreteMat
    );
    canalBed.position.set(pumpX, getFarmlandHeight(pumpX, canalZStart + 5) + 0.02, canalZStart + canalLength * 0.5);
    const canalWater = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 0.08, canalLength - 0.3),
      riverMat
    );
    canalWater.position.set(pumpX, canalBed.position.y + 0.12, canalBed.position.z);
    scene.add(canalBed, canalWater);

    // 2 Rotating field irrigation sprinklers + mist arc beads
    const sprinklers: { arm: THREE.Group; drops: THREE.Mesh[]; center: THREE.Vector3 }[] = [];
    const dropGeo = new THREE.SphereGeometry(0.06, 6, 6);
    const dropMat = new THREE.MeshBasicMaterial({ color: 0xdff7ff, transparent: true, opacity: 0.72 });
    const sprinklerCoords: [number, number][] = [
      [12.5, 4.5],
      [21.0, 2.5],
    ];
    sprinklerCoords.forEach(([sx, sz]) => {
      const sy = getFarmlandHeight(sx, sz);
      const sg = new THREE.Group();
      sg.position.set(sx, sy, sz);
      const riser = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.05, 8), pumpBlueMat);
      riser.position.y = 0.52;
      const armGroup = new THREE.Group();
      armGroup.position.y = 1.05;
      const nozzle = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.06, 0.06), pumpBlueMat);
      armGroup.add(nozzle);
      sg.add(riser, armGroup);
      scene.add(sg);

      const drops: THREE.Mesh[] = [];
      for (let d = 0; d < 8; d++) {
        const dm = new THREE.Mesh(dropGeo, dropMat);
        scene.add(dm);
        drops.push(dm);
      }
      sprinklers.push({ arm: armGroup, drops, center: new THREE.Vector3(sx, sy + 1.05, sz) });
    });

    // --- 3. VILLAGE SCENERY (COTTAGES, SILO, BARN, HAY BALES, FENCES) ---
    const villageGroup = new THREE.Group();
    const plasterMat = new THREE.MeshStandardMaterial({ color: 0xf6f3eb, roughness: 0.85 });
    const terracottaMat = new THREE.MeshStandardMaterial({ color: 0xb6593a, roughness: 0.78 });
    const barnWallMat = new THREE.MeshStandardMaterial({ color: 0x0f5c3b, roughness: 0.65 });
    const hayMat = new THREE.MeshStandardMaterial({ color: 0xd9b252, roughness: 0.92 });
    const siloMat = new THREE.MeshStandardMaterial({ color: 0xdce4df, roughness: 0.38, metalness: 0.45 });

    const cottageSpots: [number, number, number][] = [
      [-14, -27, 0.25],
      [-5, -29, -0.15],
      [5, -28.5, 0.1],
      [16, -27.5, -0.22],
    ];
    cottageSpots.forEach(([cx, cz, rotY]) => {
      const cy = getFarmlandHeight(cx, cz);
      const house = new THREE.Group();
      house.position.set(cx, cy - 0.1, cz);
      house.rotation.y = rotY;

      const walls = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.9, 2.6), plasterMat);
      walls.position.y = 0.95;
      walls.castShadow = !isSoftwareGl;
      walls.receiveShadow = !isSoftwareGl;

      const roof = new THREE.Mesh(new THREE.ConeGeometry(2.55, 1.35, 4), terracottaMat);
      roof.position.y = 2.55;
      roof.rotation.y = Math.PI / 4;
      roof.castShadow = !isSoftwareGl;

      const door = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.15, 0.08), woodMat);
      door.position.set(0, 0.58, 1.32);

      house.add(walls, roof, door);
      villageGroup.add(house);
    });

    // Packhouse Barn & Grain Silo on East Village Crest
    const barnX = 24.5;
    const barnZ = -26.5;
    const barnY = getFarmlandHeight(barnX, barnZ);
    const farmstead = new THREE.Group();
    farmstead.position.set(barnX, barnY - 0.1, barnZ);
    const barnBody = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.3, 3.6), barnWallMat);
    barnBody.position.y = 1.15;
    barnBody.castShadow = !isSoftwareGl;
    const barnRoof = new THREE.Mesh(new THREE.BoxGeometry(6.1, 0.35, 4.0), plasterMat);
    barnRoof.position.y = 2.45;
    const silo = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 4.1, 14), siloMat);
    silo.position.set(4.1, 2.05, 0);
    silo.castShadow = !isSoftwareGl;
    const siloCap = new THREE.Mesh(new THREE.ConeGeometry(1.12, 0.9, 14), siloMat);
    siloCap.position.set(4.1, 4.55, 0);
    farmstead.add(barnBody, barnRoof, silo, siloCap);
    villageGroup.add(farmstead);

    // Stacked Golden Hay Bales & Paddock Fence
    const hayPositions: [number, number][] = [
      [18.5, -21.5],
      [19.8, -21.8],
      [19.1, -21.6],
      [-16.5, -21.5],
    ];
    hayPositions.forEach(([hx, hz], idx) => {
      const hy = getFarmlandHeight(hx, hz) + (idx === 2 ? 0.85 : 0.45);
      const bale = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.9, 12), hayMat);
      bale.rotation.z = Math.PI / 2;
      bale.position.set(hx, hy, hz);
      bale.castShadow = !isSoftwareGl;
      villageGroup.add(bale);
    });
    scene.add(villageGroup);

    // --- 4. TWO ROTATING AGRICULTURAL WINDMILLS ---
    const windmillRotors: THREE.Group[] = [];
    const steelMat = new THREE.MeshStandardMaterial({ color: 0xc8d2cd, roughness: 0.42, metalness: 0.6 });
    const windmillSpots: [number, number][] = [
      [-10.5, -21.5],
      [21.5, -18.5],
    ];
    windmillSpots.forEach(([wx, wz]) => {
      const wy = getFarmlandHeight(wx, wz);
      const wm = new THREE.Group();
      wm.position.set(wx, wy - 0.1, wz);

      // 4-leg tapered lattice mast
      for (const [lx, lz] of [
        [-0.45, -0.45],
        [0.45, -0.45],
        [-0.45, 0.45],
        [0.45, 0.45],
      ]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 6.2, 6), steelMat);
        leg.position.set(lx * 0.55, 3.0, lz * 0.55);
        leg.rotation.z = lx * 0.12;
        leg.rotation.x = -lz * 0.12;
        leg.castShadow = !isSoftwareGl;
        wm.add(leg);
      }

      const nacelle = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.45, 0.9), steelMat);
      nacelle.position.y = 6.1;
      const tailVane = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.7, 1.15), terracottaMat);
      tailVane.position.set(0, 6.2, -0.95);
      wm.add(nacelle, tailVane);

      const rotorGroup = new THREE.Group();
      rotorGroup.position.set(0, 6.1, 0.55);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.25, 10), steelMat);
      hub.rotation.x = Math.PI / 2;
      rotorGroup.add(hub);

      const bladeGeo = new THREE.BoxGeometry(0.28, 1.85, 0.03);
      bladeGeo.translate(0, 1.05, 0);
      for (let b = 0; b < 8; b++) {
        const blade = new THREE.Mesh(bladeGeo, steelMat);
        blade.rotation.z = (b / 8) * Math.PI * 2;
        blade.rotation.y = 0.22;
        blade.castShadow = !isSoftwareGl;
        rotorGroup.add(blade);
      }
      wm.add(rotorGroup);
      scene.add(wm);
      windmillRotors.push(rotorGroup);
    });

    // --- 5. INSTANCED CROPS, WILDFLOWERS & SWAYING TREES ---
    const cropCount = mobile ? 240 : 620;
    const cropGeo = new THREE.ConeGeometry(0.18, 0.9, 5);
    cropGeo.translate(0, 0.44, 0);
    const cropMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.66 });
    const cropInstanced = new THREE.InstancedMesh(cropGeo, cropMat, cropCount);
    cropInstanced.castShadow = !isSoftwareGl;
    cropInstanced.receiveShadow = !isSoftwareGl;

    const dummy = new THREE.Object3D();
    const cropColor = new THREE.Color();
    let cIdx = 0;
    const rows = mobile ? 14 : 24;
    const cols = Math.floor(cropCount / rows);
    for (let r = 0; r < rows; r++) {
      const z = -22 + (r / rows) * 38;
      for (let c = 0; c < cols; c++) {
        if (cIdx >= cropCount) break;
        const x = -34 + (c / cols) * 68 + Math.sin(r * 1.6 + c) * 0.45;
        if (Math.abs(z - getRiverCenterZ(x)) < 3.8) continue;
        if (Math.abs(x - pumpX) < 1.2 && z > canalZStart && z < canalZStart + canalLength) continue;
        const y = getFarmlandHeight(x, z);
        dummy.position.set(x, y - 0.04, z);
        const s = 0.8 + ((c * 13 + r * 29) % 30) / 100;
        dummy.scale.set(s, s * (0.88 + ((r + c) % 5) * 0.08), s);
        dummy.rotation.set(0, ((r * 7 + c * 11) % 628) / 100, 0);
        dummy.updateMatrix();
        cropInstanced.setMatrixAt(cIdx, dummy.matrix);

        const hueShift = ((r + c) % 7) / 7;
        // Blend rich emerald crops with golden wheat patch on the right
        if (x > 16 && z > -2) {
          cropColor.setHSL(0.11 + hueShift * 0.03, 0.72, 0.5 + hueShift * 0.1);
        } else {
          cropColor.setHSL(0.28 + hueShift * 0.07, 0.62, 0.4 + hueShift * 0.14);
        }
        cropInstanced.setColorAt(cIdx, cropColor);
        cIdx++;
      }
    }
    cropInstanced.count = cIdx;
    cropInstanced.instanceMatrix.needsUpdate = true;
    if (cropInstanced.instanceColor) cropInstanced.instanceColor.needsUpdate = true;
    cropInstanced.computeBoundingSphere();
    scene.add(cropInstanced);

    // Colorful meadow wildflowers along riverbanks & village path
    const flowerCount = mobile ? 90 : 220;
    const flowerGeo = new THREE.DodecahedronGeometry(0.14, 0);
    flowerGeo.translate(0, 0.32, 0);
    const flowerMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55 });
    const flowerInstanced = new THREE.InstancedMesh(flowerGeo, flowerMat, flowerCount);
    const flowerPalette = [0xf7c948, 0xf47c54, 0xffffff, 0xe88bc2, 0xffe26a];
    const fCol = new THREE.Color();
    let fIdx = 0;
    for (let i = 0; i < flowerCount; i++) {
      const fx = -32 + (i / flowerCount) * 64 + Math.sin(i * 3.1) * 1.4;
      const side = i % 2 === 0 ? 1 : -1;
      const fz = getRiverCenterZ(fx) + side * (3.6 + (i % 5) * 1.15);
      const fy = getFarmlandHeight(fx, fz);
      dummy.position.set(fx, fy - 0.02, fz);
      dummy.scale.setScalar(0.85 + (i % 4) * 0.18);
      dummy.rotation.set(0, i * 0.7, 0);
      dummy.updateMatrix();
      flowerInstanced.setMatrixAt(fIdx, dummy.matrix);
      fCol.setHex(flowerPalette[i % flowerPalette.length]);
      flowerInstanced.setColorAt(fIdx, fCol);
      fIdx++;
    }
    flowerInstanced.instanceMatrix.needsUpdate = true;
    if (flowerInstanced.instanceColor) flowerInstanced.instanceColor.needsUpdate = true;
    flowerInstanced.computeBoundingSphere();
    scene.add(flowerInstanced);

    // Orchard Trees
    const treeCount = mobile ? 22 : 48;
    const trunkGeo = new THREE.CylinderGeometry(0.14, 0.22, 1.5, 7);
    trunkGeo.translate(0, 0.75, 0);
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c402a, roughness: 0.9 });
    const canopyGeo = new THREE.DodecahedronGeometry(1.22, 1);
    canopyGeo.translate(0, 2.15, 0);
    const canopyMat = new THREE.MeshStandardMaterial({ color: 0x267d4d, roughness: 0.72 });

    const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCount);
    const canopies = new THREE.InstancedMesh(canopyGeo, canopyMat, treeCount);
    trunks.castShadow = !isSoftwareGl;
    canopies.castShadow = !isSoftwareGl;

    for (let i = 0; i < treeCount; i++) {
      const angle = (i / treeCount) * Math.PI * 1.5 - Math.PI * 0.75;
      const dist = 26 + (i % 5) * 5.2;
      const tx = Math.sin(angle) * dist * 1.45;
      const tz = -Math.cos(angle) * dist - 8;
      if (Math.abs(tz - getRiverCenterZ(tx)) < 4.5) continue;
      const ty = getFarmlandHeight(tx, tz);
      const scale = 0.85 + (i % 4) * 0.18;
      dummy.position.set(tx, ty - 0.1, tz);
      dummy.rotation.set(0, i * 1.1, 0);
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      trunks.setMatrixAt(i, dummy.matrix);
      canopies.setMatrixAt(i, dummy.matrix);
    }
    trunks.instanceMatrix.needsUpdate = true;
    canopies.instanceMatrix.needsUpdate = true;
    trunks.computeBoundingSphere();
    canopies.computeBoundingSphere();
    scene.add(trunks, canopies);

    // --- 6. ANIMATED TRACTOR WITH CULTIVATOR ---
    const tractorGroup = new THREE.Group();
    const tractorGreen = new THREE.MeshPhysicalMaterial({
      color: 0x0d6b43,
      roughness: 0.28,
      metalness: 0.25,
      clearcoat: 0.65,
    });
    const tractorGold = new THREE.MeshStandardMaterial({
      color: 0xd4ad53,
      roughness: 0.25,
      metalness: 0.85,
    });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x1e2622, roughness: 0.85 });
    const cabGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0xdff5ff,
      roughness: 0.1,
      transparent: true,
      opacity: 0.64,
    });
    const lampMat = new THREE.MeshStandardMaterial({
      color: 0xfff3c4,
      emissive: 0xffd770,
      emissiveIntensity: 1.4,
    });

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.5, 2.3), tractorGreen);
    chassis.position.set(0, 0.72, 0);
    chassis.castShadow = !isSoftwareGl;
    const hood = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.62, 1.25), tractorGreen);
    hood.position.set(0, 1.15, 0.55);
    hood.castShadow = !isSoftwareGl;
    const grilleTrim = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.14, 0.1), tractorGold);
    grilleTrim.position.set(0, 1.18, 1.16);
    const cabinFrame = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.95, 1.0), cabGlassMat);
    cabinFrame.position.set(0, 1.42, -0.45);
    const roofCap = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.14, 1.15), tractorGold);
    roofCap.position.set(0, 1.94, -0.45);
    const exhaustPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.75, 8), tireMat);
    exhaustPipe.position.set(0.38, 1.68, 0.68);
    const hlL = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), lampMat);
    hlL.position.set(-0.34, 1.16, 1.2);
    const hlR = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), lampMat);
    hlR.position.set(0.34, 1.16, 1.2);
    const hitchBar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.95), tractorGold);
    hitchBar.position.set(0, 0.55, -1.55);
    const cultivatorBar = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.18, 0.55), tractorGreen);
    cultivatorBar.position.set(0, 0.52, -2.05);

    tractorGroup.add(
      chassis,
      hood,
      grilleTrim,
      cabinFrame,
      roofCap,
      exhaustPipe,
      hlL,
      hlR,
      hitchBar,
      cultivatorBar
    );

    const rearWheelGeo = new THREE.CylinderGeometry(0.58, 0.58, 0.36, 16);
    rearWheelGeo.rotateZ(Math.PI / 2);
    const rearHubGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.39, 10);
    rearHubGeo.rotateZ(Math.PI / 2);
    const frontWheelGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.26, 14);
    frontWheelGeo.rotateZ(Math.PI / 2);
    const frontHubGeo = new THREE.CylinderGeometry(0.15, 0.15, 0.29, 8);
    frontHubGeo.rotateZ(Math.PI / 2);

    const tractorWheels: THREE.Group[] = [];
    (
      [
        [-0.72, 0.58, -0.58, true],
        [0.72, 0.58, -0.58, true],
        [-0.64, 0.36, 0.82, false],
        [0.64, 0.36, 0.82, false],
      ] as [number, number, number, boolean][]
    ).forEach(([wx, wy, wz, isRear]) => {
      const wg = new THREE.Group();
      wg.position.set(wx, wy, wz);
      const tire = new THREE.Mesh(isRear ? rearWheelGeo : frontWheelGeo, tireMat);
      tire.castShadow = !isSoftwareGl;
      const hub = new THREE.Mesh(isRear ? rearHubGeo : frontHubGeo, tractorGold);
      wg.add(tire, hub);
      tractorGroup.add(wg);
      tractorWheels.push(wg);
    });

    const puffs: { mesh: THREE.Mesh; offset: number }[] = [];
    const puffGeo = new THREE.SphereGeometry(0.16, 8, 8);
    const puffMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.36 });
    for (let i = 0; i < 4; i++) {
      const pm = new THREE.Mesh(puffGeo, puffMat.clone());
      tractorGroup.add(pm);
      puffs.push({ mesh: pm, offset: i * 0.25 });
    }
    scene.add(tractorGroup);

    // --- 7. TRADITIONAL WOODEN BULLOCK CART WITH TWIN OXEN & DRIVER ---
    const bullockCartGroup = new THREE.Group();
    const cartBed = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.18, 2.2), woodMat);
    cartBed.position.set(0, 0.72, -0.5);
    cartBed.castShadow = !isSoftwareGl;

    const sackMat = new THREE.MeshStandardMaterial({ color: 0xc8a974, roughness: 0.92 });
    const harvestLoad1 = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.5, 0.9), sackMat);
    harvestLoad1.position.set(0, 1.05, -0.75);
    const harvestLoad2 = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.45, 0.75), sackMat);
    harvestLoad2.position.set(0, 1.02, 0.05);

    // Cart wooden wheels
    const cartWheelGeo = new THREE.TorusGeometry(0.56, 0.08, 8, 18);
    cartWheelGeo.rotateY(Math.PI / 2);
    const cartWheels: THREE.Group[] = [];
    for (const sideX of [-0.82, 0.82]) {
      const cw = new THREE.Group();
      cw.position.set(sideX, 0.56, -0.55);
      const rim = new THREE.Mesh(cartWheelGeo, woodMat);
      rim.castShadow = !isSoftwareGl;
      const spoke1 = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.08, 0.06), woodMat);
      const spoke2 = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.06, 1.08), woodMat);
      cw.add(rim, spoke1, spoke2);
      bullockCartGroup.add(cw);
      cartWheels.push(cw);
    }

    // Yoke beam + Twin Bullocks (Oxen) with animated legs
    const yokeBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.65, 8), woodMat);
    yokeBeam.rotation.z = Math.PI / 2;
    yokeBeam.position.set(0, 1.05, 1.65);
    const drawPole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 2.1, 8), woodMat);
    drawPole.rotation.x = Math.PI / 2;
    drawPole.position.set(0, 0.85, 0.75);

    const oxMat = new THREE.MeshStandardMaterial({ color: 0xf4efe6, roughness: 0.8 });
    const hornMat = new THREE.MeshStandardMaterial({ color: 0x3b2d22, roughness: 0.6 });
    const oxLegs: THREE.Mesh[] = [];
    const oxHeads: THREE.Group[] = [];

    for (const oxX of [-0.62, 0.62]) {
      const ox = new THREE.Group();
      ox.position.set(oxX, 0, 1.55);
      const oxBody = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.58, 1.25), oxMat);
      oxBody.position.set(0, 0.82, 0);
      oxBody.castShadow = !isSoftwareGl;
      const oxHeadGroup = new THREE.Group();
      oxHeadGroup.position.set(0, 1.02, 0.7);
      const oxHead = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, 0.44), oxMat);
      const hornL = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.32, 6), hornMat);
      hornL.position.set(-0.14, 0.22, 0);
      hornL.rotation.z = 0.38;
      const hornR = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.32, 6), hornMat);
      hornR.position.set(0.14, 0.22, 0);
      hornR.rotation.z = -0.38;
      oxHeadGroup.add(oxHead, hornL, hornR);
      ox.add(oxBody, oxHeadGroup);
      oxHeads.push(oxHeadGroup);

      const legGeo = new THREE.CylinderGeometry(0.07, 0.06, 0.56, 6);
      legGeo.translate(0, -0.28, 0);
      for (const [lx, lz] of [
        [-0.16, 0.42],
        [0.16, 0.42],
        [-0.16, -0.42],
        [0.16, -0.42],
      ]) {
        const leg = new THREE.Mesh(legGeo, oxMat);
        leg.position.set(lx, 0.58, lz);
        ox.add(leg);
        oxLegs.push(leg);
      }
      bullockCartGroup.add(ox);
    }

    // Farmer seated on front of cart
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xb97c52, roughness: 0.75 });
    const shirtWhiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 });
    const turbanGoldMat = new THREE.MeshStandardMaterial({ color: 0xdfb152, roughness: 0.8 });
    const driverTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.55, 8), shirtWhiteMat);
    driverTorso.position.set(0, 1.15, 0.42);
    const driverHead = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), skinMat);
    driverHead.position.set(0, 1.56, 0.42);
    const driverTurban = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.06, 8, 12), turbanGoldMat);
    driverTurban.rotation.x = Math.PI / 2;
    driverTurban.position.set(0, 1.65, 0.42);

    bullockCartGroup.add(
      cartBed,
      harvestLoad1,
      harvestLoad2,
      yokeBeam,
      drawPole,
      driverTorso,
      driverHead,
      driverTurban
    );
    scene.add(bullockCartGroup);

    // --- 8. ANIMATED FIELD FARMERS TENDING CROPS & PUMP ---
    const farmers: FarmerAgent[] = [];
    const farmerPlacements: [number, number, 'tend' | 'inspect', number][] = [
      [-3.2, pumpZ + 1.4, 'inspect', 0],
      [3.5, 4.2, 'tend', 1.2],
      [15.8, 7.2, 'tend', 2.6],
      [-11.5, 5.5, 'tend', 3.9],
    ];
    const trouserMat = new THREE.MeshStandardMaterial({ color: 0x2f483b, roughness: 0.85 });

    farmerPlacements.forEach(([fx, fz, mode, phase]) => {
      const fy = getFarmlandHeight(fx, fz);
      const fg = new THREE.Group();
      fg.position.set(fx, fy, fz);
      fg.rotation.y = phase * 0.6;

      const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.65, 7), trouserMat);
      legL.position.set(-0.11, 0.33, 0);
      const legR = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.65, 7), trouserMat);
      legR.position.set(0.11, 0.33, 0);
      fg.add(legL, legR);

      const torsoGroup = new THREE.Group();
      torsoGroup.position.y = 0.65;
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.6, 8), shirtWhiteMat);
      body.position.y = 0.3;
      body.castShadow = !isSoftwareGl;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 10), skinMat);
      head.position.y = 0.72;
      const hat = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.16, 10), hayMat);
      hat.position.y = 0.85;
      const armGeo = new THREE.CylinderGeometry(0.05, 0.045, 0.48, 6);
      armGeo.translate(0, -0.22, 0);
      const leftArm = new THREE.Mesh(armGeo, shirtWhiteMat);
      leftArm.position.set(-0.22, 0.54, 0);
      const rightArm = new THREE.Mesh(armGeo, shirtWhiteMat);
      rightArm.position.set(0.22, 0.54, 0);

      torsoGroup.add(body, head, hat, leftArm, rightArm);
      fg.add(torsoGroup);
      scene.add(fg);

      farmers.push({ group: fg, torso: torsoGroup, leftArm, rightArm, phase, mode });
    });

    // --- 9. RAIN SHOWER STREAKS ---
    const rainCount = mobile ? 220 : 540;
    const rainPositions = new Float32Array(rainCount * 6);
    const rainMeta: { x: number; y: number; z: number; speed: number }[] = [];
    for (let i = 0; i < rainCount; i++) {
      const rx = (Math.random() - 0.5) * 72;
      const ry = Math.random() * 28;
      const rz = -34 + Math.random() * 60;
      rainMeta.push({ x: rx, y: ry, z: rz, speed: 15.5 + Math.random() * 8.5 });
      rainPositions[i * 6] = rx;
      rainPositions[i * 6 + 1] = ry;
      rainPositions[i * 6 + 2] = rz;
      rainPositions[i * 6 + 3] = rx - 0.16;
      rainPositions[i * 6 + 4] = ry + 1.05;
      rainPositions[i * 6 + 5] = rz;
    }
    const rainGeo = new THREE.BufferGeometry();
    const rainPosAttr = new THREE.BufferAttribute(rainPositions, 3);
    rainGeo.setAttribute('position', rainPosAttr);
    const rainMat = new THREE.LineBasicMaterial({
      color: 0xeaf8ff,
      transparent: true,
      opacity: 0.42,
    });
    scene.add(new THREE.LineSegments(rainGeo, rainMat));

    // --- 10. FLOCK OF BIRDS ARRIVING & SOARING ---
    const birdFlock: BirdAgent[] = [];
    const birdBodyGeo = new THREE.ConeGeometry(0.09, 0.48, 6);
    birdBodyGeo.rotateX(Math.PI / 2);
    const birdWingGeo = new THREE.BoxGeometry(0.56, 0.03, 0.2);
    const birdMat = new THREE.MeshStandardMaterial({ color: 0x1e2c25, roughness: 0.7 });

    const birdCount = mobile ? 7 : 14;
    for (let i = 0; i < birdCount; i++) {
      const bg = new THREE.Group();
      bg.add(new THREE.Mesh(birdBodyGeo, birdMat));
      const leftWing = new THREE.Group();
      const lm = new THREE.Mesh(birdWingGeo, birdMat);
      lm.position.x = -0.28;
      leftWing.add(lm);
      const rightWing = new THREE.Group();
      const rm = new THREE.Mesh(birdWingGeo, birdMat);
      rm.position.x = 0.28;
      rightWing.add(rm);
      bg.add(leftWing, rightWing);
      bg.scale.setScalar(0.85 + (i % 3) * 0.22);
      scene.add(bg);

      birdFlock.push({
        group: bg,
        leftWing,
        rightWing,
        phase: i * 0.9,
        speed: 0.038 + (i % 4) * 0.005, // long unhurried soaring pass
        flapRate: 7.2 + (i % 3) * 1.1,
        laneOffset: (i - birdCount / 2) * 2.2,
        altitudeBase: 9.8 + (i % 5) * 1.35,
        progress: (i / birdCount) * 0.72,
      });
    }

    // --- 11. DRIFTING MORNING CLOUDS & POLLEN ---
    const cloudGroups: { group: THREE.Group; speed: number }[] = [];
    const cloudMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.96,
      transparent: true,
      opacity: 0.88,
    });
    const cloudGeo = new THREE.SphereGeometry(2.3, 12, 10);
    const cloudCount = mobile ? 4 : 8;
    for (let i = 0; i < cloudCount; i++) {
      const cg = new THREE.Group();
      [
        [0, 0, 0, 1.2],
        [-2.1, -0.3, 0.2, 0.88],
        [2.2, -0.25, -0.1, 0.94],
        [0.85, 0.55, 0.1, 0.8],
      ].forEach(([cx, cy, cz, cs]) => {
        const m = new THREE.Mesh(cloudGeo, cloudMat);
        m.position.set(cx, cy, cz);
        m.scale.set(cs * 1.4, cs * 0.72, cs);
        cg.add(m);
      });
      cg.position.set(-48 + i * 14, 18.2 + (i % 3) * 2.4, -40 - (i % 3) * 8);
      scene.add(cg);
      cloudGroups.push({ group: cg, speed: 0.42 + (i % 3) * 0.14 });
    }

    const particleCount = mobile ? 60 : 140;
    const pPositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      pPositions[i * 3] = (Math.random() - 0.5) * 60;
      pPositions[i * 3 + 1] = 1.4 + Math.random() * 10;
      pPositions[i * 3 + 2] = -26 + Math.random() * 48;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    const glowTex = createParticleGlowTexture();
    const pMat = new THREE.PointsMaterial({
      size: 0.42,
      map: glowTex,
      transparent: true,
      opacity: 0.52,
      depthWrite: false,
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    // Smooth entry camera zoom
    const camState = { targetX: 1.5, targetY: 10.2 };
    gsap.fromTo(
      camera.position,
      { z: 36, y: 13.5 },
      { z: 29, y: 10.0, duration: 2.4, ease: 'power3.out' }
    );

    const pointer = { x: 0, y: 0 };
    const onPointerMove = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let frameId = 0;
    const timers: number[] = [];
    const registerTimer = (id: number) => timers.push(id);
    const clock = new THREE.Clock();

    const onContextLost = (e: Event) => {
      e.preventDefault();
      cancelAnimationFrame(frameId);
    };
    const onContextRestored = () => {
      tick();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const tick = () => {
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      // Long 75-second evolving weather & sunlight cycle
      const cycle75 = (elapsed % 75) / 75;
      const rainWave = Math.max(0, Math.sin((cycle75 - 0.12) * Math.PI * 1.9));
      const goldenWave = Math.max(0, Math.sin((cycle75 - 0.48) * Math.PI * 1.8));

      skyMat.uniforms.uWarmth.value = goldenWave;
      rainMat.opacity = 0.14 + rainWave * 0.42;
      sunKeyLight.intensity = 2.0 + goldenWave * 0.4 - rainWave * 0.28;
      sunKeyLight.position.x = 24 + Math.cos(cycle75 * Math.PI * 2) * 12;

      // Long ~60s calm panoramic camera tour + pointer parallax
      const desiredX = 1.5 + Math.sin(elapsed * 0.09) * 3.8 + pointer.x * 1.6;
      const desiredY = 9.8 + Math.cos(elapsed * 0.12) * 0.8 - pointer.y * 0.6;
      camState.targetX = THREE.MathUtils.damp(camState.targetX, desiredX, 2.0, delta);
      camState.targetY = THREE.MathUtils.damp(camState.targetY, desiredY, 2.0, delta);
      camera.position.x = camState.targetX;
      camera.position.y = camState.targetY;
      camera.lookAt(3.5 + pointer.x * 0.7, 1.8, -11);

      // 1. Tractor loop on foreground farm (~55s full loop)
      const tAngle = elapsed * 0.115;
      const tNext = tAngle + 0.02;
      const tx = 8.5 + Math.cos(tAngle) * 16.5;
      const tz = 6.2 + Math.sin(tAngle) * 5.6;
      const ntx = 8.5 + Math.cos(tNext) * 16.5;
      const ntz = 6.2 + Math.sin(tNext) * 5.6;
      const ty = getFarmlandHeight(tx, tz);
      const nty = getFarmlandHeight(ntx, ntz);
      tractorGroup.position.set(tx, ty + 0.02, tz);
      tractorGroup.rotation.set(
        -Math.atan2(nty - ty, Math.hypot(ntx - tx, ntz - tz)),
        Math.atan2(ntx - tx, ntz - tz),
        0
      );
      tractorWheels.forEach((wg, idx) => {
        wg.rotation.x += delta * (idx < 2 ? 2.6 : 4.0);
      });
      puffs.forEach((p) => {
        const cycle = (elapsed * 0.85 + p.offset) % 1;
        p.mesh.position.set(0.38, 2.1 + cycle * 1.4, 0.68 - cycle * 0.45);
        p.mesh.scale.setScalar(0.55 + cycle * 1.3);
        (p.mesh.material as THREE.MeshBasicMaterial).opacity = (1 - cycle) * 0.4;
      });

      // 2. Bullock cart unhurried journey along village lane (~70s full loop)
      const bAngle = elapsed * 0.088 + 1.8;
      const bNext = bAngle + 0.02;
      const bx = 4.0 + Math.cos(bAngle) * 21.0;
      const bz = -23.4 + Math.sin(bAngle) * 2.0;
      const nbx = 4.0 + Math.cos(bNext) * 21.0;
      const nbz = -23.4 + Math.sin(bNext) * 2.0;
      const by = getFarmlandHeight(bx, bz);
      bullockCartGroup.position.set(bx, by + 0.02, bz);
      bullockCartGroup.rotation.set(0, Math.atan2(nbx - bx, nbz - bz), 0);
      cartWheels.forEach((cw) => {
        cw.rotation.x += delta * 1.6;
      });
      oxLegs.forEach((leg, i) => {
        leg.rotation.x = Math.sin(elapsed * 4.2 + (i % 2 === 0 ? 0 : Math.PI)) * 0.34;
      });
      oxHeads.forEach((h, i) => {
        h.rotation.x = Math.sin(elapsed * 2.1 + i) * 0.08;
      });

      // 3. Farmers tending crops & inspecting irrigation pump
      farmers.forEach((f) => {
        if (f.mode === 'tend') {
          f.torso.rotation.x = 0.28 + Math.sin(elapsed * 1.4 + f.phase) * 0.2;
          f.leftArm.rotation.x = -0.55 + Math.sin(elapsed * 2.4 + f.phase) * 0.25;
          f.rightArm.rotation.x = -0.55 + Math.cos(elapsed * 2.4 + f.phase) * 0.25;
        } else {
          f.torso.rotation.y = Math.sin(elapsed * 0.9 + f.phase) * 0.25;
          f.rightArm.rotation.x = -0.6 + Math.sin(elapsed * 1.8) * 0.18;
        }
      });

      // 4. Windmills spinning steadily in the breeze
      windmillRotors.forEach((r, idx) => {
        r.rotation.z -= delta * (1.25 + idx * 0.22);
      });

      // 5. Rotating field sprinklers & water arcs
      sprinklers.forEach((sp, idx) => {
        sp.arm.rotation.y += delta * (2.6 + idx * 0.3);
        const angle = sp.arm.rotation.y;
        sp.drops.forEach((dm, dIdx) => {
          const t = (elapsed * 1.4 + dIdx * 0.125) % 1;
          const side = dIdx % 2 === 0 ? 1 : -1;
          const radius = t * 3.1;
          const arcY = t * 0.9 - t * t * 1.95;
          dm.position.set(
            sp.center.x + Math.cos(angle) * radius * side,
            sp.center.y + arcY,
            sp.center.z - Math.sin(angle) * radius * side
          );
        });
      });

      // 6. River current shimmer + rain ripples
      riverStreamItems.forEach((s) => {
        s.x += s.speed * delta;
        if (s.x > 46) s.x = -46;
        s.mesh.position.set(s.x, riverY + 0.03, getRiverCenterZ(s.x) + s.zOffset);
      });
      rippleRings.forEach((rr) => {
        const cycle = (elapsed * 0.95 + rr.phase) % 1;
        rr.mesh.scale.setScalar(0.5 + cycle * 2.4);
        (rr.mesh.material as THREE.MeshBasicMaterial).opacity = (1 - cycle) * (0.2 + rainWave * 0.5);
      });

      // 7. Falling rain streaks
      for (let i = 0; i < rainCount; i++) {
        const drop = rainMeta[i];
        drop.y -= drop.speed * delta;
        drop.x -= drop.speed * 0.14 * delta;
        if (drop.y < -1.8) {
          drop.y = 24 + Math.random() * 5;
          drop.x = (Math.random() - 0.5) * 72;
        }
        rainPositions[i * 6] = drop.x;
        rainPositions[i * 6 + 1] = drop.y;
        rainPositions[i * 6 + 2] = drop.z;
        rainPositions[i * 6 + 3] = drop.x - 0.16;
        rainPositions[i * 6 + 4] = drop.y + 1.05;
        rainPositions[i * 6 + 5] = drop.z;
      }
      rainPosAttr.needsUpdate = true;

      // 8. Arriving bird flock soaring over valley
      birdFlock.forEach((b) => {
        b.progress = (b.progress + delta * b.speed) % 1;
        const p = b.progress;
        const bz = THREE.MathUtils.lerp(-62, 28, p);
        const bx = b.laneOffset + Math.sin(p * Math.PI * 1.5 + b.phase * 0.4) * 11 + 4;
        const by = b.altitudeBase + Math.sin(p * Math.PI * 2 + b.phase) * 1.6;
        b.group.position.set(bx, by, bz);

        const dx = Math.cos(p * Math.PI * 1.5 + b.phase * 0.4) * 15;
        b.group.rotation.y = Math.atan2(dx, 90);
        b.group.rotation.z = -dx * 0.022;

        const flap = Math.sin(elapsed * b.flapRate + b.phase) * 0.58;
        b.leftWing.rotation.z = flap;
        b.rightWing.rotation.z = -flap;
      });

      // 9. Clouds & pollen drift
      cloudGroups.forEach((c) => {
        c.group.position.x += c.speed * delta;
        if (c.group.position.x > 52) c.group.position.x = -52;
      });

      particles.position.y = Math.sin(elapsed * 0.35) * 0.3;
      particles.rotation.y = elapsed * 0.01;

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(renderer, tick, registerTimer);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      cancelAnimationFrame(frameId);
      timers.forEach((id) => clearTimeout(id));
      envTex.dispose();
      disposeSceneResources(scene);
      renderer.dispose();
    };
  }, [enabled]);

  return (
    <div className="absolute inset-0 w-full h-full overflow-hidden bg-[#E9F4EE]">
      {useStaticFallback ? (
        <img
          src={ASSET_IMAGES.heroFarmland}
          alt="Sunlit emerald terraced agricultural fields and village scenery"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover opacity-55"
        />
      ) : (
        <div ref={mountRef} className="w-full h-full" />
      )}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#F4FAF6]/82 via-[#F4FAF6]/28 to-transparent"
      />
    </div>
  );
};
