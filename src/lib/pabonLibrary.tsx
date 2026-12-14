import { useEffect, useState } from 'react';
import { createLibrary, defineComponent, useIsStreaming, useRenderNode } from '@openuidev/react-lang';
import { z } from 'zod/v4';
import { Eye, EyeOff, Layers, Sliders, Sparkles, Palette, ToggleLeft, Wand2 } from 'lucide-react';
import { Viewport3D } from '../components/Viewport3D';
import {
  parametricStore,
  useParametricState,
  type LightingMood,
  type Part3DSpec,
} from './parametricStore';

export const Part3D = defineComponent({
  name: 'Part3D',
  description:
    'A parametric 3D primitive mesh in the Three.js studio scene. Position (x,y,z), size (w,h,d), optional rotation (rx,ry,rz), color hex, material, and optional live bindings to SliderControl/ColorSwatchControl/ToggleControl paramKeys.',
  props: z.object({
    id: z.string(),
    label: z.string(),
    shape: z.enum([
      'box',
      'rounded_box',
      'cylinder',
      'sphere',
      'cone',
      'torus',
      'capsule',
      'ring',
      'plane',
    ]),
    x: z.number(),
    y: z.number(),
    z: z.number(),
    w: z.number(),
    h: z.number(),
    d: z.number(),
    color: z.string(),
    material: z
      .enum(['matte', 'metal', 'glass', 'neon', 'wood', 'ceramic', 'carbon', 'solar', 'concrete'])
      .optional(),
    rx: z.number().optional(),
    ry: z.number().optional(),
    rz: z.number().optional(),
    scaleParam: z.string().optional(),
    scaleAxis: z.enum(['x', 'y', 'z', 'xy', 'xz', 'all']).optional(),
    posYParam: z.string().optional(),
    colorParam: z.string().optional(),
    visibleParam: z.string().optional(),
    repeatParam: z.string().optional(),
    repeatAxis: z.enum(['x', 'y', 'z']).optional(),
    repeatSpacing: z.number().optional(),
    anim: z.enum(['spin_y', 'pulse', 'float']).optional(),
  }),
  component: () => null,
});

export const SliderControl = defineComponent({
  name: 'SliderControl',
  description:
    'Interactive numeric range slider that live-mutates 3D geometry scale, height, or repeated part count at 60fps.',
  props: z.object({
    paramKey: z.string(),
    label: z.string(),
    min: z.number(),
    max: z.number(),
    step: z.number(),
    defaultValue: z.number(),
    unit: z.string().optional(),
  }),
  component: ({ props }) => {
    const state = useParametricState();
    useEffect(() => {
      parametricStore.ensureNumber(props.paramKey, props.defaultValue);
    }, [props.paramKey, props.defaultValue]);

    const val = state.numbers[props.paramKey] ?? props.defaultValue;

    return (
      <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-3 transition hover:border-white/[0.15]">
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 text-xs font-medium text-zinc-200">
            <Sliders className="h-3.5 w-3.5 text-blue-400" />
            {props.label}
          </span>
          <span className="rounded-md bg-white/10 px-2 py-0.5 font-mono text-[11px] font-bold text-white">
            {Number.isInteger(props.step) ? Math.round(val) : val.toFixed(2)}
            {props.unit || ''}
          </span>
        </div>
        <input
          type="range"
          min={props.min}
          max={props.max}
          step={props.step}
          value={val}
          onChange={(e) => parametricStore.setNumber(props.paramKey, Number(e.target.value))}
          className="studio-slider mt-2.5 w-full cursor-pointer"
        />
        <div className="mt-1 flex justify-between font-mono text-[10px] text-zinc-500">
          <span>
            {props.min}
            {props.unit || ''}
          </span>
          <span>
            {props.max}
            {props.unit || ''}
          </span>
        </div>
      </div>
    );
  },
});

