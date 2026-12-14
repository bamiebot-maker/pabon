import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { Renderer } from '@openuidev/react-lang';
import {
  Bookmark,
  Box,
  Check,
  ChevronDown,
  Code2,
  Copy,
  Flame,
  FolderOpen,
  Grid,
  MessageSquareOff,
  Redo2,
  Send,
  Share2,
  Sparkles,
  Terminal,
  Trash2,
  Undo2,
  Wand2,
  X,
} from 'lucide-react';
import { pabonLibrary } from './lib/pabonLibrary';
import { parametricStore } from './lib/parametricStore';

interface TemplateMeta {
  id: string;
  title: string;
  shortPrompt: string;
  category: string;
  typicalChatWall: string;
}

interface SavedDesign {
  id: string;
  title: string;
  savedAt: string;
  openuiCode: string;
}

const GALLERY_KEY = 'pabon_saved_designs_v1';

const REMIX_SUGGESTIONS = [
  'Turn it cyberpunk neon purple',
  'Switch to daylight minimal white',
  'Upgrade body to carbon fiber',
  'Add a floating neon halo',
  'Make it gold metallic & wider',
];

function extractSceneTitle(code: string): string {
  const m = code.match(/StudioScene\(\s*"([^"]+)"/);
  return m ? m[1] : 'Custom Pabon 3D';
}

