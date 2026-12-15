import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  afterDraw,
  attachStudioEnvironment,
  createGlobeMapTexture,
  createStudioRenderer,
  detectSoftwareGl,
  disposeSceneResources,
  prefersReducedMotion,
} from './webglUtils';

export interface TradeCorridor {
  id: string;
  label: string;
  lat: number;
  lon: number;
  note: string;
}

export const CONFIGURABLE_CORRIDORS: TradeCorridor[] = [
  {
    id: 'origin-hub',
    label: 'Primary Sourcing & Packhouse Hub',
    lat: 19.9,
    lon: 73.8,
    note: '[Editable Region Placeholder — Configure verified sourcing hubs in Admin CMS]',
  },
  {
    id: 'gcc-corridor',
    label: 'Middle East & Gulf Trade Corridor',
    lat: 25.2,
    lon: 55.3,
    note: '[Editable Trade Corridor — Configure active buyer regions in Admin CMS]',
  },
  {
    id: 'eu-corridor',
    label: 'European Cold-Chain Corridor',
    lat: 51.9,
    lon: 4.5,
    note: '[Editable Trade Corridor — Configure export compliance markets in Admin CMS]',
  },
  {
    id: 'apac-corridor',
    label: 'Southeast Asia & Pacific Corridor',
    lat: 1.35,
    lon: 103.8,
    note: '[Editable Trade Corridor — Configure grain & produce routes in Admin CMS]',
  },
  {
    id: 'na-corridor',
    label: 'North American Processed Foods Corridor',
    lat: 40.7,
    lon: -74.0,
    note: '[Editable Trade Corridor — Configure aseptic & processed export markets in Admin CMS]',
  },
];

function latLonToVec3(lat: number, lon: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  const x = -(radius * Math.sin(phi) * Math.cos(theta));
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return new THREE.Vector3(x, y, z);
}