export const ColorSwatchControl = defineComponent({
  name: 'ColorSwatchControl',
  description:
    'Interactive color/material palette picker that live-recolors bound 3D parts in the viewport.',
  props: z.object({
    paramKey: z.string(),
    label: z.string(),
    defaultColor: z.string(),
    swatches: z.array(z.string()),
  }),
  component: ({ props }) => {
    const state = useParametricState();
    useEffect(() => {
      parametricStore.ensureColor(props.paramKey, props.defaultColor);
    }, [props.paramKey, props.defaultColor]);

    const current = state.colors[props.paramKey] ?? props.defaultColor;

    return (
      <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-3">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-xs font-medium text-zinc-200">
            <Palette className="h-3.5 w-3.5 text-blue-400" />
            {props.label}
          </span>
          <span className="font-mono text-[10px] uppercase text-zinc-500">{current}</span>
        </div>
        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          {(props.swatches || []).map((hex) => {
            const active = current.toLowerCase() === hex.toLowerCase();
            return (
              <button
                key={hex}
                type="button"
                onClick={() => parametricStore.setColor(props.paramKey, hex)}
                aria-label={`Select color ${hex}`}
                className={`h-6 w-6 rounded-full border-2 transition ${
                  active ? 'scale-110 border-white ring-2 ring-blue-500/70' : 'border-white/20 hover:scale-105'
                }`}
                style={{ backgroundColor: hex }}
              />
            );
          })}
          <label className="ml-auto cursor-pointer rounded-lg border border-white/10 bg-white/5 px-2 py-1 font-mono text-[10px] text-zinc-300 hover:border-white/30">
            Custom
            <input
              type="color"
              value={current}
              onChange={(e) => parametricStore.setColor(props.paramKey, e.target.value)}
              className="sr-only"
            />
          </label>
        </div>
      </div>
    );
  },
});

export const ToggleControl = defineComponent({
  name: 'ToggleControl',
  description:
    'Interactive boolean switch that toggles 3D sub-assemblies (e.g. solar panels, neon sign, roof rack, glowing rings).',
  props: z.object({
    paramKey: z.string(),
    label: z.string(),
    description: z.string().optional(),
    defaultValue: z.boolean(),
  }),
  component: ({ props }) => {
    const state = useParametricState();
    useEffect(() => {
      parametricStore.ensureBoolean(props.paramKey, props.defaultValue);
    }, [props.paramKey, props.defaultValue]);

    const checked = state.booleans[props.paramKey] ?? props.defaultValue;

    return (
      <button
        type="button"
        onClick={() => parametricStore.setBoolean(props.paramKey, !checked)}
        className={`flex w-full items-center justify-between gap-3 rounded-2xl border p-3 text-left transition ${
          checked
            ? 'border-blue-500/40 bg-blue-500/10'
            : 'border-white/[0.08] bg-white/[0.03] hover:border-white/[0.15]'
        }`}
      >
        <div>
          <span className="flex items-center gap-1.5 text-xs font-medium text-zinc-100">
            <ToggleLeft className={`h-3.5 w-3.5 ${checked ? 'text-blue-400' : 'text-zinc-500'}`} />
            {props.label}
          </span>
          {props.description && (
            <p className="mt-0.5 text-[11px] text-zinc-400">{props.description}</p>
          )}
        </div>
        <span
          className={`flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition ${
            checked ? 'bg-blue-500 justify-end' : 'bg-white/15 justify-start'
          }`}
        >
          <span className="h-4 w-4 rounded-full bg-white shadow" />
        </span>
      </button>
    );
  },
});

export const PresetChip = defineComponent({
  name: 'PresetChip',
  description:
    'One-click style/variant remix button that applies a coordinated set of colors, dimensions, toggles, and lighting mood.',
  props: z.object({
    label: z.string(),
    mood: z.enum(['studio_dark', 'daylight', 'cyberpunk', 'sunset']).optional(),
    primaryColorKey: z.string().optional(),
    primaryColor: z.string().optional(),
    accentColorKey: z.string().optional(),
    accentColor: z.string().optional(),
    scaleKey: z.string().optional(),
    scaleValue: z.number().optional(),
  }),
  component: ({ props }) => {
    const apply = () => {
      const colors: Record<string, string> = {};
      const numbers: Record<string, number> = {};
      if (props.primaryColorKey && props.primaryColor) {
        colors[props.primaryColorKey] = props.primaryColor;
      }
      if (props.accentColorKey && props.accentColor) {
        colors[props.accentColorKey] = props.accentColor;
      }
      if (props.scaleKey && typeof props.scaleValue === 'number') {
        numbers[props.scaleKey] = props.scaleValue;
      }
      parametricStore.applyPreset({ colors, numbers, mood: props.mood });
    };

    return (
      <button
        type="button"
        onClick={apply}
        className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.05] px-3 py-1.5 text-[11px] font-semibold text-zinc-200 transition hover:border-white/30 hover:bg-white/10 hover:text-white"
      >
        <Wand2 className="h-3 w-3 text-blue-400" />
        {props.label}
      </button>
    );
  },
});

