export interface SceneTemplate {
  id: string;
  title: string;
  shortPrompt: string;
  category: string;
  keywords: string[];
  typicalChatWall: string;
  openuiLang: string;
}

export const SCENE_TEMPLATES: SceneTemplate[] = [
  {
    id: 'tiny-house',
    title: 'Solar Eco Tiny House',
    shortPrompt: 'Design a minimalist architectural tiny house with solar roof & glass facade',
    category: 'Architecture',
    keywords: ['house', 'cabin', 'home', 'solar', 'architect', 'villa', 'building', 'tiny'],
    typicalChatWall: `Sure! Here is a 6-paragraph description of how you could design a minimalist tiny house:
1. Start with a concrete foundation slab roughly 4.6m × 3.2m.
2. Add cedar or dark matte cladding on the side walls with a large glass front window.
3. Place a pitched roof overhang to provide shade and mount 3–6 monocrystalline solar panels.
4. Consider adding a wooden deck with stairs and warm 3000K interior lighting.
(No 3D preview, no sliders, no material remix, no GLB/STL export — just a wall of text.)`,
    openuiLang: `root = StudioScene("Solar Eco Tiny House", "Off-grid modular cabin with interior lounge, solar array & glazing", "Architecture", "daylight", [p1, p2, p3, p3b, p3c, p4, p4m, p5, p6a, p6b, p6c, p7, p8, p9, p10, p11, p12], [c1, c2, c3, c4, c5, c6], [r1, r2, r3], [m1, m2, m3])
p1 = Part3D("plinth", "Concrete Plinth", "box", 0, 0.14, 0, 4.8, 0.28, 3.4, "#64748b", "concrete", 0, 0, 0, "houseWidth", "x")
p2 = Part3D("deck", "Timber Entry Deck", "box", 0, 0.22, 1.95, 4.4, 0.14, 0.95, "#b45309", "wood", 0, 0, 0, "houseWidth", "x", 0, "trimColor")
p3 = Part3D("backWall", "Rear Insulated Wall", "box", 0, 1.28, -1.32, 4.2, 2.0, 0.24, "#1e293b", "matte", 0, 0, 0, "houseWidth", "x", 0, "wallColor")
p3b = Part3D("leftWall", "Left Side Cladding Wall", "box", -1.98, 1.28, -0.05, 0.24, 2.0, 2.65, "#1e293b", "matte", 0, 0, 0, null, null, 0, "wallColor")
p3c = Part3D("rightWall", "Right Side Cladding Wall", "box", 1.98, 1.28, -0.05, 0.24, 2.0, 2.65, "#1e293b", "matte", 0, 0, 0, null, null, 0, "wallColor")
p4 = Part3D("glassFront", "Panoramic Glass Facade", "box", -0.35, 1.28, 1.26, 2.8, 1.75, 0.06, "#38bdf8", "glass")
p4m = Part3D("windowMullion", "Anodized Window Mullion", "box", -0.35, 1.28, 1.26, 0.08, 1.85, 0.1, "#0f172a", "metal")
p5 = Part3D("door", "Timber Entry Door", "box", 1.38, 1.15, 1.26, 0.72, 1.65, 0.09, "#92400e", "wood", 0, 0, 0, null, null, 0, "trimColor")
p6a = Part3D("interiorSofa", "Interior Lounge Sofa", "rounded_box", -0.45, 0.62, -0.65, 1.85, 0.52, 0.72, "#e2e8f0", "matte")
p6b = Part3D("interiorTable", "Walnut Coffee Table", "rounded_box", -0.45, 0.48, 0.22, 1.1, 0.26, 0.56, "#92400e", "wood", 0, 0, 0, null, null, 0, "trimColor")
p6c = Part3D("pendantLamp", "Warm Ceiling Pendant Light", "sphere", -0.45, 1.92, -0.1, 0.42, 0.42, 0.42, "#fbbf24", "neon", 0, 0, 0, null, null, 0, null, "interiorLights", null, null, null, "pulse")
p7 = Part3D("roofMain", "Cantilevered Roof Slab", "box", 0, 2.48, 0.05, 5.1, 0.22, 3.55, "#0f172a", "metal", 0.08, 0, 0, "houseWidth", "x", "roofLift")
p8 = Part3D("solarArray", "Solar PV Panel Array", "box", 0, 2.66, -0.1, 0.72, 0.07, 1.65, "#1d4ed8", "solar", 0.08, 0, 0, null, null, "roofLift", null, "showSolar", "solarCount", "x", 0.84)
p9 = Part3D("pillarL", "Left Porch Column", "cylinder", -2.05, 1.32, 1.55, 0.14, 2.18, 0.14, "#94a3b8", "metal")
p10 = Part3D("pillarR", "Right Porch Column", "cylinder", 2.05, 1.32, 1.55, 0.14, 2.18, 0.14, "#94a3b8", "metal")
p11 = Part3D("chimney", "Thermal Flue Stack", "cylinder", -1.55, 2.92, -0.85, 0.26, 0.95, 0.26, "#475569", "metal", 0, 0, 0, null, null, "roofLift")
p12 = Part3D("planter", "Entry Planter Box", "rounded_box", -1.65, 0.45, 2.15, 0.85, 0.36, 0.42, "#22c55e", "matte", 0, 0, 0, null, null, 0, null, "showGarden")
c1 = SliderControl("houseWidth", "Cabin Span Scale", 0.75, 1.35, 0.05, 1.0, "x")
c2 = SliderControl("roofLift", "Roof Clearance", -0.1, 0.45, 0.05, 0.0, "m")
c3 = SliderControl("solarCount", "Solar Panels", 1, 5, 1, 4, " pcs")
c4 = ColorSwatchControl("wallColor", "Exterior Cladding", "#1e293b", ["#1e293b", "#f8fafc", "#3f3f46", "#14532d", "#7c2d12", "#1d4ed8"])
c5 = ColorSwatchControl("trimColor", "Timber Accent", "#b45309", ["#b45309", "#d97706", "#78350f", "#475569", "#0f172a"])
c6 = ToggleControl("showSolar", "Rooftop Solar Array", "Toggle monocrystalline PV panels", true)
r1 = PresetChip("Nordic Snow", "daylight", "wallColor", "#f8fafc", "trimColor", "#b45309", "houseWidth", 1.1)
r2 = PresetChip("Obsidian Night", "studio_dark", "wallColor", "#1e293b", "trimColor", "#78350f", "houseWidth", 1.0)
r3 = PresetChip("Sunset Desert", "sunset", "wallColor", "#7c2d12", "trimColor", "#d97706", "houseWidth", 1.2)
m1 = SpecMetric("Footprint", "16.3 m²")
m2 = SpecMetric("Solar Peak", "2.4 kW")
m3 = SpecMetric("Export", "GLB / STL")`,
  },
  {
    id: 'coffee-kiosk',
    title: 'Cyber Espresso Kiosk',
    shortPrompt: 'Design a futuristic cyberpunk street coffee kiosk with neon sign & bar stools',
    category: 'Retail Pod',
    keywords: ['coffee', 'kiosk', 'cafe', 'shop', 'cyber', 'neon', 'espresso', 'bar', 'store'],
    typicalChatWall: `Here is a conceptual text breakdown of a cyberpunk coffee kiosk:
- Dimensions: 4m wide × 2.8m tall steel container frame.
- Lighting: Cyan and magenta LED strips around the fascia.
- Seating: 3–5 bar stools along the front counter with an espresso machine inside.
(No live 3D inspection, no neon swatch switching, no stool count slider, no exportable 3D model.)`,
    openuiLang: `root = StudioScene("Cyber Espresso Kiosk", "Modular neon street cafe pod with parametric seating", "Retail Pod", "cyberpunk", [p1, p2, p3, p4, p5, p6, p7, p8, p9, p10, p11, p12], [c1, c2, c3, c4, c5, c6], [r1, r2, r3], [m1, m2, m3])
p1 = Part3D("floor", "Steel Platform Base", "box", 0, 0.12, 0, 4.6, 0.24, 3.6, "#0f172a", "metal", 0, 0, 0, "kioskScale", "x")
p2 = Part3D("shell", "Kiosk Core Enclosure", "box", 0, 1.35, -0.35, 3.8, 2.25, 2.2, "#1e293b", "matte", 0, 0, 0, "kioskScale", "x", 0, "bodyColor")
p3 = Part3D("window", "Serving Counter Glass", "box", 0, 1.55, 0.78, 3.1, 1.05, 0.08, "#38bdf8", "glass", 0, 0, 0, "kioskScale", "x")
p4 = Part3D("counter", "Cantilevered Espresso Bar", "box", 0, 0.96, 1.12, 3.9, 0.12, 0.72, "#cbd5e1", "metal", 0, 0, 0, "kioskScale", "x")
p5 = Part3D("awning", "Angled Rain Canopy", "box", 0, 2.38, 1.18, 4.1, 0.1, 1.05, "#2563eb", "matte", 0.24, 0, 0, "kioskScale", "x", 0, "neonColor", "showAwning")
p6 = Part3D("neonSign", "Roof Neon Halo Bar", "box", 0, 2.66, 0.78, 3.4, 0.18, 0.14, "#38bdf8", "neon", 0, 0, 0, "kioskScale", "x", 0, "neonColor", "showNeon")
p7 = Part3D("neonRing", "Holographic Coffee Emblem", "torus", 0, 3.18, 0.75, 0.88, 0.28, 0.88, "#38bdf8", "neon", 0, 0, 0, null, null, 0, "neonColor", "showNeon", null, null, null, "float")
p8 = Part3D("espresso", "Dual-Group Espresso Machine", "box", -0.85, 1.3, 0.25, 0.85, 0.56, 0.52, "#e2e8f0", "metal")
p9 = Part3D("grinder", "Conical Burr Grinder", "cylinder", 0.15, 1.28, 0.25, 0.34, 0.52, 0.34, "#0f172a", "ceramic")
p10 = Part3D("stoolLegs", "Bar Stool Pedestals", "cylinder", 0, 0.38, 1.58, 0.12, 0.58, 0.12, "#94a3b8", "metal", 0, 0, 0, null, null, 0, null, null, "stoolCount", "x", 0.82)
p11 = Part3D("stoolTops", "Bar Stool Cushions", "cylinder", 0, 0.7, 1.58, 0.42, 0.1, 0.42, "#38bdf8", "matte", 0, 0, 0, null, null, 0, "neonColor", null, "stoolCount", "x", 0.82)
p12 = Part3D("menuBoard", "Illuminated Side Menu", "box", 1.96, 1.48, 0.15, 0.08, 1.15, 0.85, "#e879f9", "neon", 0, 0, 0, null, null, 0, "neonColor", "showNeon")
c1 = SliderControl("kioskScale", "Kiosk Width", 0.8, 1.3, 0.05, 1.0, "x")
c2 = SliderControl("stoolCount", "Bar Stools", 1, 5, 1, 4, " seats")
c3 = ColorSwatchControl("bodyColor", "Chassis Finish", "#1e293b", ["#1e293b", "#0f172a", "#312e81", "#f8fafc", "#3f3f46"])
c4 = ColorSwatchControl("neonColor", "Neon Accent", "#38bdf8", ["#38bdf8", "#e879f9", "#22d3ee", "#f59e0b", "#10b981", "#f43f5e"])
c5 = ToggleControl("showNeon", "Neon Signage & Emblem", "Toggle emissive roof sign & menu", true)
c6 = ToggleControl("showAwning", "Front Rain Canopy", "Toggle angled street awning", true)
r1 = PresetChip("Tokyo Cyan", "cyberpunk", "bodyColor", "#0f172a", "neonColor", "#22d3ee", "kioskScale", 1.05)
r2 = PresetChip("Lagos Sunset", "sunset", "bodyColor", "#1e293b", "neonColor", "#f59e0b", "kioskScale", 1.15)
r3 = PresetChip("Clean Minimal", "daylight", "bodyColor", "#f8fafc", "neonColor", "#2563eb", "kioskScale", 1.0)
m1 = SpecMetric("Capacity", "420 cups/d")
m2 = SpecMetric("Power", "3.2 kW")
m3 = SpecMetric("Export", "GLB / OBJ")`,
  },
  {
    id: 'mech-keyboard',
    title: 'CNC 65% Mechanical Keyboard',
    shortPrompt: 'Build a custom CNC aluminum 65% mechanical keyboard with RGB underglow & rotary knob',
    category: 'Industrial Design',
    keywords: ['keyboard', 'keycap', 'mech', 'rgb', 'desk', 'hardware', 'gadget', 'tech'],
    typicalChatWall: `A custom 65% mechanical keyboard typically features:
- A 6063 CNC aluminum case with a 6.5° typing angle.
- PBT double-shot keycaps across 5 rows plus a 6.25u spacebar.
- A brass or anodized rotary encoder knob in the top-right corner and an acrylic RGB diffuser.
(Text only — you can't spin it, swap keycap colorways, toggle RGB underglow, or export a 3D file.)`,
    openuiLang: `root = StudioScene("CNC 65% Mechanical Keyboard", "Gasket-mount anodized deck with rotary encoder & RGB", "Industrial Design", "studio_dark", [p1, p2, p3, p4, p5, p6, p7, p8, p9, p10], [c1, c2, c3, c4, c5], [r1, r2, r3], [m1, m2, m3])
p1 = Part3D("baseCase", "CNC Aluminum Lower Case", "box", 0, 0.22, 0, 5.2, 0.34, 2.05, "#1e293b", "metal", 0.09, 0, 0, "boardScale", "x", 0, "caseColor")
p2 = Part3D("rgbStrip", "Frosted Acrylic RGB Underglow", "box", 0, 0.08, 0, 5.28, 0.08, 2.12, "#38bdf8", "neon", 0.09, 0, 0, "boardScale", "x", 0, "accentColor", "showRgb")
p3 = Part3D("plate", "Brushed Brass Switch Plate", "box", 0, 0.4, 0, 4.9, 0.06, 1.82, "#d97706", "metal", 0.09, 0, 0, "boardScale", "x")
p4 = Part3D("row1", "Number Row Keycaps", "box", -0.25, 0.56, -0.62, 0.32, 0.22, 0.32, "#e2e8f0", "ceramic", 0.09, 0, 0, null, null, 0, "keyColor", null, "keyCols", "x", 0.38)
p5 = Part3D("row2", "QWERTY Row Keycaps", "box", -0.25, 0.53, -0.22, 0.32, 0.22, 0.32, "#e2e8f0", "ceramic", 0.09, 0, 0, null, null, 0, "keyColor", null, "keyCols", "x", 0.38)
p6 = Part3D("row3", "Home Row Keycaps", "box", -0.25, 0.5, 0.18, 0.32, 0.22, 0.32, "#e2e8f0", "ceramic", 0.09, 0, 0, null, null, 0, "keyColor", null, "keyCols", "x", 0.38)
p7 = Part3D("spacebar", "6.25u Sculpted Spacebar", "box", -0.2, 0.46, 0.62, 2.2, 0.2, 0.34, "#2563eb", "ceramic", 0.09, 0, 0, null, null, 0, "accentColor")
p8 = Part3D("enterKey", "Accent Enter Key", "box", 1.92, 0.5, 0.18, 0.68, 0.22, 0.32, "#2563eb", "ceramic", 0.09, 0, 0, null, null, 0, "accentColor")
p9 = Part3D("knob", "Knurled Rotary Volume Knob", "cylinder", 2.12, 0.62, -0.64, 0.38, 0.36, 0.38, "#f59e0b", "metal", 0.09, 0, 0, null, null, 0, null, "showKnob")
p10 = Part3D("usbPort", "USB-C Aviator Connector", "cylinder", -1.65, 0.3, -1.22, 0.16, 0.55, 0.16, "#94a3b8", "metal", 1.57, 0, 0)
c1 = SliderControl("boardScale", "Chassis Width", 0.85, 1.2, 0.05, 1.0, "x")
c2 = SliderControl("keyCols", "Keycap Columns", 6, 12, 1, 10, " keys")
c3 = ColorSwatchControl("caseColor", "Anodized Case", "#1e293b", ["#1e293b", "#0f172a", "#e2e8f0", "#1e3a8a", "#3f3f46", "#7f1d1d"])
c4 = ColorSwatchControl("accentColor", "Accent & RGB Glow", "#2563eb", ["#2563eb", "#38bdf8", "#f43f5e", "#10b981", "#a855f7", "#f59e0b"])
c5 = ToggleControl("showRgb", "Acrylic RGB Underglow", "Toggle bottom perimeter LED diffuser", true)
r1 = PresetChip("Cyber Cobalt", "studio_dark", "caseColor", "#0f172a", "accentColor", "#38bdf8", "boardScale", 1.0)
r2 = PresetChip("Apple Silver", "daylight", "caseColor", "#e2e8f0", "accentColor", "#2563eb", "boardScale", 1.0)
r3 = PresetChip("Eva Neon", "cyberpunk", "caseColor", "#1e293b", "accentColor", "#a855f7", "boardScale", 1.05)
m1 = SpecMetric("Angle", "6.5° Tilt")
m2 = SpecMetric("Mount", "Poron Gasket")
m3 = SpecMetric("Weight", "1.42 kg")`,
  },
  {
    id: 'quad-drone',
    title: 'AeroX Autonomous Quad-Drone',
    shortPrompt: 'Design a carbon-fiber autonomous 4K cinema quadcopter drone with shrouded rotors',
    category: 'Robotics',
    keywords: ['drone', 'quad', 'robot', 'uav', 'flight', 'rotor', 'camera', 'aerial'],
    typicalChatWall: `An autonomous quadcopter cinema drone consists of a carbon-fiber core, 4 diagonally braced motor arms, 4 brushless motors with ducted propeller guards, a 3-axis stabilized camera gimbal underneath, and dual landing skids.`,
    openuiLang: `root = StudioScene("AeroX Autonomous Quad-Drone", "Carbon-fiber 4K cinema UAV with ducted rotors & LiDAR", "Robotics", "studio_dark", [p1, p2, p3, p4, p5, p6, p7, p8, p9, p10, p11, p12, p13], [c1, c2, c3, c4, c5], [r1, r2, r3], [m1, m2, m3])
p1 = Part3D("core", "Carbon Fuselage Core", "rounded_box", 0, 1.35, 0, 1.45, 0.42, 1.85, "#1e293b", "carbon", 0, 0, 0, null, null, "hoverHeight", "bodyColor")
p2 = Part3D("lidar", "Top LiDAR Sensor Dome", "cylinder", 0, 1.68, 0.15, 0.62, 0.24, 0.62, "#2563eb", "ceramic", 0, 0, 0, null, null, "hoverHeight", "accentColor")
p3 = Part3D("camera", "4K Gimbal Camera Pod", "sphere", 0, 0.96, 0.55, 0.56, 0.56, 0.56, "#0f172a", "metal", 0, 0, 0, null, null, "hoverHeight")
p4 = Part3D("lens", "Optical Cinema Lens", "cylinder", 0, 0.96, 0.84, 0.26, 0.18, 0.26, "#38bdf8", "glass", 1.57, 0, 0, null, null, "hoverHeight")
p5 = Part3D("arm1", "Diagonal Rotor Arm A", "box", 0, 1.36, 0, 4.4, 0.12, 0.22, "#334155", "metal", 0, 0.785, 0, null, null, "hoverHeight")
p6 = Part3D("arm2", "Diagonal Rotor Arm B", "box", 0, 1.36, 0, 4.4, 0.12, 0.22, "#334155", "metal", 0, -0.785, 0, null, null, "hoverHeight")
p7 = Part3D("ringFL", "Front-Left Rotor Guard", "torus", -1.55, 1.44, 1.55, 1.32, 0.34, 1.32, "#2563eb", "neon", 1.57, 0, 0, "rotorScale", "all", "hoverHeight", "accentColor", "showGuards", null, null, null, "spin_y")
p8 = Part3D("ringFR", "Front-Right Rotor Guard", "torus", 1.55, 1.44, 1.55, 1.32, 0.34, 1.32, "#2563eb", "neon", 1.57, 0, 0, "rotorScale", "all", "hoverHeight", "accentColor", "showGuards", null, null, null, "spin_y")
p9 = Part3D("ringRL", "Rear-Left Rotor Guard", "torus", -1.55, 1.44, -1.55, 1.32, 0.34, 1.32, "#2563eb", "neon", 1.57, 0, 0, "rotorScale", "all", "hoverHeight", "accentColor", "showGuards", null, null, null, "spin_y")
p10 = Part3D("ringRR", "Rear-Right Rotor Guard", "torus", 1.55, 1.44, -1.55, 1.32, 0.34, 1.32, "#2563eb", "neon", 1.57, 0, 0, "rotorScale", "all", "hoverHeight", "accentColor", "showGuards", null, null, null, "spin_y")
p11 = Part3D("skidL", "Left Landing Skid", "box", -0.68, 0.56, 0, 0.1, 0.1, 1.9, "#94a3b8", "metal", 0, 0, 0, null, null, "hoverHeight")
p12 = Part3D("skidR", "Right Landing Skid", "box", 0.68, 0.56, 0, 0.1, 0.1, 1.9, "#94a3b8", "metal", 0, 0, 0, null, null, "hoverHeight")
p13 = Part3D("battery", "Swappable LiPo Pack", "box", 0, 1.36, -0.78, 0.88, 0.32, 0.58, "#0f172a", "matte", 0, 0, 0, null, null, "hoverHeight")
c1 = SliderControl("hoverHeight", "Hover Altitude", 0.0, 1.2, 0.05, 0.25, "m")
c2 = SliderControl("rotorScale", "Rotor Shroud Diameter", 0.75, 1.3, 0.05, 1.0, "x")
c3 = ColorSwatchControl("bodyColor", "Carbon Shell", "#1e293b", ["#1e293b", "#f8fafc", "#0f172a", "#991b1b", "#14532d"])
c4 = ColorSwatchControl("accentColor", "Beacon & Shroud LED", "#2563eb", ["#2563eb", "#38bdf8", "#f97316", "#10b981", "#e879f9"])
c5 = ToggleControl("showGuards", "Illuminated Rotor Shrouds", "Toggle protective LED propulsion rings", true)
r1 = PresetChip("Stealth Recon", "studio_dark", "bodyColor", "#0f172a", "accentColor", "#38bdf8", "rotorScale", 1.0)
r2 = PresetChip("Search & Rescue", "daylight", "bodyColor", "#f8fafc", "accentColor", "#f97316", "rotorScale", 1.15)
r3 = PresetChip("Night Cinema", "cyberpunk", "bodyColor", "#1e293b", "accentColor", "#e879f9", "rotorScale", 1.05)
m1 = SpecMetric("Flight Time", "44 min")
m2 = SpecMetric("Payload", "1.8 kg")
m3 = SpecMetric("Range", "12 km")`,
  },
  {
    id: 'studio-lamp',
    title: 'Halo Architect Desk Lamp',
    shortPrompt: 'Design a minimalist brushed-metal studio desk lamp with glowing LED halo & wireless charger',
    category: 'Furniture',
    keywords: ['lamp', 'light', 'desk', 'furniture', 'halo', 'minimal', 'interior'],
    typicalChatWall: `A minimalist studio desk lamp uses a weighted aluminum circular base with a recessed Qi charging pad, a slender vertical stem, an angled cantilever arm, and a warm circular LED halo head.`,
    openuiLang: `root = StudioScene("Halo Architect Desk Lamp", "Brushed aluminum task luminaire with Qi pad & LED halo", "Furniture", "sunset", [p1, p2, p3, p4, p5, p6, p7], [c1, c2, c3, c4, c5], [r1, r2, r3], [m1, m2, m3])
p1 = Part3D("base", "Weighted Brushed Base", "cylinder", 0, 0.14, 0, 1.85, 0.24, 1.85, "#1e293b", "metal", 0, 0, 0, "baseScale", "xz", 0, "metalColor")
p2 = Part3D("qiPad", "MagSafe Wireless Pad", "cylinder", 0, 0.28, 0.35, 0.78, 0.05, 0.78, "#0f172a", "matte", 0, 0, 0, null, null, 0, null, "showQi")
p3 = Part3D("stemLower", "Lower Articulated Column", "cylinder", 0, 1.18, -0.52, 0.14, 1.95, 0.14, "#cbd5e1", "metal", -0.18, 0, 0, null, null, 0, "metalColor")
p4 = Part3D("joint", "Machined Brass Pivot", "sphere", 0, 2.15, -0.7, 0.28, 0.28, 0.28, "#f59e0b", "metal")
p5 = Part3D("armUpper", "Cantilever Upper Arm", "cylinder", 0, 2.55, -0.02, 0.12, 1.65, 0.12, "#cbd5e1", "metal", 1.15, 0, 0, null, null, "headLift", "metalColor")
p6 = Part3D("haloBody", "Circular Aluminum Shade", "torus", 0, 2.86, 0.78, 1.45, 0.28, 1.45, "#1e293b", "metal", 1.57, 0, 0, "haloScale", "all", "headLift", "metalColor")
p7 = Part3D("ledRing", "Warm LED Diffuser Ring", "torus", 0, 2.78, 0.78, 1.28, 0.18, 1.28, "#fbbf24", "neon", 1.57, 0, 0, "haloScale", "all", "headLift", "lightColor", "lampOn")
c1 = SliderControl("headLift", "Lamp Head Height", -0.35, 0.55, 0.05, 0.0, "m")
c2 = SliderControl("haloScale", "Halo Ring Diameter", 0.7, 1.4, 0.05, 1.0, "x")
c3 = ColorSwatchControl("metalColor", "Anodized Finish", "#1e293b", ["#1e293b", "#e2e8f0", "#d97706", "#0f172a", "#475569"])
c4 = ColorSwatchControl("lightColor", "LED Color Temp", "#fbbf24", ["#fbbf24", "#fffbeb", "#38bdf8", "#f472b6", "#34d399"])
c5 = ToggleControl("lampOn", "Halo LED Power", "Switch studio LED diffuser on/off", true)
r1 = PresetChip("Warm Studio", "sunset", "metalColor", "#1e293b", "lightColor", "#fbbf24", "haloScale", 1.0)
r2 = PresetChip("Nordic Chrome", "daylight", "metalColor", "#e2e8f0", "lightColor", "#fffbeb", "haloScale", 1.1)
r3 = PresetChip("Cyber Neon", "cyberpunk", "metalColor", "#0f172a", "lightColor", "#38bdf8", "haloScale", 1.2)
m1 = SpecMetric("Output", "1,400 lm")
m2 = SpecMetric("CRI", "97+ Studio")
m3 = SpecMetric("Charger", "15W Qi2")`,
  },
  {
    id: 'hover-bike',
    title: 'Valkyrie Anti-Grav Hoverbike',
    shortPrompt: 'Design a futuristic sci-fi hoverbike with glowing repulsor rings & glass canopy',
    category: 'Concept Vehicle',
    keywords: ['bike', 'car', 'vehicle', 'hover', 'sci-fi', 'cyberpunk', 'ship', 'rocket', 'mech'],
    typicalChatWall: `A sci-fi hoverbike features a sleek monocoque fuselage, dual circular anti-gravity repulsor rings where wheels would sit, a dark tinted canopy windscreen, ergonomic handlebars, and twin rear ion thrusters.`,
    openuiLang: `root = StudioScene("Valkyrie Anti-Grav Hoverbike", "Twin-repulsor sci-fi concept racer with live thruster tuning", "Concept Vehicle", "cyberpunk", [p1, p2, p3, p4, p5, p6, p7, p8, p9], [c1, c2, c3, c4, c5], [r1, r2, r3], [m1, m2, m3])
p1 = Part3D("chassis", "Monocoque Aero Hull", "box", 0, 1.15, 0, 1.05, 0.56, 3.8, "#1e293b", "ceramic", 0, 0, 0, "bikeLength", "z", "hoverLift", "hullColor")
p2 = Part3D("nose", "Sculpted Nose Cone", "cone", 0, 1.16, 2.28, 0.98, 1.15, 0.98, "#2563eb", "ceramic", 1.57, 0, 0, null, null, "hoverLift", "hullColor")
p3 = Part3D("canopy", "Tinted Aero Windscreen", "capsule", 0, 1.58, 0.65, 0.72, 1.55, 0.72, "#38bdf8", "glass", 1.25, 0, 0, null, null, "hoverLift")
p4 = Part3D("seat", "Contoured Rider Saddle", "box", 0, 1.48, -0.55, 0.74, 0.24, 1.15, "#0f172a", "matte", 0, 0, 0, null, null, "hoverLift")
p5 = Part3D("repulsorF", "Front Anti-Grav Repulsor", "torus", 0, 0.78, 1.55, 1.25, 0.34, 1.25, "#38bdf8", "neon", 1.57, 0, 0, "ringScale", "all", "hoverLift", "thrusterColor", "thrustersOn", null, null, null, "pulse")
p6 = Part3D("repulsorR", "Rear Anti-Grav Repulsor", "torus", 0, 0.78, -1.45, 1.38, 0.36, 1.38, "#38bdf8", "neon", 1.57, 0, 0, "ringScale", "all", "hoverLift", "thrusterColor", "thrustersOn", null, null, null, "pulse")
p7 = Part3D("thrusterL", "Left Plasma Exhaust", "cylinder", -0.34, 1.16, -2.02, 0.32, 0.52, 0.32, "#e879f9", "neon", 1.57, 0, 0, null, null, "hoverLift", "thrusterColor", "thrustersOn")
p8 = Part3D("thrusterR", "Right Plasma Exhaust", "cylinder", 0.34, 1.16, -2.02, 0.32, 0.52, 0.32, "#e879f9", "neon", 1.57, 0, 0, null, null, "hoverLift", "thrusterColor", "thrustersOn")
p9 = Part3D("bars", "Carbon Handlebars", "cylinder", 0, 1.64, 0.92, 0.1, 1.45, 0.1, "#94a3b8", "metal", 0, 0, 1.57, null, null, "hoverLift")
c1 = SliderControl("hoverLift", "Hover Clearance", 0.0, 0.9, 0.05, 0.2, "m")
c2 = SliderControl("ringScale", "Repulsor Ring Size", 0.75, 1.35, 0.05, 1.0, "x")
c3 = ColorSwatchControl("hullColor", "Aero Hull Paint", "#1e293b", ["#1e293b", "#f8fafc", "#dc2626", "#2563eb", "#0f172a"])
c4 = ColorSwatchControl("thrusterColor", "Plasma Glow", "#38bdf8", ["#38bdf8", "#e879f9", "#f97316", "#22c55e", "#facc15"])
c5 = ToggleControl("thrustersOn", "Anti-Grav Repulsors", "Engage glowing levitation rings & plasma", true)
r1 = PresetChip("Tron Pulse", "cyberpunk", "hullColor", "#0f172a", "thrusterColor", "#38bdf8", "ringScale", 1.1)
r2 = PresetChip("Akira Crimson", "sunset", "hullColor", "#dc2626", "thrusterColor", "#facc15", "ringScale", 1.05)
r3 = PresetChip("Orbital White", "daylight", "hullColor", "#f8fafc", "thrusterColor", "#2563eb", "ringScale", 1.0)
m1 = SpecMetric("Top Speed", "340 km/h")
m2 = SpecMetric("Hover Ceiling", "4.2 m")
m3 = SpecMetric("Export", "GLB / USDZ")`,
  },
  {
    id: 'gaming-pc',
    title: 'Aether Liquid-Cooled PC Rig',
    shortPrompt: 'Design a tempered-glass showcase gaming PC tower with RGB fans & liquid cooling',
    category: 'Hardware',
    keywords: ['pc', 'computer', 'gaming', 'gpu', 'tower', 'rig', 'workstation', 'server'],
    typicalChatWall: `A custom showcase gaming PC includes a dual-chamber mid-tower case with tempered glass front and side panels, 3 front intake RGB fans, a vertically mounted triple-fan GPU, 4 DDR5 RGB RAM sticks, and an AIO liquid cooler.`,
    openuiLang: `root = StudioScene("Aether Liquid-Cooled PC Rig", "Panoramic tempered-glass workstation with RGB fans & AIO", "Hardware", "cyberpunk", [p1, p1b, p1c, p2, p3, p4, p5, p6, p7, p8, p8t, p9, p10, p11, p12, p13], [c1, c2, c3, c4, c5], [r1, r2, r3], [m1, m2, m3])
p1 = Part3D("backPlate", "Anodized Rear Chassis Wall", "box", -0.82, 1.68, 0, 0.16, 3.05, 2.85, "#0f172a", "metal", 0, 0, 0, "caseScale", "z", 0, "caseColor")
p1b = Part3D("topFrame", "Top Radiator Crown Frame", "box", -0.12, 3.18, 0, 1.56, 0.14, 2.9, "#0f172a", "metal", 0, 0, 0, "caseScale", "z", 0, "caseColor")
p1c = Part3D("rearWall", "Rear I/O Panel Frame", "box", -0.12, 1.68, -1.42, 1.56, 3.05, 0.12, "#0f172a", "metal", 0, 0, 0, null, null, 0, "caseColor")
p2 = Part3D("glassSide", "Tempered Glass Side Panel", "box", 0.64, 1.68, 0, 0.05, 2.92, 2.74, "#38bdf8", "glass", 0, 0, 0, "caseScale", "z", 0, null, "showGlass")
p3 = Part3D("glassFront", "Panoramic Front Glass", "box", -0.12, 1.68, 1.44, 1.5, 2.92, 0.05, "#38bdf8", "glass", 0, 0, 0, null, null, 0, null, "showGlass")
p4 = Part3D("psuShroud", "Carbon PSU Shroud", "box", -0.12, 0.42, 0, 1.42, 0.62, 2.7, "#1e293b", "carbon", 0, 0, 0, "caseScale", "z")
p5 = Part3D("mobo", "ATX Carbon Motherboard", "box", -0.66, 1.85, -0.08, 0.1, 2.0, 1.95, "#111827", "carbon")
p6 = Part3D("gpu", "RTX 5090 Vertical GPU", "rounded_box", -0.04, 1.18, 0.08, 0.44, 0.65, 2.05, "#334155", "metal")
p7 = Part3D("gpuGlow", "GPU Edge RGB Bar", "box", 0.2, 1.5, 0.08, 0.09, 0.1, 1.95, "#38bdf8", "neon", 0, 0, 0, null, null, 0, "rgbColor", "rgbOn", null, null, null, "pulse")
p8 = Part3D("aioBlock", "Liquid Cooler Pump Head", "cylinder", -0.44, 2.2, 0.05, 0.52, 0.28, 0.52, "#38bdf8", "neon", 0, 0, 1.57, null, null, 0, "rgbColor", "rgbOn", null, null, null, "pulse")
p8t = Part3D("aioTube", "Braided Coolant Tube", "cylinder", -0.25, 2.6, 0.42, 0.09, 0.95, 0.09, "#cbd5e1", "metal", 0.42, 0, -0.3)
p9 = Part3D("ramSticks", "DDR5 RGB Memory Array", "box", -0.46, 2.22, 0.68, 0.28, 0.78, 0.07, "#e879f9", "neon", 0, 0, 0, null, null, 0, "rgbColor", "rgbOn", "ramCount", "z", 0.15)
p10 = Part3D("fanTop", "Top Radiator Fan Ring", "torus", -0.1, 2.95, 0.0, 0.85, 0.22, 0.85, "#38bdf8", "neon", 1.57, 0, 0, null, null, 0, "rgbColor", "rgbOn", "fanCount", "z", 0.88, "spin_y")
p11 = Part3D("fanRear", "Rear Exhaust Fan Ring", "torus", -0.14, 2.25, -1.26, 0.78, 0.2, 0.78, "#38bdf8", "neon", 0, 0, 0, null, null, 0, "rgbColor", "rgbOn", null, null, null, "spin_y")
p12 = Part3D("feet", "Machined Aluminum Feet", "cylinder", -0.14, 0.08, 0, 0.34, 0.16, 0.34, "#94a3b8", "metal", 0, 0, 0, null, null, 0, null, null, "fanCount", "z", 1.1)
p13 = Part3D("frontLed", "Front Edge ARGB Strip", "box", 0.58, 1.68, 1.42, 0.06, 2.85, 0.06, "#38bdf8", "neon", 0, 0, 0, null, null, 0, "rgbColor", "rgbOn", null, null, null, "pulse")
c1 = SliderControl("caseScale", "Chassis Depth", 0.85, 1.25, 0.05, 1.0, "x")
c2 = SliderControl("ramCount", "DDR5 RAM Sticks", 2, 4, 1, 4, " DIMMs")
c3 = SliderControl("fanCount", "Top Radiator Fans", 1, 3, 1, 3, " fans")
c4 = ColorSwatchControl("caseColor", "Chassis Finish", "#0f172a", ["#0f172a", "#f8fafc", "#1e293b", "#3f3f46", "#1e3a8a"])
c5 = ColorSwatchControl("rgbColor", "ARGB Lighting", "#38bdf8", ["#38bdf8", "#e879f9", "#22c55e", "#f43f5e", "#f59e0b", "#a855f7"])
r1 = PresetChip("Ice White", "daylight", "caseColor", "#f8fafc", "rgbColor", "#38bdf8", "caseScale", 1.0)
r2 = PresetChip("Stealth Matrix", "studio_dark", "caseColor", "#0f172a", "rgbColor", "#22c55e", "caseScale", 1.05)
r3 = PresetChip("Hyper Magenta", "cyberpunk", "caseColor", "#1e293b", "rgbColor", "#e879f9", "caseScale", 1.1)
m1 = SpecMetric("Cooling", "360mm AIO")
m2 = SpecMetric("Power", "1200W Plat")
m3 = SpecMetric("Export", "GLB / STL")`,
  },
  {
    id: 'mars-habitat',
    title: 'Ares Mars Biodome Habitat',
    shortPrompt: 'Design a modular Mars colony geodesic biodome with solar wings & airlock',
    category: 'Aerospace',
    keywords: ['mars', 'space', 'dome', 'colony', 'habitat', 'moon', 'nasa', 'futuristic'],
    typicalChatWall: `A modular Mars surface habitat uses a regolith-shielded base ring, a transparent geodesic dome covering an internal hydroponic core, a pressurized cylindrical airlock tunnel, and deployable solar arrays.`,
    openuiLang: `root = StudioScene("Ares Mars Biodome Habitat", "Pressurized geodesic colony pod with deployable solar wings & rover", "Aerospace", "sunset", [p1, p2, p3, p3r1, p3r2, p4, p4b, p5, p6, p7, p8, p9, p10], [c1, c2, c3, c4, c5], [r1, r2, r3], [m1, m2, m3])
p1 = Part3D("pad", "Regolith Landing Pad", "cylinder", 0, 0.14, 0, 5.6, 0.28, 5.6, "#7c2d12", "concrete", 0, 0, 0, "domeScale", "xz")
p2 = Part3D("baseRing", "Titanium Pressure Ring", "cylinder", 0, 0.56, 0, 3.8, 0.65, 3.8, "#e2e8f0", "ceramic", 0, 0, 0, "domeScale", "xz", 0, "hullColor")
p3 = Part3D("dome", "Geodesic Glass Biodome", "sphere", 0, 0.85, 0, 3.45, 3.2, 3.45, "#38bdf8", "glass", 0, 0, 0, "domeScale", "all")
p3r1 = Part3D("ribA", "Geodesic Titanium Rib A", "ring", 0, 0.88, 0, 3.48, 0.22, 3.48, "#cbd5e1", "metal", 0, 0, 0, "domeScale", "all")
p3r2 = Part3D("ribB", "Geodesic Titanium Rib B", "ring", 0, 0.88, 0, 3.48, 0.22, 3.48, "#cbd5e1", "metal", 0, 1.57, 0, "domeScale", "all")
p4 = Part3D("hydroCore", "Hydroponic Bio-Core", "cylinder", 0, 1.18, 0, 1.2, 1.05, 1.2, "#22c55e", "neon", 0, 0, 0, null, null, 0, "bioColor", "bioLights", null, null, null, "pulse")
p4b = Part3D("hydroTray", "Orbital Hydroponic Ring Tray", "torus", 0, 1.12, 0, 2.25, 0.28, 2.25, "#15803d", "matte", 1.57, 0, 0)
p5 = Part3D("airlock", "Pressurized Airlock Tunnel", "cylinder", 0, 0.72, 2.35, 0.96, 1.65, 0.96, "#cbd5e1", "metal", 1.57, 0, 0, null, null, 0, "hullColor")
p6 = Part3D("hatch", "Airlock Bulkhead Hatch", "cylinder", 0, 0.72, 3.22, 0.86, 0.16, 0.86, "#f97316", "ceramic", 1.57, 0, 0)
p7 = Part3D("solarWings", "Deployable Solar Wing Array", "box", 0, 1.02, -2.55, 0.92, 0.08, 1.65, "#1d4ed8", "solar", 0.35, 0, 0, null, null, 0, null, "showSolar", "wingCount", "x", 1.08)
p8 = Part3D("commsMast", "Deep-Space Comms Tower", "cylinder", 1.85, 1.75, -1.25, 0.14, 2.8, 0.14, "#94a3b8", "metal")
p9 = Part3D("commsDish", "High-Gain Dish Beacon", "torus", 1.85, 3.15, -1.25, 0.75, 0.22, 0.75, "#38bdf8", "neon", 0.55, 0, 0, null, null, 0, "bioColor", "bioLights", null, null, null, "spin_y")
p10 = Part3D("marsRover", "Docked Surface Rover", "rounded_box", -2.05, 0.52, 1.45, 0.72, 0.42, 1.05, "#f8fafc", "ceramic", 0, 0.5, 0)
c1 = SliderControl("domeScale", "Biodome Diameter", 0.8, 1.25, 0.05, 1.0, "x")
c2 = SliderControl("wingCount", "Solar Wing Modules", 2, 5, 1, 4, " wings")
c3 = ColorSwatchControl("hullColor", "Habitat Ceramic Shell", "#e2e8f0", ["#e2e8f0", "#cbd5e1", "#1e293b", "#f97316", "#fef3c7"])
c4 = ColorSwatchControl("bioColor", "Hydroponic Grow Glow", "#22c55e", ["#22c55e", "#38bdf8", "#a855f7", "#fbbf24"])
c5 = ToggleControl("showSolar", "Deployable Solar Array", "Toggle orbital-grade PV wings", true)
r1 = PresetChip("Red Planet Dusk", "sunset", "hullColor", "#e2e8f0", "bioColor", "#22c55e", "domeScale", 1.0)
r2 = PresetChip("Lunar Eclipse", "studio_dark", "hullColor", "#cbd5e1", "bioColor", "#38bdf8", "domeScale", 1.1)
r3 = PresetChip("Europa Lab", "cyberpunk", "hullColor", "#1e293b", "bioColor", "#a855f7", "domeScale", 1.05)
m1 = SpecMetric("Crew Cap", "6 Astronauts")
m2 = SpecMetric("Pressure", "101.3 kPa")
m3 = SpecMetric("Solar", "18.5 kW")`,
  },
  {
    id: 'smartwatch',
    title: 'Chronos Titanium Smartwatch',
    shortPrompt: 'Design a luxury titanium smartwatch with glowing OLED ring & ribbed sport band',
    category: 'Wearable Tech',
    keywords: ['watch', 'smartwatch', 'wearable', 'apple', 'titanium', 'chrono', 'luxury'],
    typicalChatWall: `A luxury titanium smartwatch combines a 49mm Grade-5 rounded titanium case, a sapphire crystal OLED display with luminous ring complications, a knurled digital crown, and a contoured elastomer strap.`,
    openuiLang: `root = StudioScene("Chronos Titanium Smartwatch", "Grade-5 aerospace titanium case with sapphire OLED halo", "Wearable Tech", "studio_dark", [p1, p2, p3, p4, p5, p6, p7, p8], [c1, c2, c3, c4, c5], [r1, r2, r3], [m1, m2, m3])
p1 = Part3D("case", "Grade-5 Titanium Case", "rounded_box", 0, 1.55, 0, 2.05, 2.45, 0.56, "#94a3b8", "metal", -0.25, 0, 0, "watchScale", "all", 0, "caseColor")
p2 = Part3D("bezel", "Sapphire Glass Crystal", "rounded_box", 0, 1.58, 0.28, 1.78, 2.15, 0.1, "#0f172a", "glass", -0.25, 0, 0, "watchScale", "all")
p3 = Part3D("oledRing", "Activity Halo Complication", "torus", 0, 1.62, 0.34, 1.15, 0.22, 1.15, "#38bdf8", "neon", -0.25, 0, 0, "watchScale", "all", 0, "accentColor", "screenOn", null, null, null, "pulse")
p4 = Part3D("crown", "Knurled Digital Crown", "cylinder", 1.15, 1.72, -0.02, 0.34, 0.26, 0.34, "#f97316", "metal", 0, 0, 1.57, null, null, 0, "accentColor")
p5 = Part3D("actionBtn", "Side Action Button", "rounded_box", -1.08, 1.56, 0.0, 0.14, 0.62, 0.22, "#f97316", "ceramic", -0.25, 0, 0, null, null, 0, "accentColor")
p6 = Part3D("strapTop", "Upper Fluoroelastomer Band", "rounded_box", 0, 3.05, -0.45, 1.35, 1.35, 0.22, "#1e293b", "matte", -0.58, 0, 0, null, null, 0, "strapColor")
p7 = Part3D("strapBot", "Lower Fluoroelastomer Band", "rounded_box", 0, 0.35, 0.35, 1.35, 1.25, 0.22, "#1e293b", "matte", 0.32, 0, 0, null, null, 0, "strapColor")
p8 = Part3D("stand", "Magnetic Charging Dock", "cylinder", 0, 0.1, -0.2, 2.2, 0.2, 2.2, "#0f172a", "ceramic")
c1 = SliderControl("watchScale", "Case Size (42–52mm)", 0.85, 1.2, 0.05, 1.0, "x")
c2 = ColorSwatchControl("caseColor", "Titanium Finish", "#94a3b8", ["#94a3b8", "#0f172a", "#d97706", "#e2e8f0", "#334155"])
c3 = ColorSwatchControl("strapColor", "Band Colorway", "#1e293b", ["#1e293b", "#f97316", "#2563eb", "#14532d", "#f8fafc"])
c4 = ColorSwatchControl("accentColor", "OLED & Crown Accent", "#38bdf8", ["#38bdf8", "#f97316", "#22c55e", "#e879f9", "#facc15"])
c5 = ToggleControl("screenOn", "Always-On OLED Display", "Toggle sapphire ring illumination", true)
r1 = PresetChip("Ultra Alpine", "daylight", "caseColor", "#94a3b8", "accentColor", "#f97316", "watchScale", 1.05)
r2 = PresetChip("Stealth DLC", "studio_dark", "caseColor", "#0f172a", "accentColor", "#38bdf8", "watchScale", 1.0)
r3 = PresetChip("Gold Edition", "sunset", "caseColor", "#d97706", "accentColor", "#facc15", "watchScale", 1.0)
m1 = SpecMetric("Case", "49mm Grade-5")
m2 = SpecMetric("Depth", "100m Dive")
m3 = SpecMetric("Battery", "72 Hours")`,
  },
  {
    id: 'lounge-chair',
    title: 'Kano Molded Lounge Chair',
    shortPrompt: 'Design a mid-century walnut plywood & leather lounge chair with matching ottoman',
    category: 'Furniture',
    keywords: ['chair', 'sofa', 'seat', 'lounge', 'wood', 'walnut', 'eames', 'interior'],
    typicalChatWall: `A mid-century molded lounge chair pairs curved walnut veneer shells with plush leather cushions, angled armrests, a brushed 5-star swivel pedestal, and an optional matching footrest ottoman.`,
    openuiLang: `root = StudioScene("Kano Molded Lounge Chair", "Mid-century walnut veneer shell with tufted cushions & ottoman", "Furniture", "daylight", [p1, p2, p3, p4, p5, p6, p7, p8, p9, p10], [c1, c2, c3, c4, c5], [r1, r2, r3], [m1, m2, m3])
p1 = Part3D("baseStem", "Brushed Swivel Pedestal", "cylinder", 0, 0.36, -0.3, 0.18, 0.62, 0.18, "#cbd5e1", "metal")
p2 = Part3D("baseFoot1", "Star Base Crossbar A", "box", 0, 0.08, -0.3, 1.85, 0.09, 0.14, "#cbd5e1", "metal", 0, 0.6, 0)
p3 = Part3D("baseFoot2", "Star Base Crossbar B", "box", 0, 0.08, -0.3, 1.85, 0.09, 0.14, "#cbd5e1", "metal", 0, -0.6, 0)
p4 = Part3D("seatShell", "Molded Walnut Seat Shell", "rounded_box", 0, 0.78, -0.25, 1.85, 0.18, 1.65, "#92400e", "wood", -0.14, 0, 0, "chairWidth", "x", 0, "woodColor")
p5 = Part3D("seatCushion", "Tufted Leather Seat Cushion", "rounded_box", 0, 0.98, -0.2, 1.65, 0.28, 1.48, "#1e293b", "matte", -0.14, 0, 0, "chairWidth", "x", 0, "leatherColor")
p6 = Part3D("backShell", "Molded Walnut Backrest", "rounded_box", 0, 1.78, -1.08, 1.82, 1.55, 0.18, "#92400e", "wood", -0.34, 0, 0, "chairWidth", "x", 0, "woodColor")
p7 = Part3D("backCushion", "Tufted Leather Back Cushion", "rounded_box", 0, 1.76, -0.9, 1.6, 1.38, 0.28, "#1e293b", "matte", -0.34, 0, 0, "chairWidth", "x", 0, "leatherColor")
p8 = Part3D("armL", "Left Sculpted Armrest", "rounded_box", -0.92, 1.24, -0.25, 0.22, 0.24, 1.28, "#1e293b", "matte", -0.1, 0, 0, null, null, 0, "leatherColor")
p9 = Part3D("armR", "Right Sculpted Armrest", "rounded_box", 0.92, 1.24, -0.25, 0.22, 0.24, 1.28, "#1e293b", "matte", -0.1, 0, 0, null, null, 0, "leatherColor")
p10 = Part3D("ottoman", "Matching Leather Ottoman", "rounded_box", 0, 0.62, 1.68, 1.45, 0.34, 1.05, "#1e293b", "matte", 0, 0, 0, null, null, 0, "leatherColor", "showOttoman")
c1 = SliderControl("chairWidth", "Seat Width", 0.85, 1.25, 0.05, 1.0, "x")
c2 = ColorSwatchControl("woodColor", "Plywood Veneer", "#92400e", ["#92400e", "#78350f", "#d97706", "#3f3f46", "#e2e8f0"])
c3 = ColorSwatchControl("leatherColor", "Upholstery Leather", "#1e293b", ["#1e293b", "#7c2d12", "#f8fafc", "#14532d", "#1e3a8a"])
c4 = ToggleControl("showOttoman", "Matching Footrest Ottoman", "Include companion walnut & leather ottoman", true)
c5 = SliderControl("recline", "Studio Elevation", 0.0, 0.3, 0.05, 0.0, "m")
r1 = PresetChip("Classic Walnut", "daylight", "woodColor", "#92400e", "leatherColor", "#1e293b", "chairWidth", 1.0)
r2 = PresetChip("Cognac Studio", "sunset", "woodColor", "#78350f", "leatherColor", "#7c2d12", "chairWidth", 1.08)
r3 = PresetChip("Nordic Cream", "daylight", "woodColor", "#d97706", "leatherColor", "#f8fafc", "chairWidth", 1.0)
m1 = SpecMetric("Shell", "7-Ply Walnut")
m2 = SpecMetric("Swivel", "360° Cast")
m3 = SpecMetric("Export", "GLB / OBJ")`,
  },
];