export const GlobalTradeGlobe3D: React.FC<{ heightClass?: string }> = ({
  heightClass = 'h-[420px] sm:h-[500px]',
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [activeCorridor, setActiveCorridor] = useState<TradeCorridor>(CONFIGURABLE_CORRIDORS[0]);
  const [webglFallback, setWebglFallback] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const reduced = prefersReducedMotion();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = createStudioRenderer(
        container.clientWidth || 640,
        container.clientHeight || 460,
        isSoftwareGl
      );
    } catch {
      setWebglFallback(true);
      return;
    }

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x051b13);
    const envTex = attachStudioEnvironment(scene, renderer);

    const camera = new THREE.PerspectiveCamera(
      40,
      (container.clientWidth || 640) / (container.clientHeight || 460),
      0.1,
      50
    );
    camera.position.set(0.8, 1.5, 5.4);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;
    controls.minDistance = 3.2;
    controls.maxDistance = 8.5;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.autoRotate = !reduced && !isSoftwareGl;
    controls.autoRotateSpeed = 0.65;

    // Lighting
    scene.add(new THREE.AmbientLight(0xd9efe2, 0.7));
    const keyLight = new THREE.DirectionalLight(0xffe1a1, 2.2);
    keyLight.position.set(5, 4, 5);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0x3ecf8e, 1.15);
    rimLight.position.set(-5, -2, -4);
    scene.add(rimLight);

    const globeGroup = new THREE.Group();
    scene.add(globeGroup);

    const globeRadius = 1.68;
    const globeTex = createGlobeMapTexture(renderer);
    const globeMat = new THREE.MeshStandardMaterial({
      map: globeTex,
      roughness: 0.45,
      metalness: 0.18,
    });
    const globeMesh = new THREE.Mesh(new THREE.SphereGeometry(globeRadius, 56, 42), globeMat);
    globeGroup.add(globeMesh);

    // Metallic gold outer orbital rings
    const ringMat = new THREE.MeshPhysicalMaterial({
      color: 0xd4ad53,
      metalness: 0.92,
      roughness: 0.2,
    });
    const orbitRing1 = new THREE.Mesh(new THREE.TorusGeometry(1.94, 0.014, 12, 84), ringMat);
    orbitRing1.rotation.x = Math.PI * 0.42;
    orbitRing1.rotation.y = 0.2;
    globeGroup.add(orbitRing1);

    const orbitRing2 = new THREE.Mesh(new THREE.TorusGeometry(2.06, 0.01, 12, 84), ringMat);
    orbitRing2.rotation.x = -Math.PI * 0.35;
    orbitRing2.rotation.z = 0.35;
    globeGroup.add(orbitRing2);

    // Trade corridor markers & curved arcs from origin hub
    const originVec = latLonToVec3(
      CONFIGURABLE_CORRIDORS[0].lat,
      CONFIGURABLE_CORRIDORS[0].lon,
      globeRadius + 0.03
    );

    const markerMat = new THREE.MeshStandardMaterial({
      color: 0xf4cd74,
      emissive: 0xc59b43,
      emissiveIntensity: 0.65,
      roughness: 0.25,
      metalness: 0.7,
    });
    const arcMat = new THREE.MeshStandardMaterial({
      color: 0xe8c77b,
      emissive: 0x8d6820,
      emissiveIntensity: 0.5,
      roughness: 0.3,
    });

    const markers: THREE.Mesh[] = [];
    CONFIGURABLE_CORRIDORS.forEach((corridor, idx) => {
      const pos = latLonToVec3(corridor.lat, corridor.lon, globeRadius + 0.03);
      const pin = new THREE.Mesh(new THREE.SphereGeometry(idx === 0 ? 0.065 : 0.048, 16, 16), markerMat);
      pin.position.copy(pos);
      pin.userData.corridor = corridor;
      globeGroup.add(pin);
      markers.push(pin);

      if (idx > 0) {
        const mid = originVec.clone().add(pos).multiplyScalar(0.5);
        mid.normalize().multiplyScalar(globeRadius + 0.48);
        const curve = new THREE.QuadraticBezierCurve3(originVec, mid, pos);
        const arcGeo = new THREE.TubeGeometry(curve, 36, 0.012, 8, false);
        const arc = new THREE.Mesh(arcGeo, arcMat);
        globeGroup.add(arc);
      }
    });

    // Raycaster for clicking corridor markers
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    const onPointerDown = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);
      const hits = raycaster.intersectObjects(markers, false);
      if (hits.length > 0) {
        const c = hits[0].object.userData.corridor as TradeCorridor | undefined;
        if (c) setActiveCorridor(c);
      }
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);

    // Orient India / Eurasia toward camera initially
    globeGroup.rotation.y = -2.1;

    let frameId = 0;
    const timers: number[] = [];
    const registerTimer = (id: number) => timers.push(id);

    const tick = () => {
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
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 460;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      cancelAnimationFrame(frameId);
      timers.forEach((id) => clearTimeout(id));
      controls.dispose();
      envTex.dispose();
      disposeSceneResources(scene);
      renderer.dispose();
    };
  }, []);

  return (
    <div className="relative rounded-2xl overflow-hidden border border-[#0B462E]/25 bg-[#051B13] shadow-xl">
      <div className={`w-full ${heightClass} relative`}>
        {webglFallback ? (
          <div className="w-full h-full flex items-center justify-center p-8 text-center text-[#D6E8DF]">
            <p>Interactive 3D Trade Globe requires WebGL support.</p>
          </div>
        ) : (
          <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
        )}
      </div>

      {/* Corridor Selector & Info Strip */}
      <div className="bg-[#062218]/95 border-t border-white/10 p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#E0BE70]">{activeCorridor.label}</p>
          <p className="text-xs text-[#C7DDD1] mt-0.5">{activeCorridor.note}</p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {CONFIGURABLE_CORRIDORS.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setActiveCorridor(c)}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeCorridor.id === c.id
                  ? 'bg-[#C59B43] text-[#062C1E]'
                  : 'bg-[#0C3525] text-[#D7E8DF] hover:bg-[#134A34]'
              }`}
            >
              {c.label.split(' ')[0]} {c.label.split(' ')[1]}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
