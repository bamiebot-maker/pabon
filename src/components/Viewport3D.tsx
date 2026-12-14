import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { OBJExporter } from 'three/examples/jsm/exporters/OBJExporter.js';
import { STLExporter } from 'three/examples/jsm/exporters/STLExporter.js';
import {
  Box,
  Camera,
  Download,
  Grid3X3,
  Layers,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Ruler,
  Sparkles,
  Sun,
  Video,
  X,
  Zap,
} from 'lucide-react';
import { getProceduralTexture } from '../lib/proceduralTextures';
import {
  parametricStore,
  useParametricState,
  type CameraPreset,
  type LightingMood,
  type Part3DSpec,
} from '../lib/parametricStore';

interface Viewport3DProps {
  title: string;
  parts: Part3DSpec[];
  isStreaming?: boolean;
}

const MOOD_CONFIG: Record<
  LightingMood,
  {
    label: string;
    bg: number;
    fog: number;
    key: number;
    fill: number;
    rim: number;
    ambient: number;
    floor: number;
    exposure: number;
  }
> = {
  studio_dark: {
    label: 'Studio Dark',
    bg: 0x070a12,
    fog: 0x070a12,
    key: 0xffffff,
    fill: 0x60a5fa,
    rim: 0x818cf8,
    ambient: 0.65,
    floor: 0x0c1222,
    exposure: 1.16,
  },
  daylight: {
    label: 'Daylight Arch',
    bg: 0xe6eef9,
    fog: 0xe6eef9,
    key: 0xfff8eb,
    fill: 0x93c5fd,
    rim: 0xfde68a,
    ambient: 1.05,
    floor: 0xd8e2f1,
    exposure: 1.08,
  },
  cyberpunk: {
    label: 'Cyberpunk Neon',
    bg: 0x070414,
    fog: 0x070414,
    key: 0x38bdf8,
    fill: 0xe879f9,
    rim: 0x22d3ee,
    ambient: 0.52,
    floor: 0x100824,
    exposure: 1.24,
  },
  sunset: {
    label: 'Sunset Warm',
    bg: 0x160d12,
    fog: 0x160d12,
    key: 0xfdba74,
    fill: 0xf472b6,
    rim: 0x60a5fa,
    ambient: 0.7,
    floor: 0x1e1118,
    exposure: 1.15,
  },
};

function createGeometry(part: Part3DSpec): THREE.BufferGeometry {
  const w = Math.max(0.04, part.w);
  const h = Math.max(0.04, part.h);
  const d = Math.max(0.04, part.d);
  switch (part.shape) {
    case 'rounded_box':
      return new RoundedBoxGeometry(w, h, d, 4, Math.min(w, h, d) * 0.16);
    case 'cylinder':
      return new THREE.CylinderGeometry(w * 0.5, d * 0.5, h, 40);
    case 'sphere':
      return new THREE.SphereGeometry(w * 0.5, 40, 28);
    case 'cone':
      return new THREE.ConeGeometry(w * 0.5, h, 36);
    case 'torus':
      return new THREE.TorusGeometry(w * 0.42, Math.max(0.03, h * 0.2), 24, 56);
    case 'capsule':
      return new THREE.CapsuleGeometry(w * 0.35, Math.max(0.05, h - w * 0.7), 16, 28);
    case 'ring':
      return new THREE.TorusGeometry(w * 0.5, Math.max(0.025, h * 0.12), 18, 56);
    case 'plane':
      return new THREE.BoxGeometry(w, Math.max(0.02, h), d);
    case 'box':
    default:
      // Slightly beveled architectural boxes look dramatically richer under RoomEnvironment
      return new RoundedBoxGeometry(w, h, d, 2, Math.min(0.035, Math.min(w, h, d) * 0.08));
  }
}

