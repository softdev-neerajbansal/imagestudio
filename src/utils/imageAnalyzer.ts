import '@tensorflow/tfjs';
import * as mobilenet from '@tensorflow-models/mobilenet';
import * as cocoSsd from '@tensorflow-models/coco-ssd';
import * as Tesseract from 'tesseract.js';
import type { ImageAnalysisResult, ColorInfo } from '../types';

// ─── Model cache ──────────────────────────────────────────────────────────────
let mobileNetModel: mobilenet.MobileNet | null = null;
let cocoSsdModel: cocoSsd.ObjectDetection | null = null;
let loadingPromise: Promise<void> | null = null;

export type ModelStatus = 'idle' | 'loading' | 'ready' | 'error';
let modelStatus: ModelStatus = 'idle';
const statusListeners: Array<(s: ModelStatus) => void> = [];

export function onModelStatusChange(cb: (s: ModelStatus) => void) {
  statusListeners.push(cb);
  cb(modelStatus);
  return () => {
    const i = statusListeners.indexOf(cb);
    if (i !== -1) statusListeners.splice(i, 1);
  };
}

function setModelStatus(s: ModelStatus) {
  modelStatus = s;
  statusListeners.forEach(cb => cb(s));
}

export function getModelStatus(): ModelStatus {
  return modelStatus;
}

export async function preloadModels(): Promise<void> {
  if (modelStatus === 'ready') return;
  if (loadingPromise) return loadingPromise;

  loadingPromise = (async () => {
    try {
      setModelStatus('loading');
      [mobileNetModel, cocoSsdModel] = await Promise.all([
        mobilenet.load({ version: 2, alpha: 0.5 }),
        cocoSsd.load({ base: 'lite_mobilenet_v2' }),
      ]);
      setModelStatus('ready');
    } catch (e) {
      setModelStatus('error');
      loadingPromise = null;
      throw e;
    }
  })();

  return loadingPromise;
}

// ─── Main analysis ────────────────────────────────────────────────────────────
export async function analyzeImage(
  file: File,
  onStep?: (step: string) => void
): Promise<ImageAnalysisResult> {
  onStep?.('Preparing image...');
  const imgElement = await createImageElement(file);
  const objectUrl = URL.createObjectURL(file);

  try {
    onStep?.('Loading AI models...');
    if (modelStatus !== 'ready') await preloadModels();

    onStep?.('Classifying image content...');
    const labels = await classifyImage(imgElement);

    onStep?.('Detecting objects...');
    const { objects, personCount } = await detectObjects(imgElement);

    onStep?.('Extracting text (OCR)...');
    const textStr = await extractText(objectUrl);

    onStep?.('Analyzing color palette...');
    const colors = extractDominantColors(imgElement);

    onStep?.('Reading image metadata...');
    const dims = { width: imgElement.naturalWidth, height: imgElement.naturalHeight };

    onStep?.('Organizing results...');

    return {
      labels,
      objects,
      personCount,
      texts: textStr ? [{ description: textStr }] : [],
      colors,
      description: textStr,
      imageWidth: dims.width,
      imageHeight: dims.height,
      fileSize: file.size,
      fileName: file.name,
      mimeType: file.type,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

// ─── MobileNet classification ─────────────────────────────────────────────────
async function classifyImage(img: HTMLImageElement) {
  if (!mobileNetModel) return [];
  const preds = await mobileNetModel.classify(img, 15);
  return preds.map(p => ({
    description: p.className.split(',')[0].trim(),
    score: p.probability,
  }));
}

// ─── COCO-SSD detection ───────────────────────────────────────────────────────
async function detectObjects(img: HTMLImageElement) {
  if (!cocoSsdModel) return { objects: [], personCount: 0 };
  const preds = await cocoSsdModel.detect(img);

  const countMap = new Map<string, { score: number; count: number }>();
  let personCount = 0;

  for (const p of preds) {
    if (p.class === 'person') personCount++;
    const existing = countMap.get(p.class);
    if (!existing || p.score > existing.score) {
      countMap.set(p.class, { score: p.score, count: (existing?.count ?? 0) + 1 });
    } else {
      existing.count++;
    }
  }

  const objects = Array.from(countMap.entries())
    .map(([name, { score, count }]) => ({ name, score, count }))
    .sort((a, b) => b.score - a.score);

  return { objects, personCount };
}

// ─── Tesseract OCR ────────────────────────────────────────────────────────────
async function extractText(imageUrl: string): Promise<string> {
  try {
    const result = await Tesseract.recognize(imageUrl, 'eng', { logger: () => {} });
    return result.data.text.trim();
  } catch {
    return '';
  }
}

// ─── Canvas color extraction ──────────────────────────────────────────────────
function extractDominantColors(img: HTMLImageElement, numColors = 8): ColorInfo[] {
  try {
    const canvas = document.createElement('canvas');
    const size = 100;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return [];
    ctx.drawImage(img, 0, 0, size, size);
    const { data } = ctx.getImageData(0, 0, size, size);

    const buckets = new Map<string, { r: number; g: number; b: number; count: number }>();
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i], g = data[i + 1], b = data[i + 2];
      // quantize to 6-bit steps (64 buckets per channel)
      const qr = Math.round(r / 24) * 24;
      const qg = Math.round(g / 24) * 24;
      const qb = Math.round(b / 24) * 24;
      const key = `${qr},${qg},${qb}`;
      const e = buckets.get(key);
      if (e) e.count++;
      else buckets.set(key, { r: qr, g: qg, b: qb, count: 1 });
    }

    const total = size * size;
    return Array.from(buckets.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, numColors)
      .map(({ r, g, b, count }) => ({
        color: { red: r, green: g, blue: b },
        score: count / total,
        pixelFraction: count / total,
      }));
  } catch {
    return [];
  }
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function createImageElement(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = reject;
    img.src = url;
  });
}

export function getImageDimensions(file: File): Promise<{ width: number; height: number }> {
  return new Promise(resolve => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => { resolve({ width: img.naturalWidth, height: img.naturalHeight }); URL.revokeObjectURL(url); };
    img.src = url;
  });
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

export function rgbToHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b].map(x => Math.round(x).toString(16).padStart(2, '0')).join('');
}