export const SpecMetric = defineComponent({
  name: 'SpecMetric',
  description: 'Compact CAD specification tile (e.g. footprint, weight, print time, BOM estimate).',
  props: z.object({
    label: z.string(),
    value: z.string(),
  }),
  component: ({ props }) => (
    <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] px-2.5 py-2">
      <span className="block text-[9px] font-semibold uppercase tracking-wider text-zinc-500">
        {props.label}
      </span>
      <span className="mt-0.5 block font-mono text-[11px] font-bold text-zinc-100">{props.value}</span>
    </div>
  ),
});

function extractParts(rawParts: unknown): Part3DSpec[] {
  if (!Array.isArray(rawParts)) return [];
  const out: Part3DSpec[] = [];
  for (const item of rawParts) {
    if (!item || typeof item !== 'object') continue;
    const candidate =
      'props' in item && item.props && typeof item.props === 'object'
        ? (item.props as Partial<Part3DSpec>)
        : (item as Partial<Part3DSpec>);
    if (
      typeof candidate.id === 'string' &&
      typeof candidate.shape === 'string' &&
      typeof candidate.w === 'number' &&
      typeof candidate.h === 'number' &&
      typeof candidate.d === 'number'
    ) {
      out.push({
        id: candidate.id,
        label: candidate.label || candidate.id,
        shape: candidate.shape,
        x: Number(candidate.x || 0),
        y: Number(candidate.y || 0),
        z: Number(candidate.z || 0),
        w: candidate.w,
        h: candidate.h,
        d: candidate.d,
        color: candidate.color || '#3b82f6',
        material: candidate.material || 'matte',
        rx: candidate.rx,
        ry: candidate.ry,
        rz: candidate.rz,
        scaleParam: candidate.scaleParam,
        scaleAxis: candidate.scaleAxis,
        posYParam: candidate.posYParam,
        colorParam: candidate.colorParam,
        visibleParam: candidate.visibleParam,
        repeatParam: candidate.repeatParam,
        repeatAxis: candidate.repeatAxis,
        repeatSpacing: candidate.repeatSpacing,
        anim: candidate.anim,
      });
    }
  }
  return out;
}

const ControlUnion = z.union([
  SliderControl.ref,
  ColorSwatchControl.ref,
  ToggleControl.ref,
]);

