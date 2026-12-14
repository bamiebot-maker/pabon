import { useSyncExternalStore } from 'react';

export type LightingMood = 'studio_dark' | 'daylight' | 'cyberpunk' | 'sunset';
export type CameraPreset = 'iso' | 'front' | 'top' | 'side';

export interface Part3DSpec {
  id: string;
  label: string;
  shape:
    | 'box'
    | 'rounded_box'
    | 'cylinder'
    | 'sphere'
    | 'cone'
    | 'torus'
    | 'capsule'
    | 'ring'
    | 'plane';
  x: number;
  y: number;
  z: number;
  w: number;
  h: number;
  d: number;
  rx?: number;
  ry?: number;
  rz?: number;
  color: string;
  material?:
    | 'matte'
    | 'metal'
    | 'glass'
    | 'neon'
    | 'wood'
    | 'ceramic'
    | 'carbon'
    | 'solar'
    | 'concrete';
  scaleParam?: string;
  scaleAxis?: 'x' | 'y' | 'z' | 'xy' | 'xz' | 'all';
  posYParam?: string;
  colorParam?: string;
  visibleParam?: string;
  repeatParam?: string;
  repeatAxis?: 'x' | 'y' | 'z';
  repeatSpacing?: number;
  anim?: 'spin_y' | 'pulse' | 'float';
}

export interface ParametricState {
  numbers: Record<string, number>;
  colors: Record<string, string>;
  booleans: Record<string, boolean>;
  hiddenParts: Record<string, boolean>;
  partMaterialOverrides: Record<string, Part3DSpec['material']>;
  partColorOverrides: Record<string, string>;
  mood: LightingMood;
  wireframe: boolean;
  turntable: boolean;
  animateParts: boolean;
  showDimensions: boolean;
  explode: number;
  showGrid: boolean;
  cameraPreset: CameraPreset;
  cameraNonce: number;
  selectedPartId: string | null;
  selectedPart: string | null;
  meshStats: {
    parts: number;
    triangles: number;
    widthM: number;
    heightM: number;
    depthM: number;
  };
}

type Listener = () => void;

class ParametricStore {
  private state: ParametricState = {
    numbers: {},
    colors: {},
    booleans: {},
    hiddenParts: {},
    partMaterialOverrides: {},
    partColorOverrides: {},
    mood: 'studio_dark',
    wireframe: false,
    turntable: true,
    animateParts: true,
    showDimensions: false,
    explode: 0,
    showGrid: true,
    cameraPreset: 'iso',
    cameraNonce: 0,
    selectedPartId: null,
    selectedPart: null,
    meshStats: { parts: 0, triangles: 0, widthM: 0, heightM: 0, depthM: 0 },
  };

  private listeners = new Set<Listener>();

  subscribe = (listener: Listener) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  getSnapshot = () => this.state;

  private emit() {
    this.state = { ...this.state };
    for (const l of this.listeners) l();
  }

  resetForNewScene(mood: LightingMood = 'studio_dark') {
    this.state = {
      numbers: {},
      colors: {},
      booleans: {},
      hiddenParts: {},
      partMaterialOverrides: {},
      partColorOverrides: {},
      mood,
      wireframe: false,
      turntable: true,
      animateParts: true,
      showDimensions: false,
      explode: 0,
      showGrid: true,
      cameraPreset: 'iso',
      cameraNonce: this.state.cameraNonce + 1,
      selectedPartId: null,
      selectedPart: null,
      meshStats: { parts: 0, triangles: 0, widthM: 0, heightM: 0, depthM: 0 },
    };
    this.emit();
  }

  ensureNumber(key: string, defaultValue: number) {
    if (!(key in this.state.numbers)) {
      this.state.numbers = { ...this.state.numbers, [key]: defaultValue };
      this.emit();
    }
  }

  setNumber(key: string, value: number) {
    if (this.state.numbers[key] === value) return;
    this.state.numbers = { ...this.state.numbers, [key]: value };
    this.emit();
  }

  ensureColor(key: string, defaultColor: string) {
    if (!(key in this.state.colors)) {
      this.state.colors = { ...this.state.colors, [key]: defaultColor };
      this.emit();
    }
  }

  setColor(key: string, value: string) {
    if (this.state.colors[key] === value) return;
    this.state.colors = { ...this.state.colors, [key]: value };
    this.emit();
  }

  ensureBoolean(key: string, defaultValue: boolean) {
    if (!(key in this.state.booleans)) {
      this.state.booleans = { ...this.state.booleans, [key]: defaultValue };
      this.emit();
    }
  }

  setBoolean(key: string, value: boolean) {
    if (this.state.booleans[key] === value) return;
    this.state.booleans = { ...this.state.booleans, [key]: value };
    this.emit();
  }

  togglePartHidden(partId: string) {
    const next = !this.state.hiddenParts[partId];
    this.state.hiddenParts = { ...this.state.hiddenParts, [partId]: next };
    this.emit();
  }

  setPartMaterialOverride(partId: string, material: Part3DSpec['material']) {
    this.state.partMaterialOverrides = { ...this.state.partMaterialOverrides, [partId]: material };
    this.emit();
  }

  setPartColorOverride(partId: string, color: string) {
    this.state.partColorOverrides = { ...this.state.partColorOverrides, [partId]: color };
    this.emit();
  }

  applyPreset(patch: {
    numbers?: Record<string, number>;
    colors?: Record<string, string>;
    booleans?: Record<string, boolean>;
    mood?: LightingMood;
  }) {
    if (patch.numbers) this.state.numbers = { ...this.state.numbers, ...patch.numbers };
    if (patch.colors) this.state.colors = { ...this.state.colors, ...patch.colors };
    if (patch.booleans) this.state.booleans = { ...this.state.booleans, ...patch.booleans };
    if (patch.mood) this.state.mood = patch.mood;
    this.emit();
  }

  setMood(mood: LightingMood) {
    this.state.mood = mood;
    this.emit();
  }

  setWireframe(wireframe: boolean) {
    this.state.wireframe = wireframe;
    this.emit();
  }

  setTurntable(turntable: boolean) {
    this.state.turntable = turntable;
    this.emit();
  }

  setAnimateParts(animateParts: boolean) {
    this.state.animateParts = animateParts;
    this.emit();
  }

  setShowDimensions(showDimensions: boolean) {
    this.state.showDimensions = showDimensions;
    this.emit();
  }

  setExplode(explode: number) {
    this.state.explode = explode;
    this.emit();
  }

  setShowGrid(showGrid: boolean) {
    this.state.showGrid = showGrid;
    this.emit();
  }

  setCameraPreset(preset: CameraPreset) {
    this.state.cameraPreset = preset;
    this.state.cameraNonce = this.state.cameraNonce + 1;
    this.emit();
  }

  setSelectedPart(id: string | null, label: string | null) {
    if (this.state.selectedPartId === id && this.state.selectedPart === label) return;
    this.state.selectedPartId = id;
    this.state.selectedPart = label;
    this.emit();
  }

  setMeshStats(
    parts: number,
    triangles: number,
    widthM: number,
    heightM: number,
    depthM: number
  ) {
    const m = this.state.meshStats;
    if (
      m.parts === parts &&
      m.triangles === triangles &&
      m.widthM === widthM &&
      m.heightM === heightM &&
      m.depthM === depthM
    ) {
      return;
    }
    this.state.meshStats = { parts, triangles, widthM, heightM, depthM };
    this.emit();
  }
}

export const parametricStore = new ParametricStore();

export function useParametricState(): ParametricState {
  return useSyncExternalStore(parametricStore.subscribe, parametricStore.getSnapshot);
}
