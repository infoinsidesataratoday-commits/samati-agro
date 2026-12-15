import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RotateCcw, Layers, Sun, Play, Pause, ChevronDown, ChevronUp } from 'lucide-react';
import type { ModelSpecimenType } from '../../lib/types';
import {
  afterDraw,
  attachStudioEnvironment,
  createRadialShadowTexture,
  createStudioRenderer,
  createWoodGrainTexture,
  detectSoftwareGl,
  disposeSceneResources,
  prefersReducedMotion,
} from './webglUtils';

interface InteractiveModelViewer3DProps {
  initialModel?: ModelSpecimenType;
  accentColor?: string;
  title?: string;
  allowModelSwitch?: boolean;
  heightClass?: string;
}

type LightingMood = 'sunrise' | 'daylight' | 'studio';

interface ExplodablePart {
  mesh: THREE.Object3D;
  basePos: THREE.Vector3;
  explodeOffset: THREE.Vector3;
}

const MODEL_LABELS: Record<ModelSpecimenType, string> = {
  orchard_crate: 'Export Orchard Crate',
  grain_silo: 'Grain Quality Vessel',
  botanical_pack: 'Processed Export Pack',
  citrus_harvest: 'Graded Produce Tray',
};

export const InteractiveModelViewer3D: React.FC<InteractiveModelViewer3DProps> = ({
  initialModel = 'orchard_crate',
  accentColor = '#0F6845',
  title = 'Interactive 3D Product & Specimen Viewer',
  allowModelSwitch = true,
  heightClass = 'h-[480px] sm:h-[540px]',
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [modelType, setModelType] = useState<ModelSpecimenType>(initialModel);
  const [lightingMood, setLightingMood] = useState<LightingMood>('sunrise');
  const [exploded, setExploded] = useState<boolean>(false);
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);
  const [webglError, setWebglError] = useState<boolean>(false);

  const stateRef = useRef({
    modelType: initialModel,
    lightingMood: 'sunrise' as LightingMood,
    exploded: false,
    autoRotate: true,
    resetRequested: false,
  });

  useEffect(() => {
    setModelType(initialModel);
  }, [initialModel]);

  useEffect(() => {
    stateRef.current.modelType = modelType;
    stateRef.current.lightingMood = lightingMood;
    stateRef.current.exploded = exploded;
    stateRef.current.autoRotate = autoRotate;
  }, [modelType, lightingMood, exploded, autoRotate]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const reduced = prefersReducedMotion();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = createStudioRenderer(
        container.clientWidth || 720,
        container.clientHeight || 500,
        isSoftwareGl
      );
    } catch {
      setWebglError(true);
      return;
    }

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b261c);
    scene.fog = new THREE.Fog(0x0b261c, 12, 28);
    const envTex = attachStudioEnvironment(scene, renderer);

    const camera = new THREE.PerspectiveCamera(
      40,
      (container.clientWidth || 720) / (container.clientHeight || 500),
      0.1,
      60
    );
    const defaultCamPos = new THREE.Vector3(4.3, 3.1, 4.9);
    const defaultTarget = new THREE.Vector3(0, 0.75, 0);
    camera.position.copy(defaultCamPos);

    // OrbitControls: full rotate, zoom, pan
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(defaultTarget);
    controls.enableRotate = true;
    controls.enableZoom = true;
    controls.enablePan = true;
    controls.minDistance = 2.6;
    controls.maxDistance = 11.5;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.autoRotateSpeed = 1.1;

    // Dynamic lighting rig (Ambient + Hemisphere + Shadow-casting Directional Key + Rim)
    const ambientLight = new THREE.AmbientLight(0xf3f7f4, 0.55);
    scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight(0xfff1d0, 0x0a291d, 0.7);
    scene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight(0xffe1a8, 2.35);
    dirLight.position.set(5.5, 7.5, 4.5);
    if (!isSoftwareGl) {
      dirLight.castShadow = true;
      dirLight.shadow.mapSize.width = 2048;
      dirLight.shadow.mapSize.height = 2048;
      dirLight.shadow.camera.near = 1;
      dirLight.shadow.camera.far = 22;
      dirLight.shadow.camera.left = -4.5;
      dirLight.shadow.camera.right = 4.5;
      dirLight.shadow.camera.top = 4.5;
      dirLight.shadow.camera.bottom = -4.5;
      dirLight.shadow.bias = -0.0005;
      dirLight.shadow.normalBias = 0.02;
    }
    scene.add(dirLight);

    const rimLight = new THREE.DirectionalLight(0x6fd9a4, 1.1);
    rimLight.position.set(-5, 3.5, -5);
    scene.add(rimLight);

    // Ground stage + architectural stepped plinth + radial contact shadow
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x0c2c20,
      roughness: 0.9,
      metalness: 0.05,
    });
    const floorMesh = new THREE.Mesh(new THREE.CircleGeometry(14, 64), floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.receiveShadow = !isSoftwareGl;
    scene.add(floorMesh);

    const plinthPoints = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(2.1, 0),
      new THREE.Vector2(2.1, 0.14),
      new THREE.Vector2(1.92, 0.22),
      new THREE.Vector2(0, 0.22),
    ];
    const plinthGeo = new THREE.LatheGeometry(plinthPoints, 48);
    const plinthMat = new THREE.MeshStandardMaterial({
      color: 0xe6ebe6,
      roughness: 0.48,
      metalness: 0.08,
    });
    const plinthMesh = new THREE.Mesh(plinthGeo, plinthMat);
    plinthMesh.receiveShadow = !isSoftwareGl;
    plinthMesh.castShadow = !isSoftwareGl;
    scene.add(plinthMesh);

    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(4.4, 4.4),
      new THREE.MeshBasicMaterial({
        map: createRadialShadowTexture(),
        transparent: true,
        depthWrite: false,
        opacity: 0.52,
      })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.23;
    scene.add(shadowPlane);

    const woodTex = createWoodGrainTexture(renderer);

    // Shared PBR Materials
    const woodMat = new THREE.MeshStandardMaterial({
      map: woodTex,
      roughness: 0.72,
      metalness: 0.05,
    });
    const goldMat = new THREE.MeshPhysicalMaterial({
      color: 0xc9a045,
      metalness: 0.92,
      roughness: 0.18,
      clearcoat: 0.4,
    });
    const emeraldMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(accentColor),
      metalness: 0.18,
      roughness: 0.34,
      clearcoat: 0.75,
    });
    const fruitCrimsonMat = new THREE.MeshPhysicalMaterial({
      color: 0x9f2030,
      roughness: 0.28,
      metalness: 0.05,
      clearcoat: 0.85,
      clearcoatRoughness: 0.18,
    });
    const citrusMat = new THREE.MeshPhysicalMaterial({
      color: 0xe59424,
      roughness: 0.42,
      metalness: 0.02,
      clearcoat: 0.35,
    });
    const grainMat = new THREE.MeshStandardMaterial({
      color: 0xdab468,
      roughness: 0.82,
      metalness: 0.05,
    });
    const steelMat = new THREE.MeshPhysicalMaterial({
      color: 0xd6dde0,
      metalness: 0.9,
      roughness: 0.22,
      anisotropy: 0.6,
    });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xe8fff4,
      metalness: 0.0,
      roughness: 0.08,
      transmission: isSoftwareGl ? 0 : 0.88,
      transparent: true,
      opacity: isSoftwareGl ? 0.35 : 1,
      ior: 1.52,
      thickness: 0.4,
      depthWrite: false,
    });

    const specimenRoot = new THREE.Group();
    specimenRoot.position.y = 0.23;
    scene.add(specimenRoot);

    let activeParts: ExplodablePart[] = [];
    let currentBuiltModel: ModelSpecimenType | null = null;

    const addPart = (
      parent: THREE.Group,
      mesh: THREE.Object3D,
      explodeOffset: THREE.Vector3
    ) => {
      mesh.traverse((c) => {
        if ((c as THREE.Mesh).isMesh) {
          c.castShadow = !isSoftwareGl;
          c.receiveShadow = !isSoftwareGl;
        }
      });
      parent.add(mesh);
      activeParts.push({
        mesh,
        basePos: mesh.position.clone(),
        explodeOffset,
      });
    };

    const buildSpecimen = (type: ModelSpecimenType) => {
      while (specimenRoot.children.length > 0) {
        const child = specimenRoot.children[0];
        specimenRoot.remove(child);
      }
      activeParts = [];

      if (type === 'orchard_crate') {
        // 1. Crate base floor
        const baseBoard = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.12, 1.6), woodMat);
        baseBoard.position.y = 0.06;
        addPart(specimenRoot, baseBoard, new THREE.Vector3(0, 0, 0));

        // 2. Crate perimeter slatted walls (4 rails)
        const walls = new THREE.Group();
        const railGeoLong = new THREE.BoxGeometry(2.26, 0.48, 0.09);
        const railGeoShort = new THREE.BoxGeometry(0.09, 0.48, 1.66);
        const fWall = new THREE.Mesh(railGeoLong, woodMat);
        fWall.position.set(0, 0.36, 0.76);
        const bWall = new THREE.Mesh(railGeoLong, woodMat);
        bWall.position.set(0, 0.36, -0.76);
        const lWall = new THREE.Mesh(railGeoShort, woodMat);
        lWall.position.set(-1.08, 0.36, 0);
        const rWall = new THREE.Mesh(railGeoShort, woodMat);
        rWall.position.set(1.08, 0.36, 0);
        walls.add(fWall, bWall, lWall, rWall);
        addPart(specimenRoot, walls, new THREE.Vector3(0, 0.25, 0));

        // 3. Emerald protective insert liner
        const liner = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.06, 1.42), emeraldMat);
        liner.position.y = 0.15;
        addPart(specimenRoot, liner, new THREE.Vector3(0, 0.45, 0));

        // 4-7. Orchard Fruits (6 sculpted fruits with stems & leaves)
        const fruitGroup = new THREE.Group();
        const offsets = [
          [-0.58, 0.46, -0.34],
          [0, 0.46, -0.34],
          [0.58, 0.46, -0.34],
          [-0.58, 0.46, 0.34],
          [0, 0.46, 0.34],
          [0.58, 0.46, 0.34],
        ];
        const fruitProfile = [
          new THREE.Vector2(0, 0),
          new THREE.Vector2(0.18, 0.05),
          new THREE.Vector2(0.27, 0.22),
          new THREE.Vector2(0.24, 0.4),
          new THREE.Vector2(0.12, 0.5),
          new THREE.Vector2(0, 0.48),
        ];
        const fruitGeo = new THREE.LatheGeometry(fruitProfile, 24);
        offsets.forEach(([x, y, z], idx) => {
          const single = new THREE.Group();
          const body = new THREE.Mesh(fruitGeo, idx % 2 === 0 ? fruitCrimsonMat : emeraldMat);
          const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.02, 0.14, 8), woodMat);
          stem.position.y = 0.52;
          const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.02, 0.06), emeraldMat);
          leaf.position.set(0.06, 0.54, 0);
          leaf.rotation.z = 0.4;
          single.add(body, stem, leaf);
          single.position.set(x, y - 0.26, z);
          fruitGroup.add(single);
        });
        addPart(specimenRoot, fruitGroup, new THREE.Vector3(0, 0.95, 0));

        // 8. Metallic Gold Samati Quality Plaque
        const plaque = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.22, 0.04), goldMat);
        plaque.position.set(0, 0.38, 0.83);
        addPart(specimenRoot, plaque, new THREE.Vector3(0, 0.25, 0.55));
      } else if (type === 'grain_silo') {
        // 1. Tripod Steel Support Frame
        const baseRing = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.05, 16, 48), steelMat);
        baseRing.rotation.x = Math.PI / 2;
        baseRing.position.y = 0.12;
        addPart(specimenRoot, baseRing, new THREE.Vector3(0, 0, 0));

        // 2. Tapered Hopper Cone
        const hopper = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.36, 0.72, 32), emeraldMat);
        hopper.position.y = 0.62;
        addPart(specimenRoot, hopper, new THREE.Vector3(0, 0.2, 0));

        // 3. Glass Sight Cylinder
        const glassChamber = new THREE.Mesh(
          new THREE.CylinderGeometry(0.92, 0.92, 1.05, 36, 1, true),
          glassMat
        );
        glassChamber.position.y = 1.48;
        glassChamber.renderOrder = 5;
        addPart(specimenRoot, glassChamber, new THREE.Vector3(0, 0.65, 0));

        // 4. Inner Golden Grain Core
        const grainCore = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.84, 0.85, 32), grainMat);
        grainCore.position.y = 1.38;
        addPart(specimenRoot, grainCore, new THREE.Vector3(0, 0.4, 0));

        // 5. Brushed Brass Collar Band
        const collar = new THREE.Mesh(new THREE.TorusGeometry(0.96, 0.055, 16, 48), goldMat);
        collar.rotation.x = Math.PI / 2;
        collar.position.y = 2.02;
        addPart(specimenRoot, collar, new THREE.Vector3(0, 1.0, 0));

        // 6. Precision Domed Lid
        const lid = new THREE.Mesh(
          new THREE.SphereGeometry(0.94, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.45),
          steelMat
        );
        lid.position.y = 1.98;
        addPart(specimenRoot, lid, new THREE.Vector3(0, 1.35, 0));

        // 7. Top Brass Finial Cap
        const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.22, 24), goldMat);
        finial.position.y = 2.86;
        addPart(specimenRoot, finial, new THREE.Vector3(0, 1.65, 0));
      } else if (type === 'botanical_pack') {
        // 1. Export Display Pedestal Tray
        const tray = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.14, 1.45), woodMat);
        tray.position.y = 0.07;
        addPart(specimenRoot, tray, new THREE.Vector3(0, 0, 0));

        // 2. Main Aseptic Emerald Tin / Drum
        const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.45, 36), emeraldMat);
        drum.position.set(-0.42, 0.86, 0);
        addPart(specimenRoot, drum, new THREE.Vector3(-0.35, 0.3, 0));

        // 3. Gold Sealing Ribs on Drum
        const rib1 = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.025, 12, 42), goldMat);
        rib1.rotation.x = Math.PI / 2;
        rib1.position.set(-0.42, 1.35, 0);
        addPart(specimenRoot, rib1, new THREE.Vector3(-0.35, 0.85, 0));

        // 4. Drum Lid
        const drumLid = new THREE.Mesh(new THREE.CylinderGeometry(0.57, 0.57, 0.1, 36), steelMat);
        drumLid.position.set(-0.42, 1.62, 0);
        addPart(specimenRoot, drumLid, new THREE.Vector3(-0.35, 1.15, 0));

        // 5. Retail Export Carton (Extruded beveled prism)
        const cartonShape = new THREE.Shape();
        cartonShape.moveTo(-0.4, -0.35);
        cartonShape.lineTo(0.4, -0.35);
        cartonShape.lineTo(0.4, 0.35);
        cartonShape.lineTo(-0.4, 0.35);
        cartonShape.closePath();
        const cartonGeo = new THREE.ExtrudeGeometry(cartonShape, {
          depth: 1.1,
          bevelEnabled: true,
          bevelThickness: 0.04,
          bevelSize: 0.04,
          bevelSegments: 3,
        });
        cartonGeo.rotateX(-Math.PI / 2);
        const carton = new THREE.Mesh(cartonGeo, steelMat);
        carton.position.set(0.55, 0.18, 0);
        addPart(specimenRoot, carton, new THREE.Vector3(0.42, 0.4, 0));

        // 6. Gold Emblem Band on Carton
        const band = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.24, 0.78), goldMat);
        band.position.set(0.55, 0.72, 0);
        addPart(specimenRoot, band, new THREE.Vector3(0.42, 0.85, 0));
      } else {
        // citrus_harvest
        // 1. Circular Brass-Rimmed Bamboo Tray
        const dish = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.15, 0.18, 48), woodMat);
        dish.position.y = 0.09;
        addPart(specimenRoot, dish, new THREE.Vector3(0, 0, 0));

        const rim = new THREE.Mesh(new THREE.TorusGeometry(1.34, 0.035, 14, 56), goldMat);
        rim.rotation.x = Math.PI / 2;
        rim.position.y = 0.18;
        addPart(specimenRoot, rim, new THREE.Vector3(0, 0.35, 0));

        // 2-6. Pyramidal Harvest Cluster (7 citrus / orchard spheres + green leaves)
        const cluster = new THREE.Group();
        const coords = [
          [0, 0.42, 0],
          [0.56, 0.4, 0.22],
          [-0.56, 0.4, 0.22],
          [0.34, 0.4, -0.5],
          [-0.34, 0.4, -0.5],
          [0, 0.84, -0.08],
        ];
        coords.forEach(([x, y, z], idx) => {
          const item = new THREE.Group();
          const orb = new THREE.Mesh(
            new THREE.SphereGeometry(0.31, 24, 20),
            idx === 5 ? emeraldMat : citrusMat
          );
          orb.scale.y = 0.9;
          const calyx = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.01, 0.08, 6), emeraldMat);
          calyx.position.y = 0.28;
          item.add(orb, calyx);
          item.position.set(x, y, z);
          cluster.add(item);
        });
        addPart(specimenRoot, cluster, new THREE.Vector3(0, 0.75, 0));
      }

      currentBuiltModel = type;
    };

    buildSpecimen(stateRef.current.modelType);

    let explodeFactor = 0;
    let frameId = 0;
    const timers: number[] = [];
    const registerTimer = (id: number) => timers.push(id);
    const clock = new THREE.Clock();

    const onContextLost = (e: Event) => {
      e.preventDefault();
      cancelAnimationFrame(frameId);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const tick = () => {
      const delta = Math.min(clock.getDelta(), 0.05);
      const st = stateRef.current;

      if (st.modelType !== currentBuiltModel) {
        buildSpecimen(st.modelType);
      }

      // Dynamic lighting mood adjustments
      if (st.lightingMood === 'sunrise') {
        dirLight.color.lerp(new THREE.Color(0xffd791), 0.08);
        dirLight.intensity = THREE.MathUtils.damp(dirLight.intensity, 2.45, 5, delta);
        dirLight.position.lerp(new THREE.Vector3(6.2, 5.2, 4.2), 0.08);
        hemiLight.color.setHex(0xffe9b5);
        ambientLight.intensity = 0.55;
      } else if (st.lightingMood === 'daylight') {
        dirLight.color.lerp(new THREE.Color(0xffffff), 0.08);
        dirLight.intensity = THREE.MathUtils.damp(dirLight.intensity, 2.1, 5, delta);
        dirLight.position.lerp(new THREE.Vector3(4.0, 9.0, 5.0), 0.08);
        hemiLight.color.setHex(0xe5f4ff);
        ambientLight.intensity = 0.75;
      } else {
        dirLight.color.lerp(new THREE.Color(0xeef6f1), 0.08);
        dirLight.intensity = THREE.MathUtils.damp(dirLight.intensity, 1.85, 5, delta);
        dirLight.position.lerp(new THREE.Vector3(-4.5, 6.5, 5.5), 0.08);
        hemiLight.color.setHex(0xcbe8d7);
        ambientLight.intensity = 0.42;
      }

      // Smooth exploded assembly damping
      const targetExplode = st.exploded ? 1 : 0;
      explodeFactor = THREE.MathUtils.damp(explodeFactor, targetExplode, 6, delta);
      activeParts.forEach((p) => {
        p.mesh.position.copy(p.basePos).addScaledVector(p.explodeOffset, explodeFactor);
      });

      if (st.resetRequested) {
        camera.position.copy(defaultCamPos);
        controls.target.copy(defaultTarget);
        st.resetRequested = false;
      }

      controls.autoRotate = st.autoRotate && !reduced && !isSoftwareGl;
      controls.update();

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
      const w = container.clientWidth || 720;
      const h = container.clientHeight || 500;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      cancelAnimationFrame(frameId);
      timers.forEach((id) => clearTimeout(id));
      controls.dispose();
      envTex.dispose();
      disposeSceneResources(scene);
      renderer.dispose();
    };
  }, [accentColor]);

  return (
    <div className="relative w-full rounded-2xl overflow-hidden border border-[#0B462E]/20 bg-[#082218] shadow-xl">
      {/* Top minimal HUD header */}
      <div className="pointer-events-none absolute top-4 left-4 right-4 z-10 flex items-center justify-between gap-4">
        <div className="pointer-events-auto bg-[#071E15]/92 border border-white/15 rounded-lg px-3.5 py-2">
          <p className="text-xs font-medium text-[#E0BE70] tracking-wide">
            {MODEL_LABELS[modelType]}
          </p>
          <p className="text-xs text-[#D3E4DB] truncate max-w-[260px] sm:max-w-md">{title}</p>
        </div>
        <div className="hidden sm:block bg-[#071E15]/92 border border-white/15 rounded-lg px-3 py-1.5 text-[11px] text-[#B7D2C5] whitespace-nowrap">
          Drag to rotate · Scroll to zoom · Right-drag to pan
        </div>
      </div>

      {/* WebGL Canvas Container */}
      <div className={`w-full ${heightClass} relative`}>
        {webglError ? (
          <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center text-[#D7E8DF]">
            <p className="font-editorial text-2xl font-semibold text-white">
              3D Preview Unavailable on This Device
            </p>
            <p className="text-sm text-[#B7D2C5] mt-2 max-w-md">
              WebGL hardware context could not be initialized. Please enable graphics acceleration
              to inspect interactive 3D agricultural specimens.
            </p>
          </div>
        ) : (
          <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
        )}
      </div>

      {/* Collapsible Bottom Control Dock (zero side-panel occlusion, no backdrop-filter over WebGL) */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 w-[min(94%,820px)] flex flex-col items-center">
        <button
          type="button"
          onClick={() => setDockCollapsed((v) => !v)}
          className="mb-1.5 inline-flex items-center gap-1.5 rounded-md bg-[#071E15]/95 border border-white/15 px-3 py-1 text-[11px] font-medium text-[#E0BE70] hover:bg-[#0D3324] transition-colors cursor-pointer whitespace-nowrap"
          aria-expanded={!dockCollapsed}
        >
          {dockCollapsed ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          <span>{dockCollapsed ? 'Show 3D Controls' : 'Hide 3D Controls'}</span>
        </button>

        {!dockCollapsed && (
          <div className="w-full rounded-xl bg-[#071E15]/95 border border-white/15 px-3 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-white">
            {allowModelSwitch && (
              <div className="flex flex-wrap items-center gap-1 bg-[#0B2D20] p-1 rounded-lg">
                {(Object.keys(MODEL_LABELS) as ModelSpecimenType[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setModelType(key)}
                    className={`px-2.5 py-1 rounded-md font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      modelType === key
                        ? 'bg-[#0F6845] text-white'
                        : 'text-[#BFD6CA] hover:text-white'
                    }`}
                  >
                    {MODEL_LABELS[key]}
                  </button>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-1.5">
              <div className="flex items-center gap-1 bg-[#0B2D20] p-1 rounded-lg">
                <Sun className="w-3.5 h-3.5 text-[#E0BE70] ml-1.5" aria-hidden="true" />
                {(['sunrise', 'daylight', 'studio'] as LightingMood[]).map((mood) => (
                  <button
                    key={mood}
                    type="button"
                    onClick={() => setLightingMood(mood)}
                    className={`px-2 py-1 rounded-md capitalize transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      lightingMood === mood
                        ? 'bg-[#C59B43] text-[#062C1E] font-semibold'
                        : 'text-[#BFD6CA] hover:text-white'
                    }`}
                  >
                    {mood}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setExploded((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  exploded
                    ? 'bg-[#C59B43] text-[#062C1E] border-[#C59B43] font-semibold'
                    : 'bg-[#0B2D20] text-[#D7E8DF] border-white/10 hover:border-[#C59B43]/50'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>{exploded ? 'Assemble' : 'Explode'}</span>
              </button>

              <button
                type="button"
                onClick={() => setAutoRotate((v) => !v)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#0B2D20] text-[#D7E8DF] border border-white/10 hover:border-white/30 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                aria-label={autoRotate ? 'Pause auto rotation' : 'Resume auto rotation'}
              >
                {autoRotate ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{autoRotate ? 'Pause' : 'Rotate'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  stateRef.current.resetRequested = true;
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#0B2D20] text-[#D7E8DF] border border-white/10 hover:border-white/30 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