export const StudioScene = defineComponent({
  name: 'StudioScene',
  description:
    'Root OpenUI Parametric 3D Studio workspace. Renders a live interactive Three.js PBR viewport from parts[] on the left and bespoke parametric controls[], presets[], and metrics[] on the right.',
  props: z.object({
    title: z.string(),
    subtitle: z.string(),
    category: z.string(),
    mood: z.enum(['studio_dark', 'daylight', 'cyberpunk', 'sunset']).optional(),
    parts: z.array(Part3D.ref),
    controls: z.array(ControlUnion),
    presets: z.array(PresetChip.ref).optional(),
    metrics: z.array(SpecMetric.ref).optional(),
  }),
  component: ({ props }) => {
    const renderNode = useRenderNode();
    const isStreaming = useIsStreaming();
    const state = useParametricState();
    const [inspectorTab, setInspectorTab] = useState<'controls' | 'layers'>('controls');
    const parsedParts = extractParts(props.parts);

    useEffect(() => {
      if (props.mood) {
        parametricStore.setMood(props.mood as LightingMood);
      }
    }, [props.mood]);

    return (
      <div className="relative w-full lg:h-screen lg:overflow-hidden">
        {/* Full-Bleed Edge-to-Edge 3D PBR Studio Canvas */}
        <Viewport3D title={props.title} parts={parsedParts} isStreaming={isStreaming} />

        {/* Right Floating Liquid-Glass Bento Inspector (shadcn/Dribbble Spatial Style) */}
        <aside className="m-3 flex flex-col gap-3 rounded-3xl p-4 glass-panel lg:fixed lg:bottom-6 lg:right-4 lg:top-20 lg:z-20 lg:m-0 lg:w-[344px] lg:overflow-y-auto">
          <div className="border-b border-white/10 pb-3">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 rounded-full border border-blue-400/25 bg-blue-500/15 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-blue-300">
                <Sparkles className="h-3 w-3" />
                {props.category || '3D Parametric'}
              </span>
              <span className="font-mono text-[10px] text-zinc-500">OpenUI Lang</span>
            </div>
            <h2 className="mt-2 font-display text-lg font-bold tracking-tight text-white">
              {props.title}
            </h2>
            <p className="mt-0.5 text-[11px] leading-relaxed text-zinc-400">{props.subtitle}</p>

            {/* shadcn Segmented Tabs: Controls vs Outliner */}
            <div className="mt-3 grid grid-cols-2 gap-1 rounded-xl bg-white/[0.06] p-1">
              <button
                type="button"
                onClick={() => setInspectorTab('controls')}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition ${
                  inspectorTab === 'controls'
                    ? 'bg-white text-zinc-950 shadow-sm'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Sliders className="h-3.5 w-3.5" />
                Controls
              </button>
              <button
                type="button"
                onClick={() => setInspectorTab('layers')}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition ${
                  inspectorTab === 'layers'
                    ? 'bg-white text-zinc-950 shadow-sm'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Layers className="h-3.5 w-3.5" />
                Outliner ({parsedParts.length})
              </button>
            </div>
          </div>

          {props.metrics && props.metrics.length > 0 && (
            <div className="grid grid-cols-3 gap-2">{renderNode(props.metrics)}</div>
          )}

          {inspectorTab === 'controls' ? (
            <>
              {props.presets && props.presets.length > 0 && (
                <div>
                  <span className="mb-2 block font-mono text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                    Style Remixes
                  </span>
                  <div className="flex flex-wrap gap-1.5">{renderNode(props.presets)}</div>
                </div>
              )}

              <div className="space-y-2.5">
                <span className="block font-mono text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                  Parametric Controls
                </span>
                {renderNode(props.controls)}
              </div>
            </>
          ) : (
            <div className="space-y-1.5">
              <span className="block font-mono text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                Scene Mesh Hierarchy
              </span>
              {parsedParts.map((part) => {
                const isHidden = Boolean(state.hiddenParts[part.id]);
                const isSelected = state.selectedPartId === part.id;
                return (
                  <div
                    key={part.id}
                    className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs transition ${
                      isSelected
                        ? 'border-blue-400/60 bg-blue-500/15 text-white'
                        : 'border-white/[0.08] bg-white/[0.03] text-zinc-300 hover:border-white/20'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        parametricStore.setSelectedPart(
                          isSelected ? null : part.id,
                          isSelected ? null : part.label
                        )
                      }
                      className="flex flex-1 items-center gap-2 text-left"
                    >
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full border border-white/30"
                        style={{ backgroundColor: part.color }}
                      />
                      <span className={`truncate font-medium ${isHidden ? 'line-through opacity-40' : ''}`}>
                        {part.label}
                      </span>
                      <span className="ml-auto rounded bg-white/10 px-1.5 py-0.5 font-mono text-[9px] uppercase text-zinc-400">
                        {part.material || 'matte'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => parametricStore.togglePartHidden(part.id)}
                      title={isHidden ? 'Show part' : 'Hide part'}
                      className="rounded-lg p-1 text-zinc-400 hover:bg-white/10 hover:text-white"
                    >
                      {isHidden ? <EyeOff className="h-3.5 w-3.5 text-zinc-600" /> : <Eye className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </aside>
      </div>
    );
  },
});

export const pabonLibrary = createLibrary({
  root: 'StudioScene',
  components: [
    StudioScene,
    Part3D,
    SliderControl,
    ColorSwatchControl,
    ToggleControl,
    PresetChip,
    SpecMetric,
  ],
});
