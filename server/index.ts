import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import { matchSceneForPrompt, remixOpenuiLang, SCENE_TEMPLATES } from './openuiScenes.js';

// Load local .env if present (Node 24 native)
const envPath = path.join(process.cwd(), '.env');
if (fs.existsSync(envPath) && typeof process.loadEnvFile === 'function') {
  try {
    process.loadEnvFile(envPath);
  } catch {
    // ignore malformed .env
  }
}

const SYSTEM_PROMPT = `You are Pabon, a master industrial & architectural 3D CAD designer outputting ONLY valid OpenUI Lang.
CRITICAL RULES:
- Output ONLY raw OpenUI Lang lines. NEVER output prose, explanations, or markdown code fences (\`\`\`).
- Line 1 MUST be: root = StudioScene(title, subtitle, category, mood, [p1, p2, ...], [c1, c2, ...], [r1, r2, r3], [m1, m2, m3])
  mood: "studio_dark" | "daylight" | "cyberpunk" | "sunset"
- Every part MUST be: pN = Part3D(id, label, shape, x, y, z, w, h, d, colorHex, material, rx, ry, rz, scaleParam, scaleAxis, posYParam, colorParam, visibleParam, repeatParam, repeatAxis, repeatSpacing, anim)
  shape: "box"|"rounded_box"|"cylinder"|"sphere"|"cone"|"torus"|"capsule"|"ring"|"plane"
  material: "matte"|"metal"|"glass"|"neon"|"wood"|"ceramic"|"carbon"|"solar"|"concrete"
  scaleAxis: "x"|"y"|"z"|"xy"|"xz"|"all"|null
  anim: "spin_y"|"pulse"|"float"|null
  Use null for unused optional args. Position parts cleanly above y=0 (total size ~2 to 5 units).
- Generate 10 to 16 rich, well-proportioned Part3D meshes with realistic proportions and open interiors where glass is used.
- Generate 4 to 6 controls using:
  SliderControl(paramKey, label, min, max, step, defaultValue, unit)
  ColorSwatchControl(paramKey, label, defaultColorHex, ["#hex1", "#hex2", "#hex3", "#hex4", "#hex5"])
  ToggleControl(paramKey, label, description, defaultValue)
- Generate 3 PresetChip(label, mood, primaryColorKey, primaryColor, accentColorKey, accentColor, scaleKey, scaleValue)
- Generate 3 SpecMetric(label, value)

EXACT EXAMPLE:
root = StudioScene("Nordic Studio Lamp", "Minimalist desk lamp with LED halo", "Furniture", "sunset", [p1, p2, p3], [c1, c2, c3], [r1], [m1, m2, m3])
p1 = Part3D("base", "Brushed Base", "cylinder", 0, 0.12, 0, 1.8, 0.24, 1.8, "#1e293b", "metal", 0, 0, 0, "baseScale", "xz", 0, "metalColor")
p2 = Part3D("stem", "Vertical Stem", "cylinder", 0, 1.2, 0, 0.14, 2.0, 0.14, "#cbd5e1", "metal")
p3 = Part3D("halo", "LED Halo", "torus", 0, 2.3, 0, 1.4, 0.22, 1.4, "#fbbf24", "neon", 1.57, 0, 0, null, null, 0, "lightColor", "lampOn", null, null, null, "pulse")
c1 = SliderControl("baseScale", "Base Width", 0.8, 1.3, 0.05, 1.0, "x")
c2 = ColorSwatchControl("metalColor", "Metal Finish", "#1e293b", ["#1e293b", "#e2e8f0", "#d97706", "#0f172a"])
c3 = ToggleControl("lampOn", "LED Halo Power", "Toggle light", true)
r1 = PresetChip("Warm Studio", "sunset", "metalColor", "#1e293b", "lightColor", "#fbbf24", "baseScale", 1.0)
m1 = SpecMetric("Output", "1,200 lm")
m2 = SpecMetric("CRI", "97+")
m3 = SpecMetric("Export", "GLB / STL")`;

function stripFences(chunk: string): string {
  return chunk.replace(/```[a-zA-Z0-9_-]*\n?/g, '').replace(/```/g, '');
}