export function remixOpenuiLang(currentCode: string, instruction: string): string {
  const q = instruction.toLowerCase();
  let code = currentCode;

  // Mood changes
  if (q.includes('cyberpunk') || q.includes('neon') || q.includes('night')) {
    code = code.replace(/"(studio_dark|daylight|cyberpunk|sunset)"/, '"cyberpunk"');
  } else if (q.includes('daylight') || q.includes('bright') || q.includes('minimal') || q.includes('white')) {
    code = code.replace(/"(studio_dark|daylight|cyberpunk|sunset)"/, '"daylight"');
  } else if (q.includes('sunset') || q.includes('warm') || q.includes('desert')) {
    code = code.replace(/"(studio_dark|daylight|cyberpunk|sunset)"/, '"sunset"');
  } else if (q.includes('dark') || q.includes('stealth')) {
    code = code.replace(/"(studio_dark|daylight|cyberpunk|sunset)"/, '"studio_dark"');
  }

  // Color palette remixes
  const colorMap: Array<[RegExp, string]> = [
    [/\b(red|crimson|ruby)\b/, '#dc2626'],
    [/\b(purple|violet|magenta)\b/, '#a855f7'],
    [/\b(green|emerald|forest)\b/, '#10b981'],
    [/\b(gold|amber|yellow|brass)\b/, '#f59e0b'],
    [/\b(blue|cobalt|cyan|aqua)\b/, '#2563eb'],
    [/\b(white|ivory|snow|silver)\b/, '#f8fafc'],
    [/\b(black|obsidian|stealth)\b/, '#0f172a'],
    [/\b(orange|copper)\b/, '#f97316'],
  ];
  for (const [regex, hex] of colorMap) {
    if (regex.test(q)) {
      code = code.replace(
        /ColorSwatchControl\("([^"]+)", "([^"]+)", "#[0-9a-fA-F]{6}"/,
        `ColorSwatchControl("$1", "$2", "${hex}"`
      );
      break;
    }
  }

  // Material upgrades
  if (q.includes('carbon')) {
    code = code.replace(/"matte"/g, '"carbon"');
  } else if (q.includes('gold') || q.includes('chrome') || q.includes('metal')) {
    code = code.replace(/"matte"/g, '"metal"');
  } else if (q.includes('glass') || q.includes('transparent')) {
    code = code.replace(/"ceramic"/g, '"glass"');
  }

  // Add a floating neon halo / beacon part if user asks to "add ..."
  if (/\b(add|put|include)\b/.test(q) && !code.includes('p_remix_halo')) {
    const isBeacon = /beacon|halo|ring|light|neon|antenna|crown/.test(q);
    const label = isBeacon ? 'Custom Remix Neon Halo' : 'Custom Remix Roof Module';
    const partLine = isBeacon
      ? `p_remix_halo = Part3D("remixHalo", "${label}", "torus", 0, 3.35, 0, 1.4, 0.24, 1.4, "#38bdf8", "neon", 1.57, 0, 0, null, null, 0, null, null, null, null, null, "float")`
      : `p_remix_halo = Part3D("remixMod", "${label}", "rounded_box", 0, 3.15, 0, 1.4, 0.42, 1.1, "#2563eb", "ceramic")`;

    code = code.replace(/(\[p1[^\]]*)\]/, '$1, p_remix_halo]');
    code = `${code}\n${partLine}`;
  }

  // Scale adjustments
  if (/\b(wider|bigger|larger|stretch|huge)\b/.test(q)) {
    code = code.replace(
      /SliderControl\("([^"]+)", "([^"]+)", ([\d.-]+), ([\d.-]+), ([\d.-]+), ([\d.-]+)/,
      (_m, k, l, min, max, step, def) => {
        const next = Math.min(Number(max), Number((Number(def) + 0.2).toFixed(2)));
        return `SliderControl("${k}", "${l}", ${min}, ${max}, ${step}, ${next}`;
      }
    );
  }

  return code;
}

export function matchSceneForPrompt(prompt: string): SceneTemplate {
  const q = prompt.toLowerCase();
  let best = SCENE_TEMPLATES[0];
  let bestScore = -1;

  for (const tpl of SCENE_TEMPLATES) {
    let score = 0;
    for (const kw of tpl.keywords) {
      if (q.includes(kw)) score += 3;
    }
    if (q.includes(tpl.id.replace('-', ' ')) || q.includes(tpl.title.toLowerCase())) {
      score += 10;
    }
    if (score > bestScore) {
      bestScore = score;
      best = tpl;
    }
  }

  // If no keyword matched well, synthesize a custom-titled parametric concept using the closest template
  if (bestScore <= 0 && prompt.trim().length > 2) {
    const cleanTitle = prompt
      .trim()
      .replace(/^(design|build|create|make|generate)\s+(a|an|me)?\s*/i, '')
      .slice(0, 38)
      .replace(/"/g, '');
    const titleCase = cleanTitle
      ? cleanTitle.charAt(0).toUpperCase() + cleanTitle.slice(1)
      : 'Custom Parametric Concept';
    return {
      ...SCENE_TEMPLATES[1],
      id: 'custom-concept',
      title: titleCase,
      openuiLang: SCENE_TEMPLATES[1].openuiLang.replace(
        '"Cyber Espresso Kiosk"',
        JSON.stringify(titleCase)
      ),
    };
  }

  return best;
}