function createMaterial(
  colorHex: string,
  matType: Part3DSpec['material'],
  wireframe: boolean,
  isSelected: boolean
): THREE.MeshPhysicalMaterial {
  const color = new THREE.Color(colorHex || '#3b82f6');
  const selectEmissive = isSelected ? new THREE.Color('#3b82f6') : new THREE.Color('#000000');
  const selectIntensity = isSelected ? 0.38 : 0;

  switch (matType) {
    case 'metal':
      return new THREE.MeshPhysicalMaterial({
        color,
        map: getProceduralTexture('brushed'),
        metalness: 0.9,
        roughness: 0.22,
        clearcoat: 0.35,
        emissive: selectEmissive,
        emissiveIntensity: selectIntensity,
        wireframe,
      });
    case 'glass':
      return new THREE.MeshPhysicalMaterial({
        color,
        metalness: 0.05,
        roughness: 0.05,
        transmission: 0.74,
        transparent: true,
        opacity: 0.28,
        depthWrite: false,
        ior: 1.48,
        reflectivity: 0.92,
        emissive: selectEmissive,
        emissiveIntensity: selectIntensity,
        wireframe,
      });
    case 'neon':
      return new THREE.MeshPhysicalMaterial({
        color,
        emissive: color,
        emissiveIntensity: isSelected ? 2.4 : 1.75,
        roughness: 0.16,
        metalness: 0.12,
        wireframe,
      });
    case 'wood':
      return new THREE.MeshPhysicalMaterial({
        color,
        map: getProceduralTexture('wood'),
        metalness: 0.04,
        roughness: 0.72,
        emissive: selectEmissive,
        emissiveIntensity: selectIntensity,
        wireframe,
      });
    case 'carbon':
      return new THREE.MeshPhysicalMaterial({
        color,
        map: getProceduralTexture('carbon'),
        metalness: 0.45,
        roughness: 0.36,
        clearcoat: 0.65,
        emissive: selectEmissive,
        emissiveIntensity: selectIntensity,
        wireframe,
      });
    case 'solar':
      return new THREE.MeshPhysicalMaterial({
        color,
        map: getProceduralTexture('solar'),
        metalness: 0.6,
        roughness: 0.15,
        clearcoat: 0.9,
        emissive: selectEmissive,
        emissiveIntensity: selectIntensity,
        wireframe,
      });
    case 'concrete':
      return new THREE.MeshPhysicalMaterial({
        color,
        map: getProceduralTexture('concrete'),
        metalness: 0.05,
        roughness: 0.88,
        emissive: selectEmissive,
        emissiveIntensity: selectIntensity,
        wireframe,
      });
    case 'ceramic':
      return new THREE.MeshPhysicalMaterial({
        color,
        metalness: 0.12,
        roughness: 0.14,
        clearcoat: 0.85,
        clearcoatRoughness: 0.12,
        emissive: selectEmissive,
        emissiveIntensity: selectIntensity,
        wireframe,
      });
    case 'matte':
    default:
      return new THREE.MeshPhysicalMaterial({
        color,
        metalness: 0.16,
        roughness: 0.56,
        emissive: selectEmissive,
        emissiveIntensity: selectIntensity,
        wireframe,
      });
  }
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function Viewport3D({ title, parts, isStreaming }: Viewport3DProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const state = useParametricState();
  const [exportNote, setExportNote] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isRecordingSpin, setIsRecordingSpin] = useState(false);

  const sceneRef = useRef<THREE.Scene | null>(null);
  const modelGroupRef = useRef<THREE.Group | null>(null);
  const bboxHelperRef = useRef<THREE.Box3Helper | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const gridRef = useRef<THREE.GridHelper | null>(null);
  const floorRef = useRef<THREE.Mesh | null>(null);
  const lightsRef = useRef<{
    ambient: THREE.AmbientLight;
    key: THREE.DirectionalLight;
    fill: THREE.DirectionalLight;
    rim: THREE.PointLight;
  } | null>(null);
  const turntableRef = useRef(state.turntable);
  const animatePartsRef = useRef(state.animateParts);
  turntableRef.current = state.turntable;
  animatePartsRef.current = state.animateParts;

  // Initialize Three.js WebGL PBR Studio with RoomEnvironment
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(MOOD_CONFIG.studio_dark.bg);
    scene.fog = new THREE.FogExp2(MOOD_CONFIG.studio_dark.fog, 0.028);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(
      40,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.1,
      120
    );
    camera.position.set(5.4, 3.8, 6.2);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.16;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Realistic studio reflections via PMREM RoomEnvironment
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.minDistance = 1.8;
    controls.maxDistance = 24;
    controls.maxPolarAngle = Math.PI / 2 - 0.03;
    controls.target.set(0, 1.15, 0);
    controlsRef.current = controls;

    // Studio 3-point + Hemisphere sky/ground lighting
    const hemi = new THREE.HemisphereLight(0xdbeafe, 0x0f172a, 0.55);
    scene.add(hemi);

    const ambient = new THREE.AmbientLight(0xffffff, 0.55);
    scene.add(ambient);

    const key = new THREE.DirectionalLight(0xffffff, 2.3);
    key.position.set(7, 12, 7);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 36;
    key.shadow.camera.left = -9;
    key.shadow.camera.right = 9;
    key.shadow.camera.top = 9;
    key.shadow.camera.bottom = -9;
    key.shadow.bias = -0.0004;
    scene.add(key);

    const fill = new THREE.DirectionalLight(0x60a5fa, 1.1);
    fill.position.set(-8, 5, -5);
    scene.add(fill);

    const rim = new THREE.PointLight(0x818cf8, 2.5, 24);
    rim.position.set(0, 5.5, -6);
    scene.add(rim);

    lightsRef.current = { ambient, key, fill, rim };

    // Reflective studio turntable floor + CAD grid
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(18, 64),
      new THREE.MeshStandardMaterial({
        color: MOOD_CONFIG.studio_dark.floor,
        roughness: 0.68,
        metalness: 0.2,
      })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.01;
    floor.receiveShadow = true;
    scene.add(floor);
    floorRef.current = floor;

    const grid = new THREE.GridHelper(20, 40, 0x3b82f6, 0x1e293b);
    grid.position.y = 0;
    (grid.material as THREE.Material).transparent = true;
    (grid.material as THREE.Material).opacity = 0.34;
    scene.add(grid);
    gridRef.current = grid;

    const modelGroup = new THREE.Group();
    modelGroup.name = 'PabonParametricModel';
    scene.add(modelGroup);
    modelGroupRef.current = modelGroup;

    // Click-to-inspect Raycaster
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const handleClick = (ev: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(modelGroup.children, true);
      if (hits.length > 0) {
        const ud = hits[0].object.userData;
        parametricStore.setSelectedPart(ud?.partId || null, ud?.partLabel || null);
      } else {
        parametricStore.setSelectedPart(null, null);
      }
    };
    renderer.domElement.addEventListener('click', handleClick);

    const ro = new ResizeObserver(() => {
      if (!container) return;
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    const clock = new THREE.Clock();
    let rafId = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      if (turntableRef.current && modelGroupRef.current) {
        modelGroupRef.current.rotation.y += 0.004;
      }
      if (animatePartsRef.current && modelGroupRef.current) {
        for (const child of modelGroupRef.current.children) {
          const anim = child.userData?.anim as string | undefined;
          if (anim === 'spin_y') {
            child.rotation.z += 0.14;
          } else if (anim === 'pulse' && child instanceof THREE.Mesh) {
            const mat = child.material as THREE.MeshPhysicalMaterial;
            if (mat && typeof mat.emissiveIntensity === 'number') {
              mat.emissiveIntensity = 1.4 + Math.sin(t * 4.2) * 0.6;
            }
          } else if (anim === 'float') {
            const baseY = Number(child.userData?.baseY ?? child.position.y);
            child.position.y = baseY + Math.sin(t * 2.5) * 0.06;
          }
        }
      }
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      renderer.domElement.removeEventListener('click', handleClick);
      envTex.dispose();
      pmrem.dispose();
      controls.dispose();
      renderer.dispose();
    };
  }, []);

  // Update lighting mood & grid visibility
  useEffect(() => {
    const scene = sceneRef.current;
    const lights = lightsRef.current;
    const floor = floorRef.current;
    const grid = gridRef.current;
    const renderer = rendererRef.current;
    if (!scene || !lights || !floor || !grid || !renderer) return;

    const cfg = MOOD_CONFIG[state.mood] || MOOD_CONFIG.studio_dark;
    scene.background = new THREE.Color(cfg.bg);
    scene.fog = new THREE.FogExp2(cfg.fog, 0.028);
    renderer.toneMappingExposure = cfg.exposure;
    lights.ambient.intensity = cfg.ambient;
    lights.key.color.setHex(cfg.key);
    lights.fill.color.setHex(cfg.fill);
    lights.rim.color.setHex(cfg.rim);
    (floor.material as THREE.MeshStandardMaterial).color.setHex(cfg.floor);
    grid.visible = state.showGrid;
  }, [state.mood, state.showGrid]);

  // Camera presets
  useEffect(() => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    const target = new THREE.Vector3(0, 1.15, 0);
    if (state.cameraPreset === 'front') cam.position.set(0, 1.85, 7.2);
    else if (state.cameraPreset === 'top') cam.position.set(0.01, 8.8, 0.01);
    else if (state.cameraPreset === 'side') cam.position.set(7.2, 1.85, 0);
    else cam.position.set(5.4, 3.8, 6.2);
    ctrl.target.copy(target);
    ctrl.update();
  }, [state.cameraPreset, state.cameraNonce]);

  // Rebuild parametric 3D meshes + CAD bounding box calipers
  useEffect(() => {
    const group = modelGroupRef.current;
    const scene = sceneRef.current;
    if (!group || !scene) return;

    if (bboxHelperRef.current) {
      scene.remove(bboxHelperRef.current);
      bboxHelperRef.current.dispose();
      bboxHelperRef.current = null;
    }

    while (group.children.length > 0) {
      const child = group.children[0];
      group.remove(child);
      child.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
    }

    let meshCount = 0;
    let triangleCount = 0;

    for (const part of parts) {
      if (state.hiddenParts[part.id]) continue;
      if (part.visibleParam && state.booleans[part.visibleParam] === false) continue;

      const resolvedColor =
        state.partColorOverrides[part.id] ||
        (part.colorParam && state.colors[part.colorParam]) ||
        part.color;
      const resolvedMaterial = state.partMaterialOverrides[part.id] || part.material;
      const scaleVal =
        part.scaleParam && typeof state.numbers[part.scaleParam] === 'number'
          ? state.numbers[part.scaleParam]
          : 1;
      const posYDelta =
        part.posYParam && typeof state.numbers[part.posYParam] === 'number'
          ? state.numbers[part.posYParam]
          : 0;
      const repeatCount =
        part.repeatParam && typeof state.numbers[part.repeatParam] === 'number'
          ? Math.max(1, Math.min(16, Math.round(state.numbers[part.repeatParam])))
          : 1;

      const spacing = part.repeatSpacing ?? 0.55;
      const repeatAxis = part.repeatAxis || 'x';
      const offsetStart = -((repeatCount - 1) * spacing) / 2;
      const isSelected = state.selectedPartId === part.id;

      for (let i = 0; i < repeatCount; i++) {
        const geom = createGeometry(part);
        const mat = createMaterial(resolvedColor, resolvedMaterial, state.wireframe, isSelected);
        const mesh = new THREE.Mesh(geom, mat);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.name = `${part.id}_${i}`;

        const sx =
          part.scaleAxis === 'x' || part.scaleAxis === 'xy' || part.scaleAxis === 'xz' || part.scaleAxis === 'all'
            ? scaleVal
            : 1;
        const sy =
          part.scaleAxis === 'y' || part.scaleAxis === 'xy' || part.scaleAxis === 'all' ? scaleVal : 1;
        const sz =
          part.scaleAxis === 'z' || part.scaleAxis === 'xz' || part.scaleAxis === 'all' ? scaleVal : 1;
        mesh.scale.set(Math.max(0.1, sx), Math.max(0.1, sy), Math.max(0.1, sz));

        const repOffset = repeatCount > 1 ? offsetStart + i * spacing : 0;
        const ex = part.x * 0.45 * state.explode;
        const ey = Math.max(0.25, part.y * 0.55) * state.explode;
        const ez = part.z * 0.45 * state.explode;

        const finalY = part.y + posYDelta + (repeatAxis === 'y' ? repOffset : 0) + ey;
        mesh.position.set(
          part.x + (repeatAxis === 'x' ? repOffset : 0) + ex,
          finalY,
          part.z + (repeatAxis === 'z' ? repOffset : 0) + ez
        );
        mesh.rotation.set(part.rx || 0, part.ry || 0, part.rz || 0);
        mesh.userData = {
          partId: part.id,
          partLabel: part.label,
          anim: part.anim,
          baseY: finalY,
        };

        group.add(mesh);
        meshCount += 1;
        triangleCount += geom.index
          ? Math.round(geom.index.count / 3)
          : Math.round(geom.attributes.position.count / 3);
      }
    }

    const box = new THREE.Box3().setFromObject(group);
    const size = new THREE.Vector3();
    box.getSize(size);
    if (state.showDimensions && meshCount > 0) {
      const helper = new THREE.Box3Helper(box, new THREE.Color('#38bdf8'));
      scene.add(helper);
      bboxHelperRef.current = helper;
    }

    parametricStore.setMeshStats(
      meshCount,
      triangleCount,
      Number.isFinite(size.x) ? Number(size.x.toFixed(2)) : 0,
      Number.isFinite(size.y) ? Number(size.y.toFixed(2)) : 0,
      Number.isFinite(size.z) ? Number(size.z.toFixed(2)) : 0
    );
  }, [
    parts,
    state.numbers,
    state.colors,
    state.booleans,
    state.hiddenParts,
    state.partMaterialOverrides,
    state.partColorOverrides,
    state.wireframe,
    state.explode,
    state.selectedPartId,
    state.showDimensions,
  ]);

  const safeSlug =
    (title || 'pabon-model')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'pabon-model';

  const notifyExport = (msg: string) => {
    setExportNote(msg);
    setTimeout(() => setExportNote(null), 2600);
  };

  const exportGLB = () => {
    const group = modelGroupRef.current;
    if (!group) return;
    const exporter = new GLTFExporter();
    exporter.parse(
      group,
      (result) => {
        const blob =
          result instanceof ArrayBuffer
            ? new Blob([result], { type: 'model/gltf-binary' })
            : new Blob([JSON.stringify(result, null, 2)], { type: 'application/json' });
        triggerDownload(blob, `${safeSlug}.glb`);
        notifyExport(`Exported ${safeSlug}.glb (Blender / Vision Pro ready)`);
      },
      () => notifyExport('GLB export failed'),
      { binary: true }
    );
  };

  const exportOBJ = () => {
    const group = modelGroupRef.current;
    if (!group) return;
    const exporter = new OBJExporter();
    const objText = exporter.parse(group);
    triggerDownload(new Blob([objText], { type: 'text/plain' }), `${safeSlug}.obj`);
    notifyExport(`Exported ${safeSlug}.obj`);
  };

  const exportSTL = () => {
    const group = modelGroupRef.current;
    if (!group) return;
    const exporter = new STLExporter();
    const stl = exporter.parse(group, { binary: true });
    const copy = new Uint8Array(stl.byteLength);
    copy.set(new Uint8Array(stl.buffer, stl.byteOffset, stl.byteLength));
    triggerDownload(new Blob([copy.buffer], { type: 'application/octet-stream' }), `${safeSlug}.stl`);
    notifyExport(`Exported ${safeSlug}.stl (3D print ready)`);
  };

  const exportPNG = () => {
    const renderer = rendererRef.current;
    if (!renderer) return;
    renderer.domElement.toBlob((blob) => {
      if (!blob) return;
      triggerDownload(blob, `${safeSlug}-render.png`);
      notifyExport(`Saved ${safeSlug}-render.png`);
    }, 'image/png');
  };

  const recordSpinVideo = () => {
    const renderer = rendererRef.current;
    if (!renderer || isRecordingSpin || typeof MediaRecorder === 'undefined') {
      notifyExport('Video recording not supported in this browser');
      return;
    }
    const stream = renderer.domElement.captureStream(30);
    const chunks: Blob[] = [];
    const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
      ? 'video/webm;codecs=vp9'
      : 'video/webm';
    const recorder = new MediaRecorder(stream, { mimeType });
    const prevTurntable = parametricStore.getSnapshot().turntable;
    parametricStore.setTurntable(true);
    setIsRecordingSpin(true);
    notifyExport('Recording 4s 360° turntable clip...');

    recorder.ondataavailable = (ev) => {
      if (ev.data.size > 0) chunks.push(ev.data);
    };
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: 'video/webm' });
      triggerDownload(blob, `${safeSlug}-360-spin.webm`);
      setIsRecordingSpin(false);
      parametricStore.setTurntable(prevTurntable);
      notifyExport(`Saved ${safeSlug}-360-spin.webm (ready for X!)`);
    };
    recorder.start();
    setTimeout(() => {
      if (recorder.state === 'recording') recorder.stop();
    }, 4200);
  };

  const toggleFullscreen = () => {
    const el = wrapperRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen?.().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  return (
    <div
      ref={wrapperRef}
      className="relative flex h-[54vh] min-h-[420px] w-full flex-col overflow-hidden bg-[#09090b] lg:h-screen"
    >
      {/* Left Floating Vertical Tool Rail (Spline / Dribbble Style) */}
      <div className="pointer-events-auto absolute left-4 top-20 z-20 hidden flex-col items-center gap-1 rounded-2xl p-1.5 glass-pill sm:flex">
        {(['iso', 'front', 'top', 'side'] as CameraPreset[]).map((preset) => (
          <button
            key={preset}
            type="button"
            onClick={() => parametricStore.setCameraPreset(preset)}
            className={`w-10 rounded-xl py-1.5 font-mono text-[10px] font-bold uppercase transition ${
              state.cameraPreset === preset
                ? 'bg-white text-zinc-950 shadow-sm'
                : 'text-zinc-400 hover:bg-white/10 hover:text-white'
            }`}
          >
            {preset}
          </button>
        ))}
        <div className="my-1 h-px w-6 bg-white/10" />
        <button
          type="button"
          title="Auto-Turntable (Space)"
          onClick={() => parametricStore.setTurntable(!state.turntable)}
          className={`flex h-9 w-9 items-center justify-center rounded-xl transition ${
            state.turntable ? 'bg-blue-500/20 text-blue-300' : 'text-zinc-400 hover:bg-white/10 hover:text-white'
          }`}
        >
          {state.turntable ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
        </button>
        <button
          type="button"
          title="Live Part Animations (Rotors / Pulse)"
          onClick={() => parametricStore.setAnimateParts(!state.animateParts)}
          className={`flex h-9 w-9 items-center justify-center rounded-xl transition ${
            state.animateParts ? 'bg-blue-500/20 text-blue-300' : 'text-zinc-400 hover:bg-white/10 hover:text-white'
          }`}
        >
          <Zap className="h-4 w-4" />
        </button>
        <button
          type="button"
          title="CAD Dimension Calipers"
          onClick={() => parametricStore.setShowDimensions(!state.showDimensions)}
          className={`flex h-9 w-9 items-center justify-center rounded-xl transition ${
            state.showDimensions ? 'bg-blue-500/20 text-blue-300' : 'text-zinc-400 hover:bg-white/10 hover:text-white'
          }`}
        >
          <Ruler className="h-4 w-4" />
        </button>
        <button
          type="button"
          title="Wireframe CAD (W)"
          onClick={() => parametricStore.setWireframe(!state.wireframe)}
          className={`flex h-9 w-9 items-center justify-center rounded-xl transition ${
            state.wireframe ? 'bg-blue-500/20 text-blue-300' : 'text-zinc-400 hover:bg-white/10 hover:text-white'
          }`}
        >
          <Box className="h-4 w-4" />
        </button>
        <button
          type="button"
          title="Toggle Grid (G)"
          onClick={() => parametricStore.setShowGrid(!state.showGrid)}
          className={`flex h-9 w-9 items-center justify-center rounded-xl transition ${
            state.showGrid ? 'bg-blue-500/20 text-blue-300' : 'text-zinc-400 hover:bg-white/10 hover:text-white'
          }`}
        >
          <Grid3X3 className="h-4 w-4" />
        </button>
        <button
          type="button"
          title={`Lighting: ${MOOD_CONFIG[state.mood].label}`}
          onClick={() => {
            const moods: LightingMood[] = ['studio_dark', 'daylight', 'cyberpunk', 'sunset'];
            const next = moods[(moods.indexOf(state.mood) + 1) % moods.length];
            parametricStore.setMood(next);
          }}
          className="flex h-9 w-9 items-center justify-center rounded-xl text-zinc-400 transition hover:bg-white/10 hover:text-white"
        >
          <Sun className="h-4 w-4" />
        </button>
        <button
          type="button"
          title="Reset Camera"
          onClick={() => parametricStore.setCameraPreset('iso')}
          className="flex h-9 w-9 items-center justify-center rounded-xl text-zinc-400 transition hover:bg-white/10 hover:text-white"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
        <button
          type="button"
          title="Fullscreen Cinema View"
          onClick={toggleFullscreen}
          className="flex h-9 w-9 items-center justify-center rounded-xl text-zinc-400 transition hover:bg-white/10 hover:text-white"
        >
          {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
        </button>
      </div>

      {/* Live Telemetry & Explode Pill (Bottom-Left) */}
      <div className="pointer-events-auto absolute bottom-4 left-4 z-20 flex flex-wrap items-center gap-2 lg:bottom-6">
        <div className="flex items-center gap-2 rounded-full px-3.5 py-2 glass-pill">
          <span
            className={`h-2 w-2 rounded-full ${
              isStreaming ? 'animate-ping bg-sky-400' : 'bg-emerald-400'
            }`}
          />
          <span className="font-mono text-[11px] font-semibold text-zinc-200">
            {isStreaming
              ? 'STREAMING OPENUI...'
              : `${state.meshStats.parts} PARTS · ${state.meshStats.triangles.toLocaleString()} TRIS`}
          </span>
          {state.showDimensions && state.meshStats.parts > 0 && (
            <span className="rounded bg-sky-500/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-sky-300">
              {state.meshStats.widthM}×{state.meshStats.heightM}×{state.meshStats.depthM}m
            </span>
          )}
        </div>

        <div className="hidden items-center gap-2 rounded-full px-3.5 py-2 glass-pill md:flex">
          <Layers className="h-3.5 w-3.5 text-blue-400" />
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-zinc-400">
            Explode
          </span>
          <input
            type="range"
            min={0}
            max={1.4}
            step={0.05}
            value={state.explode}
            onChange={(e) => parametricStore.setExplode(Number(e.target.value))}
            className="studio-slider w-20"
          />
        </div>
      </div>

      {/* Floating Export Dock (Top-Center-Left or Bottom-Right on mobile, sits cleanly above bottom right) */}
      <div className="pointer-events-auto absolute bottom-4 right-4 z-20 flex flex-wrap items-center gap-1 rounded-full p-1.5 glass-pill lg:bottom-6 lg:right-[376px]">
        <button
          type="button"
          onClick={exportGLB}
          className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-zinc-950 transition hover:bg-zinc-200"
        >
          <Download className="h-3.5 w-3.5" />
          .GLB
        </button>
        <button
          type="button"
          onClick={exportOBJ}
          className="rounded-full px-2.5 py-1.5 font-mono text-[11px] font-semibold text-zinc-300 transition hover:bg-white/10 hover:text-white"
        >
          .OBJ
        </button>
        <button
          type="button"
          onClick={exportSTL}
          className="rounded-full px-2.5 py-1.5 font-mono text-[11px] font-semibold text-zinc-300 transition hover:bg-white/10 hover:text-white"
        >
          .STL
        </button>
        <button
          type="button"
          onClick={exportPNG}
          title="Save Studio PNG Render"
          className="rounded-full p-1.5 text-zinc-300 transition hover:bg-white/10 hover:text-white"
        >
          <Camera className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={recordSpinVideo}
          disabled={isRecordingSpin}
          title="Record 4s 360° Turntable Video for X"
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 font-mono text-[10px] font-bold transition ${
            isRecordingSpin
              ? 'animate-pulse bg-red-500/30 text-red-200'
              : 'bg-blue-500/20 text-blue-200 hover:bg-blue-500/35'
          }`}
        >
          <Video className="h-3.5 w-3.5" />
          {isRecordingSpin ? 'REC' : '360°'}
        </button>
      </div>

      {/* Interactive Floating Per-Part Material & Color Editor */}
      {state.selectedPart && state.selectedPartId && (
        <div className="absolute left-20 top-20 z-20 flex flex-wrap items-center gap-2 rounded-2xl px-3.5 py-2 glass-panel">
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold text-blue-300">
            <Sparkles className="h-3.5 w-3.5 text-blue-400" />
            {state.selectedPart}
          </span>
          <span className="h-3.5 w-px bg-white/10" />
          <div className="flex flex-wrap items-center gap-1">
            {(['matte', 'metal', 'glass', 'neon', 'carbon', 'wood', 'ceramic'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => parametricStore.setPartMaterialOverride(state.selectedPartId!, m)}
                className={`rounded-lg px-2 py-0.5 font-mono text-[10px] font-semibold uppercase transition ${
                  state.partMaterialOverrides[state.selectedPartId!] === m
                    ? 'bg-white text-zinc-950'
                    : 'bg-white/5 text-zinc-300 hover:bg-white/15'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
          <input
            type="color"
            title="Override part color"
            value={state.partColorOverrides[state.selectedPartId] || '#3b82f6'}
            onChange={(e) => parametricStore.setPartColorOverride(state.selectedPartId!, e.target.value)}
            className="h-5 w-6 cursor-pointer rounded border border-white/15 bg-transparent"
          />
          <button
            type="button"
            onClick={() => parametricStore.setSelectedPart(null, null)}
            className="rounded-md p-0.5 text-zinc-400 hover:text-white"
            aria-label="Close part editor"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Full-Bleed Three.js Canvas */}
      <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />

      {exportNote && (
        <div className="absolute bottom-20 left-1/2 z-30 -translate-x-1/2 rounded-full border border-emerald-400/35 bg-zinc-950/90 px-4 py-2 font-mono text-xs font-semibold text-emerald-300 shadow-2xl backdrop-blur-xl">
          {exportNote}
        </div>
      )}
    </div>
  );
}
