import { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, RotateCcw, Brain, Zap, CheckCircle, AlertCircle } from 'lucide-react';
import UploadZone from './components/UploadZone';
import AnalysisResults from './components/AnalysisResults';
import ThemeToggle from './components/ThemeToggle';
import {
  analyzeImage,
  preloadModels,
  onModelStatusChange,
  type ModelStatus,
} from './utils/imageAnalyzer';
import type { ImageAnalysisResult } from './types';
import './index.css';

type AppState = 'upload' | 'analyzing' | 'results';

const STEPS = [
  { icon: '🖼️', text: 'Preparing image...' },
  { icon: '🧠', text: 'Loading AI models...' },
  { icon: '🏷️', text: 'Classifying image content...' },
  { icon: '📦', text: 'Detecting objects...' },
  { icon: '📝', text: 'Extracting text (OCR)...' },
  { icon: '🎨', text: 'Analyzing color palette...' },
  { icon: '📊', text: 'Reading image metadata...' },
  { icon: '✨', text: 'Organizing results...' },
];

export default function App() {
  // ── Theme ─────────────────────────────────────────────────────────
  const [isDark, setIsDark] = useState(() => {
    const saved = localStorage.getItem('theme');
    return saved ? saved === 'dark' : true;
  });

  useEffect(() => {
    const html = document.documentElement;
    if (isDark) html.classList.add('dark');
    else html.classList.remove('dark');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  // ── App state ─────────────────────────────────────────────────────
  const [appState, setAppState] = useState<AppState>('upload');
  const [preview, setPreview] = useState('');
  const [result, setResult] = useState<ImageAnalysisResult | null>(null);
  const [error, setError] = useState('');
  const [currentStep, setCurrentStep] = useState(0);
  const [currentStepText, setCurrentStepText] = useState('');

  // ── Model status ─────────────────────────────────────────────────
  const [modelStatus, setModelStatusState] = useState<ModelStatus>('idle');

  useEffect(() => {
    const unsub = onModelStatusChange(s => setModelStatusState(s));
    preloadModels().catch(() => {});
    return unsub;
  }, []);

  // ── Analysis ──────────────────────────────────────────────────────
  const handleImageSelect = useCallback(async (file: File, imgPreview: string) => {
    setPreview(imgPreview);
    setError('');
    setAppState('analyzing');
    setCurrentStep(0);

    let stepIdx = 0;

    try {
      const analysisResult = await analyzeImage(file, (stepText) => {
        setCurrentStep(stepIdx % STEPS.length);
        setCurrentStepText(stepText);
        stepIdx++;
      });
      setResult(analysisResult);
      setAppState('results');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setError('Analysis failed: ' + (msg || 'Unknown error'));
      setAppState('upload');
    }
  }, []);

  const handleReset = () => {
    setAppState('upload');
    setPreview('');
    setResult(null);
    setError('');
    setCurrentStep(0);
  };

  // ── Model status badge ────────────────────────────────────────────
  const modelBadge = {
    idle:    { icon: <Zap size={11} />,          label: 'AI Standby',    cls: 'text-gray-400 dark:text-white/30 bg-gray-100 dark:bg-white/5 border-gray-200 dark:border-white/10' },
    loading: { icon: <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse inline-block" />, label: 'Loading AI…', cls: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/30' },
    ready:   { icon: <CheckCircle size={11} />,  label: 'AI Ready',      cls: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30' },
    error:   { icon: <AlertCircle size={11} />,  label: 'Model Error',   cls: 'text-red-500 bg-red-50 dark:bg-red-500/10 border-red-200 dark:border-red-500/30' },
  }[modelStatus];

  return (
    <div className="min-h-screen relative overflow-hidden" style={{ background: 'var(--app-bg)', color: 'var(--text-primary)', transition: 'background 0.35s ease' }}>
      {/* Blobs */}
      <div className="blob w-96 h-96 bg-purple-500 top-0 left-0 pointer-events-none" />
      <div className="blob w-80 h-80 bg-pink-500 top-1/4 right-0 pointer-events-none" style={{ animationDelay: '2s' }} />
      <div className="blob w-72 h-72 bg-blue-500 bottom-0 left-1/3 pointer-events-none" style={{ animationDelay: '4s' }} />

      {/* Grid */}
      <div className="fixed inset-0 pointer-events-none bg-grid" />

      <div className="relative z-10 min-h-screen flex flex-col">
        {/* ── Header ─────────────────────────────────────────────── */}
        <header className="glass sticky top-0 z-40">
          <div className="max-w-7xl mx-auto px-5 py-3.5 flex items-center justify-between gap-4">
            {/* Logo */}
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-3">
              <div className="w-9 h-9 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/25">
                <Brain size={18} className="text-white" />
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-gray-900 dark:text-white font-bold text-lg tracking-tight">
                  Image<span className="gradient-text">Studio</span>
                </span>
                <span className="text-xs bg-purple-500/15 text-purple-600 dark:text-purple-300 border border-purple-500/20 px-2 py-0.5 rounded-full font-medium">AI</span>
              </div>
            </motion.div>

            {/* Right controls */}
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-3">
              {/* Model status */}
              <span className={`hidden sm:flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border font-medium ${modelBadge.cls}`}>
                {modelBadge.icon}
                {modelBadge.label}
              </span>

              {/* New Image */}
              {appState === 'results' && (
                <motion.button
                  initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
                  onClick={handleReset}
                  className="flex items-center gap-2 px-4 py-2 bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 border border-black/10 dark:border-white/10 rounded-xl text-gray-700 dark:text-white/70 text-sm font-medium transition-all"
                >
                  <RotateCcw size={14} />
                  New Image
                </motion.button>
              )}

              {/* Theme toggle */}
              <ThemeToggle isDark={isDark} onToggle={() => setIsDark(d => !d)} />
            </motion.div>
          </div>
        </header>

        {/* ── Main ───────────────────────────────────────────────── */}
        <main className="flex-1 max-w-7xl mx-auto w-full px-5 py-8">
          <AnimatePresence mode="wait">

            {/* Upload state */}
            {appState === 'upload' && (
              <motion.div key="upload" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col items-center gap-8">
                {/* Hero */}
                <div className="text-center space-y-4 pt-8 pb-2 max-w-3xl">
                  <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
                    className="inline-flex items-center gap-2 bg-purple-500/10 border border-purple-500/20 rounded-full px-4 py-1.5 text-purple-600 dark:text-purple-300 text-sm mb-1"
                  >
                    <Sparkles size={14} />
                    100% Free · No API Key · Runs in Your Browser
                  </motion.div>
                  <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                    className="text-5xl md:text-6xl font-black leading-tight text-gray-900 dark:text-white"
                  >
                    Unlock Every Secret
                    <br />
                    <span className="gradient-text">Hidden in Your Image</span>
                  </motion.h1>
                  <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                    className="text-gray-500 dark:text-white/50 text-lg max-w-xl mx-auto"
                  >
                    AI-powered image analysis using TensorFlow.js &amp; Tesseract.js — completely free, works offline, no sign-up required.
                  </motion.p>
                </div>

                <UploadZone onImageSelect={handleImageSelect} />

                {error && (
                  <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                    className="flex items-center gap-3 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 rounded-xl px-5 py-3 text-red-600 dark:text-red-400 text-sm max-w-xl"
                  >
                    <AlertCircle size={16} />{error}
                  </motion.div>
                )}

                {/* Stats */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
                  className="grid grid-cols-3 gap-5 max-w-md w-full"
                >
                  {[
                    { value: '6+', label: 'Analysis Types' },
                    { value: '100%', label: 'Free Forever' },
                    { value: '0', label: 'API Keys Needed' },
                  ].map(({ value, label }) => (
                    <div key={label} className="text-center glass-card rounded-xl p-4">
                      <div className="text-2xl font-black gradient-text">{value}</div>
                      <div className="text-xs text-gray-500 dark:text-white/40 mt-1">{label}</div>
                    </div>
                  ))}
                </motion.div>

              </motion.div>
            )}

            {/* Analyzing state */}
            {appState === 'analyzing' && (
              <motion.div key="analyzing" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
                className="flex flex-col items-center justify-center gap-8 py-16"
              >
                {/* Scanning preview */}
                <div className="relative">
                  <div className="w-52 h-52 rounded-2xl overflow-hidden border border-black/10 dark:border-white/10 shadow-2xl shadow-purple-500/20">
                    <img src={preview} alt="Analyzing" className="w-full h-full object-cover" />
                  </div>
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-b from-transparent via-purple-500/30 to-transparent pointer-events-none"
                    animate={{ y: ['0%', '100%', '0%'] }}
                    transition={{ duration: 1.8, repeat: Infinity, ease: 'linear' }}
                  />
                  <div className="absolute inset-0 border-2 border-purple-400/50 rounded-2xl animate-pulse-slow" />
                </div>

                {/* Step indicator */}
                <div className="text-center space-y-4 max-w-xs w-full">
                  <AnimatePresence mode="wait">
                    <motion.div key={currentStepText}
                      initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                      className="flex items-center gap-3 bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/10 rounded-xl px-5 py-3"
                    >
                      <span className="text-xl">{STEPS[currentStep]?.icon}</span>
                      <span className="text-sm text-gray-600 dark:text-white/70">{currentStepText || STEPS[currentStep]?.text}</span>
                    </motion.div>
                  </AnimatePresence>

                  {/* Step dots */}
                  <div className="flex justify-center gap-1.5">
                    {STEPS.map((_, i) => (
                      <motion.div key={i}
                        animate={{
                          width: i === currentStep ? 24 : 6,
                          background: i <= currentStep ? '#a855f7' : (isDark ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.15)'),
                        }}
                        transition={{ duration: 0.3 }}
                        className="h-1.5 rounded-full"
                      />
                    ))}
                  </div>
                </div>

                <p className="flex items-center gap-2 text-gray-400 dark:text-white/30 text-sm">
                  <Zap size={14} className="text-amber-400 animate-pulse" />
                  Running AI analysis in your browser…
                </p>
              </motion.div>
            )}

            {/* Results state */}
            {appState === 'results' && result && (
              <motion.div key="results" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <AnalysisResults result={result} preview={preview} />
              </motion.div>
            )}

          </AnimatePresence>
        </main>

        {/* ── Footer ─────────────────────────────────────────────── */}
        <footer className="glass border-t border-black/[0.06] dark:border-white/[0.06] py-5 mt-auto">
          <div className="max-w-7xl mx-auto px-5 flex flex-col md:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-gray-400 dark:text-white/30 text-sm">
              <Brain size={14} className="text-purple-500" />
              <span>ImageStudio AI — Powered by TensorFlow.js &amp; Tesseract.js</span>
            </div>
            <div className="flex items-center gap-3 text-xs text-gray-400 dark:text-white/20">
              <span>© 2025 ImageStudio AI</span>
              <span>·</span>
              <span className="flex items-center gap-1">
                <CheckCircle size={10} className="text-emerald-500" />
                100% client-side · no data leaves your browser
              </span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