export function createPabonApp() {
  const app = express();
  app.use(cors());
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    const geminiConfigured = Boolean(process.env.GEMINI_API_KEY);
    const llmConfigured = Boolean(process.env.LLM_API_KEY || process.env.OPENAI_API_KEY);
    res.json({
      ok: true,
      service: 'pabon-openui-3d',
      llmMode: geminiConfigured
        ? 'gemini_live'
        : llmConfigured
          ? 'openai_compatible_live'
          : 'deterministic_openui_stream',
      model: geminiConfigured
        ? process.env.GEMINI_MODEL || 'gemini-2.5-flash'
        : llmConfigured
          ? process.env.LLM_MODEL || 'gpt-4o-mini'
          : 'deterministic',
      templates: SCENE_TEMPLATES.length,
    });
  });

  app.get('/api/templates', (_req, res) => {
    res.json({
      templates: SCENE_TEMPLATES.map((t) => ({
        id: t.id,
        title: t.title,
        shortPrompt: t.shortPrompt,
        category: t.category,
        typicalChatWall: t.typicalChatWall,
      })),
    });
  });

  // Stream genuine OpenUI Lang line-by-line (supports both fresh generation AND iterative remixing!)
  app.post('/api/generate', async (req, res) => {
    const prompt = String(req.body?.prompt || '').trim();
    const templateId = req.body?.templateId ? String(req.body.templateId) : undefined;
    const currentCode = req.body?.currentCode ? String(req.body.currentCode) : undefined;
    const remixMode = Boolean(req.body?.remixMode && currentCode);
    const instant = Boolean(req.body?.instant);

    if (!prompt && !templateId) {
      res.status(400).json({ error: 'prompt or templateId is required' });
      return;
    }

    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('X-Content-Type-Options', 'nosniff');

    const geminiKey = process.env.GEMINI_API_KEY;
    const geminiModel = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
    const apiKey = process.env.LLM_API_KEY || process.env.OPENAI_API_KEY;
    const baseUrl = (process.env.LLM_BASE_URL || 'https://api.openai.com/v1').replace(/\/$/, '');
    const model = process.env.LLM_MODEL || 'gpt-4o-mini';

    // 1. Live Google Gemini 2.5 Flash native SSE streaming (for custom prompts & live remixes)
    if (geminiKey && !templateId && !instant) {
      try {
        const userMessage = remixMode
          ? `Modify this existing OpenUI Lang 3D scene according to the user's request. Return ONLY the complete updated OpenUI Lang lines (no markdown fences).\n\nCurrent OpenUI Lang:\n${currentCode}\n\nUser request: ${prompt}`
          : `Design this 3D parametric object in OpenUI Lang: ${prompt}`;

        const upstream = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(geminiModel)}:streamGenerateContent?alt=sse&key=${encodeURIComponent(geminiKey)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
              contents: [{ role: 'user', parts: [{ text: userMessage }] }],
              generationConfig: {
                temperature: 0.45,
                maxOutputTokens: 3200,
              },
            }),
          }
        );

        if (upstream.ok && upstream.body) {
          const reader = upstream.body.getReader();
          const decoder = new TextDecoder();
          let buffer = '';
          let wroteAny = false;
          while (true) {
            const { value, done } = await reader.read();
            if (done) break;
            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split('\n');
            buffer = lines.pop() || '';
            for (const line of lines) {
              const trimmed = line.trim();
              if (!trimmed.startsWith('data:')) continue;
              const payload = trimmed.slice(5).trim();
              if (!payload || payload === '[DONE]') continue;
              try {
                const parsed = JSON.parse(payload);
                const textPart = parsed.candidates?.[0]?.content?.parts?.[0]?.text;
                if (textPart) {
                  const cleaned = stripFences(textPart);
                  if (cleaned) {
                    res.write(cleaned);
                    wroteAny = true;
                  }
                }
              } catch {
                // ignore partial SSE JSON
              }
            }
          }
          if (wroteAny) {
            res.end();
            return;
          }
        }
      } catch {
        // Fall through cleanly to deterministic OpenUI Lang stream
      }
    }

    // 2. Live OpenAI-compatible LLM streaming (Groq / OpenAI / Nebius / OpenUI Cloud)
    if (apiKey && !templateId && !instant) {
      try {
        const userMessage = remixMode
          ? `Modify this existing OpenUI Lang 3D scene according to the user's request. Return ONLY the complete updated OpenUI Lang program.\n\nCurrent OpenUI Lang:\n${currentCode}\n\nUser request: ${prompt}`
          : prompt;
        const upstream = await fetch(`${baseUrl}/chat/completions`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model,
            stream: true,
            temperature: 0.4,
            messages: [
              { role: 'system', content: SYSTEM_PROMPT },
              { role: 'user', content: userMessage },
            ],
          }),
        });

        if (upstream.ok && upstream.body) {
          const reader = upstream.body.getReader();
          const decoder = new TextDecoder();
          let buffer = '';
          while (true) {
            const { value, done } = await reader.read();
            if (done) break;
            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split('\n');
            buffer = lines.pop() || '';
            for (const line of lines) {
              const trimmed = line.trim();
              if (!trimmed.startsWith('data:')) continue;
              const payload = trimmed.slice(5).trim();
              if (payload === '[DONE]') continue;
              try {
                const parsed = JSON.parse(payload);
                const delta = parsed.choices?.[0]?.delta?.content;
                if (delta) res.write(delta);
              } catch {
                // ignore partial SSE chunks
              }
            }
          }
          res.end();
          return;
        }
      } catch {
        // Fall through cleanly to deterministic OpenUI Lang stream
      }
    }

    const outputCode = remixMode
      ? remixOpenuiLang(currentCode!, prompt)
      : (
          (templateId && SCENE_TEMPLATES.find((t) => t.id === templateId)) ||
          matchSceneForPrompt(prompt)
        ).openuiLang;

    if (instant) {
      res.end(outputCode);
      return;
    }

    // Stream line-by-line so user watches Three.js assemble parts & OpenUI controls progressively!
    const lines = outputCode.split('\n');
    for (let i = 0; i < lines.length; i++) {
      res.write(lines[i] + (i < lines.length - 1 ? '\n' : ''));
      await new Promise((r) => setTimeout(r, i === 0 ? 80 : 50));
    }
    res.end();
  });

  // Production static serving (Vercel CDN serves dist/ directly)
  if (!process.env.VERCEL) {
    const distDir = path.join(process.cwd(), 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get(/^(?!\/api).*/, (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  return app;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
if (isMain) {
  const port = Number(process.env.PORT || 4100);
  const app = createPabonApp();
  app.listen(port, () => {
    console.log(`Pabon OpenUI 3D Studio server listening on http://localhost:${port}`);
  });
}