export function App() {
  const [templates, setTemplates] = useState<TemplateMeta[]>([]);
  const [activeTemplateId, setActiveTemplateId] = useState<string>('tiny-house');
  const [prompt, setPrompt] = useState('');
  const [remixMode, setRemixMode] = useState(false);
  const [openuiCode, setOpenuiCode] = useState<string>('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState<number>(-1);
  const [isStreaming, setIsStreaming] = useState(false);
  const [showWorlds, setShowWorlds] = useState(false);
  const [showCodeDrawer, setShowCodeDrawer] = useState(false);
  const [showGallery, setShowGallery] = useState(false);
  const [compareTypicalChat, setCompareTypicalChat] = useState(false);
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [savedDesigns, setSavedDesigns] = useState<SavedDesign[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(GALLERY_KEY) || '[]');
    } catch {
      return [];
    }
  });
  const abortRef = useRef<AbortController | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2400);
  };

  const pushHistory = useCallback(
    (code: string) => {
      if (!code.trim()) return;
      setHistory((prev) => {
        const sliced = prev.slice(0, historyIdx + 1);
        const next = [...sliced, code].slice(-20);
        setHistoryIdx(next.length - 1);
        return next;
      });
    },
    [historyIdx]
  );

  const streamDesign = useCallback(
    async (opts: { prompt?: string; templateId?: string; remix?: boolean; baseCode?: string }) => {
      if (abortRef.current) abortRef.current.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      parametricStore.resetForNewScene();
      setCompareTypicalChat(false);
      setShowWorlds(false);
      setIsStreaming(true);
      setOpenuiCode('');

      if (opts.templateId) {
        setActiveTemplateId(opts.templateId);
      }

      try {
        const res = await fetch('/api/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: opts.prompt,
            templateId: opts.templateId,
            remixMode: opts.remix,
            currentCode: opts.baseCode,
          }),
          signal: controller.signal,
        });

        if (!res.ok || !res.body) {
          throw new Error(`Generation failed (${res.status})`);
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let accumulated = '';

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          accumulated += decoder.decode(value, { stream: true });
          setOpenuiCode(accumulated);
        }

        if (accumulated.trim()) {
          setHistory((prev) => {
            const next = [...prev, accumulated].slice(-20);
            setHistoryIdx(next.length - 1);
            return next;
          });
        }
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          console.error(err);
        }
      } finally {
        setIsStreaming(false);
      }
    },
    []
  );

  useEffect(() => {
    fetch('/api/templates')
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.templates)) setTemplates(d.templates);
      })
      .catch(() => {});

    const params = new URLSearchParams(window.location.search);
    const shared = params.get('scene');
    if (shared) {
      try {
        const decoded = decodeURIComponent(escape(atob(shared)));
        if (decoded.includes('StudioScene(')) {
          setOpenuiCode(decoded);
          setHistory([decoded]);
          setHistoryIdx(0);
          return;
        }
      } catch {
        // fallback to default world
      }
    }

    void streamDesign({ templateId: 'gaming-pc' });
    return () => abortRef.current?.abort();
  }, [streamDesign]);

  // Global studio keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.code === 'Space') {
        e.preventDefault();
        parametricStore.setTurntable(!parametricStore.getSnapshot().turntable);
      } else if (e.key.toLowerCase() === 'w') {
        parametricStore.setWireframe(!parametricStore.getSnapshot().wireframe);
      } else if (e.key.toLowerCase() === 'g') {
        parametricStore.setShowGrid(!parametricStore.getSnapshot().showGrid);
      } else if (e.key === '1') {
        parametricStore.setCameraPreset('iso');
      } else if (e.key === '2') {
        parametricStore.setCameraPreset('front');
      } else if (e.key === '3') {
        parametricStore.setCameraPreset('top');
      } else if (e.key === '4') {
        parametricStore.setCameraPreset('side');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const q = prompt.trim();
    if (!q) return;
    if (remixMode && openuiCode) {
      void streamDesign({ prompt: q, remix: true, baseCode: openuiCode });
    } else {
      void streamDesign({ prompt: q });
    }
  };

  const handleUndo = () => {
    if (historyIdx <= 0) return;
    const nextIdx = historyIdx - 1;
    setHistoryIdx(nextIdx);
    parametricStore.resetForNewScene();
    setOpenuiCode(history[nextIdx]);
  };

  const handleRedo = () => {
    if (historyIdx >= history.length - 1) return;
    const nextIdx = historyIdx + 1;
    setHistoryIdx(nextIdx);
    parametricStore.resetForNewScene();
    setOpenuiCode(history[nextIdx]);
  };

  const handleSaveToGallery = () => {
    if (!openuiCode.trim()) return;
    const item: SavedDesign = {
      id: `${Date.now()}`,
      title: extractSceneTitle(openuiCode),
      savedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      openuiCode,
    };
    const next = [item, ...savedDesigns].slice(0, 18);
    setSavedDesigns(next);
    try {
      localStorage.setItem(GALLERY_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    notify(`Saved "${item.title}" to Gallery`);
  };

  const handleDeleteSaved = (id: string) => {
    const next = savedDesigns.filter((d) => d.id !== id);
    setSavedDesigns(next);
    try {
      localStorage.setItem(GALLERY_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleShareLink = async () => {
    if (!openuiCode.trim()) return;
    try {
      const encoded = btoa(unescape(encodeURIComponent(openuiCode)));
      const url = `${window.location.origin}${window.location.pathname}?scene=${encodeURIComponent(encoded)}`;
      await navigator.clipboard.writeText(url);
      notify('Copied shareable 3D remix link!');
    } catch {
      notify('Could not copy link');
    }
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(openuiCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  const activeTemplate = templates.find((t) => t.id === activeTemplateId) || templates[0];
  const lineCount = openuiCode ? openuiCode.split('\n').filter(Boolean).length : 0;

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#09090b] text-zinc-100 lg:h-screen lg:overflow-hidden">
      {/* Floating Top-Left Brand + Worlds Switcher Pill */}
      <div className="fixed left-3 top-3 z-40 flex items-center gap-2 sm:left-4 sm:top-4">
        <div className="flex items-center gap-2.5 rounded-full py-1.5 pl-2 pr-3.5 glass-pill">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 via-indigo-500 to-violet-600 shadow-lg shadow-blue-500/30">
            <Box className="h-3.5 w-3.5 text-white" />
          </div>
          <span className="font-display text-sm font-bold tracking-tight text-white">Pabon</span>
          <span className="hidden rounded-full bg-white/10 px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-blue-300 sm:inline">
            OpenUI 3D
          </span>
        </div>

        <button
          type="button"
          onClick={() => setShowWorlds((v) => !v)}
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition glass-pill ${
            showWorlds ? 'border-blue-400/60 text-white' : 'text-zinc-200 hover:text-white'
          }`}
        >
          <Grid className="h-3.5 w-3.5 text-blue-400" />
          <span>Worlds ({templates.length || 10})</span>
          <ChevronDown className={`h-3.5 w-3.5 transition ${showWorlds ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {/* Floating Top-Right Studio Actions Pill */}
      <div className="fixed right-3 top-3 z-40 flex items-center gap-1 rounded-full p-1 glass-pill sm:right-4 sm:top-4">
        <button
          type="button"
          disabled={historyIdx <= 0}
          onClick={handleUndo}
          title="Undo"
          className="hidden rounded-full p-1.5 text-zinc-300 hover:bg-white/10 hover:text-white disabled:opacity-30 sm:inline-flex"
        >
          <Undo2 className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          disabled={historyIdx >= history.length - 1}
          onClick={handleRedo}
          title="Redo"
          className="hidden rounded-full p-1.5 text-zinc-300 hover:bg-white/10 hover:text-white disabled:opacity-30 sm:inline-flex"
        >
          <Redo2 className="h-3.5 w-3.5" />
        </button>
        <span className="mx-0.5 hidden h-4 w-px bg-white/10 sm:inline-block" />
        <button
          type="button"
          onClick={handleSaveToGallery}
          className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-semibold text-zinc-200 hover:bg-white/10 hover:text-white"
        >
          <Bookmark className="h-3.5 w-3.5 text-blue-400" />
          <span className="hidden sm:inline">Save</span>
        </button>
        <button
          type="button"
          onClick={() => setShowGallery((v) => !v)}
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-semibold transition ${
            showGallery ? 'bg-white text-zinc-950' : 'text-zinc-200 hover:bg-white/10 hover:text-white'
          }`}
        >
          <FolderOpen className="h-3.5 w-3.5" />
          <span className="hidden md:inline">Gallery</span> ({savedDesigns.length})
        </button>
        <button
          type="button"
          onClick={handleShareLink}
          title="Copy Shareable 3D Link"
          className="hidden rounded-full p-1.5 text-zinc-300 hover:bg-white/10 hover:text-white md:inline-flex"
        >
          <Share2 className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => setCompareTypicalChat((v) => !v)}
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-semibold transition ${
            compareTypicalChat
              ? 'bg-orange-500 text-white'
              : 'text-zinc-200 hover:bg-white/10 hover:text-white'
          }`}
        >
          {compareTypicalChat ? <Flame className="h-3.5 w-3.5" /> : <MessageSquareOff className="h-3.5 w-3.5" />}
          <span className="hidden sm:inline">{compareTypicalChat ? 'Back to 3D' : 'vs Chat'}</span>
        </button>
        <button
          type="button"
          onClick={() => setShowCodeDrawer((v) => !v)}
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 font-mono text-[11px] font-semibold transition ${
            showCodeDrawer ? 'bg-white text-zinc-950' : 'text-zinc-200 hover:bg-white/10 hover:text-white'
          }`}
        >
          <Code2 className="h-3.5 w-3.5" />
          <span>Code ({lineCount})</span>
        </button>
      </div>

      {/* Floating Worlds Bento Popover */}
      {showWorlds && (
        <div className="fixed left-3 right-3 top-16 z-50 max-w-2xl rounded-3xl p-4 glass-panel sm:left-4 sm:right-auto sm:w-[540px]">
          <div className="mb-3 flex items-center justify-between">
            <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-blue-300">
              10 Parametric 3D Worlds (OpenUI Lang)
            </span>
            <button
              type="button"
              onClick={() => setShowWorlds(false)}
              className="rounded-lg p-1 text-zinc-400 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {templates.map((t) => {
              const active = activeTemplateId === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setPrompt(t.shortPrompt);
                    void streamDesign({ templateId: t.id });
                  }}
                  className={`rounded-2xl border p-3 text-left transition ${
                    active
                      ? 'border-blue-400/70 bg-blue-500/15 text-white'
                      : 'border-white/[0.08] bg-white/[0.03] text-zinc-300 hover:border-white/25 hover:bg-white/[0.07]'
                  }`}
                >
                  <span className="block font-mono text-[9px] font-bold uppercase tracking-wider text-blue-300">
                    {t.category}
                  </span>
                  <span className="mt-0.5 block text-xs font-bold text-white">{t.title}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Floating Saved Gallery Modal */}
      {showGallery && (
        <div className="fixed right-3 top-16 z-50 w-[calc(100%-1.5rem)] max-w-md rounded-3xl p-4 glass-panel sm:right-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-blue-300">
              Saved 3D Remixes
            </span>
            <button
              type="button"
              onClick={() => setShowGallery(false)}
              className="rounded-lg p-1 text-zinc-400 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          {savedDesigns.length === 0 ? (
            <p className="text-xs text-zinc-400">
              No saved remixes yet. Customize any world and click <strong>Save</strong>.
            </p>
          ) : (
            <div className="space-y-2 max-h-72 overflow-y-auto">
              {savedDesigns.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2 rounded-2xl border border-white/[0.08] bg-white/[0.04] px-3 py-2"
                >
                  <button
                    type="button"
                    onClick={() => {
                      parametricStore.resetForNewScene();
                      setOpenuiCode(item.openuiCode);
                      pushHistory(item.openuiCode);
                      setShowGallery(false);
                      notify(`Loaded "${item.title}"`);
                    }}
                    className="flex-1 text-left"
                  >
                    <span className="block truncate text-xs font-bold text-white">{item.title}</span>
                    <span className="font-mono text-[10px] text-zinc-500">Saved {item.savedAt}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteSaved(item.id)}
                    className="rounded-lg p-1.5 text-zinc-500 hover:bg-red-500/20 hover:text-red-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Floating Live Editable OpenUI Lang Drawer */}
      {showCodeDrawer && (
        <div className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-4xl rounded-3xl p-4 glass-panel">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Terminal className="h-4 w-4 text-blue-400" />
              <span className="font-mono text-xs font-bold text-zinc-200">
                Live OpenUI Lang Source (Edit any Part3D or SliderControl — 60fps hot-reload!)
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyCode}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono text-[11px] font-semibold text-zinc-200 hover:bg-white/10"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied!' : 'Copy'}
              </button>
              <button
                type="button"
                onClick={() => setShowCodeDrawer(false)}
                className="rounded-full p-1 text-zinc-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
          <textarea
            value={openuiCode}
            onChange={(e) => setOpenuiCode(e.target.value)}
            rows={10}
            spellCheck={false}
            className="w-full rounded-2xl border border-white/10 bg-black/70 p-3 font-mono text-xs leading-relaxed text-sky-200 focus:border-blue-500 focus:outline-none"
          />
        </div>
      )}

      {/* Main Spatial Canvas: Either Compare vs Typical Chat OR Live OpenUI <Renderer /> */}
      {compareTypicalChat ? (
        <div className="flex min-h-screen items-center justify-center px-4 pt-20 pb-10">
          <section className="w-full max-w-2xl rounded-3xl p-6 glass-panel sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div>
                <span className="rounded-full bg-white/10 px-3 py-1 font-mono text-[10px] font-bold uppercase text-zinc-400">
                  TYPICAL AI CHATBOT (WALL OF TEXT)
                </span>
                <h2 className="mt-2 font-display text-xl font-bold text-white">
                  "{activeTemplate?.shortPrompt || prompt}"
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setCompareTypicalChat(false)}
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-2 text-xs font-bold text-zinc-950 hover:bg-zinc-200"
              >
                <Flame className="h-4 w-4 text-orange-500" />
                Burn This Chat → 3D
              </button>
            </div>
            <pre className="mt-5 whitespace-pre-wrap font-sans text-sm leading-relaxed text-zinc-400">
              {activeTemplate?.typicalChatWall}
            </pre>
          </section>
        </div>
      ) : (
        <main className="w-full">
          {openuiCode ? (
            <Renderer response={openuiCode} library={pabonLibrary} isStreaming={isStreaming} />
          ) : (
            <div className="flex h-screen items-center justify-center">
              <div className="text-center">
                <Flame className="mx-auto h-8 w-8 animate-pulse text-blue-400" />
                <p className="mt-3 font-mono text-xs text-zinc-400">
                  Streaming OpenUI Lang 3D geometry...
                </p>
              </div>
            </div>
          )}
        </main>
      )}

      {/* Floating Bottom-Center Raycast / Spotlight AI Command Bar */}
      {!compareTypicalChat && !showCodeDrawer && (
        <div className="mx-3 mb-4 lg:fixed lg:bottom-20 lg:left-[calc(50%-160px)] lg:z-30 lg:m-0 lg:w-[620px] lg:-translate-x-1/2">
          {remixMode && (
            <div className="mb-2 flex flex-wrap justify-center gap-1.5">
              {REMIX_SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    setPrompt(s);
                    void streamDesign({ prompt: s, remix: true, baseCode: openuiCode });
                  }}
                  className="rounded-full px-3 py-1 text-[11px] font-semibold text-indigo-200 transition glass-pill hover:border-indigo-400/70 hover:text-white"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="ai-aurora-ring flex flex-col gap-2 rounded-3xl p-2 glass-panel sm:flex-row sm:items-center sm:rounded-full"
          >
            <div className="flex shrink-0 items-center rounded-full bg-white/[0.06] p-0.5">
              <button
                type="button"
                onClick={() => setRemixMode(false)}
                className={`rounded-full px-3 py-1.5 text-[11px] font-bold transition ${
                  !remixMode ? 'bg-white text-zinc-950 shadow' : 'text-zinc-400 hover:text-white'
                }`}
              >
                New 3D
              </button>
              <button
                type="button"
                onClick={() => setRemixMode(true)}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-bold transition ${
                  remixMode ? 'bg-indigo-500 text-white shadow' : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Wand2 className="h-3 w-3" />
                Remix Live
              </button>
            </div>

            <div className="relative flex-1">
              <Sparkles className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-blue-400" />
              <input
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder={
                  remixMode
                    ? 'Remix live ("cyberpunk purple", "add neon halo")...'
                    : 'Describe any 3D object to burn the chat...'
                }
                className="w-full bg-transparent py-2 pl-9 pr-2 text-xs text-white placeholder-zinc-400 focus:outline-none sm:text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={isStreaming}
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 px-4 py-2 text-xs font-bold text-white shadow-lg shadow-blue-500/25 transition hover:brightness-110 disabled:opacity-50"
            >
              {isStreaming ? 'Streaming...' : remixMode ? 'Remix' : 'Generate'}
              <Send className="h-3 w-3" />
            </button>
          </form>
        </div>
      )}

      {toast && (
        <div className="fixed left-1/2 top-20 z-50 -translate-x-1/2 rounded-full border border-blue-400/40 bg-zinc-950/90 px-4 py-2 font-mono text-xs font-bold text-blue-200 shadow-2xl backdrop-blur-xl">
          {toast}
        </div>
      )}
    </div>
  );
}

export default App;
