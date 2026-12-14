# Pabon — OpenUI Parametric 3D Studio

> Built for **Burn The Chat — OpenUI Buildathon** (Dec 2026) · Track: **Wildcard**  
> **Burn the wall of text.** Describe any 3D object and watch **OpenUI Lang** (`@openuidev/react-lang@1.3.0`) stream a live, interactive **Three.js PBR 3D model** alongside bespoke parametric sliders, material color swatches, sub-assembly toggles, style remixes, and 1-click **`.GLB` / `.OBJ` / `.STL` / `.PNG`** exports.

## Why Pabon?
Typical AI chat answers 3D/product design prompts with a useless wall of text. **Pabon** uses OpenUI Lang as a **live parametric 3D CAD format**:
- **Real Official OpenUI SDK (`@openuidev/react-lang@1.3.0`):** `StudioScene`, `Part3D`, `SliderControl`, `ColorSwatchControl`, `ToggleControl`, `PresetChip`, and `SpecMetric` are defined with `defineComponent` + `createLibrary` + `zod/v4` and rendered progressively by `<Renderer />`.
- **Assembles Live While Streaming:** Watch each `Part3D` mesh appear in Three.js as OpenUI Lang streams line-by-line.
- **60 FPS Parametric Reactivity:** Drag sliders (span, roof height, solar panel count, rotor diameter, keycap columns, exploded view), swap PBR materials/colors, toggle lighting moods (`Studio Dark`, `Daylight`, `Cyberpunk`, `Sunset`), and click any 3D mesh to inspect its part label.
- **Real 3D File Exports:** Download production-ready **`.GLB`** (Blender / Unity / Apple Vision Pro), **`.OBJ`**, **`.STL`** (3D printing), or **`.PNG`** studio snapshots.
- **Live Editable OpenUI Lang Source:** Open the code drawer, edit any `Part3D` or `SliderControl` line live, and watch the 3D scene hot-reload instantly.

## Quickstart
```bash
npm install
npm run dev
```
- Frontend: `http://localhost:5174`
- Backend: `http://localhost:4100`

### Production Build & Tests
```bash
npm run build
npm test
npm start
```
