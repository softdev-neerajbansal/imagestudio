import { motion } from 'framer-motion';
import type { ImageAnalysisResult } from '../types';
import { rgbToHex, formatFileSize } from '../utils/imageAnalyzer';
import { Tag, FileText, Palette, Users, Box, Image as ImageIcon, CheckCircle, Cpu } from 'lucide-react';

interface Props { result: ImageAnalysisResult; preview: string; }

const D = 0.07;

function SectionCard({ title, icon, children, delay = 0, accent = 'purple' }: {
  title: string; icon: React.ReactNode; children: React.ReactNode; delay?: number; accent?: string;
}) {
  const accents: Record<string, string> = {
    purple: 'from-purple-500/10 to-violet-500/5 dark:from-purple-500/10 dark:to-violet-500/5',
    pink:   'from-pink-500/10 to-rose-500/5 dark:from-pink-500/10 dark:to-rose-500/5',
    blue:   'from-blue-500/10 to-cyan-500/5 dark:from-blue-500/10 dark:to-cyan-500/5',
    green:  'from-emerald-500/10 to-teal-500/5 dark:from-emerald-500/10 dark:to-teal-500/5',
    amber:  'from-amber-500/10 to-yellow-500/5 dark:from-amber-500/10 dark:to-yellow-500/5',
    slate:  'from-slate-500/5 to-gray-500/5 dark:from-slate-500/10 dark:to-gray-500/5',
  };
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4, ease: 'easeOut' }}
      className="glass-card rounded-2xl overflow-hidden"
    >
      <div className={`bg-gradient-to-r ${accents[accent] ?? accents.purple} px-5 py-3.5 border-b border-black/5 dark:border-white/5 flex items-center gap-3`}>
        <div className="text-purple-600 dark:text-purple-400">{icon}</div>
        <h3 className="text-sm font-semibold text-gray-800 dark:text-white">{title}</h3>
      </div>
      <div className="p-5">{children}</div>
    </motion.div>
  );
}

function Bar({ value, color = 'from-purple-500 to-pink-500' }: { value: number; color?: string }) {
  return (
    <div className="progress-bar flex-1">
      <motion.div
        initial={{ width: 0 }} animate={{ width: `${value * 100}%` }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        className={`progress-fill bg-gradient-to-r ${color}`}
      />
    </div>
  );
}

function StatCard({ label, value, icon, color }: { label: string; value: number | string; icon: React.ReactNode; color: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
      className={`glass-card rounded-2xl p-5 flex flex-col gap-3 bg-gradient-to-br ${color}`}
    >
      {icon}
      <div>
        <p className="text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
        <p className="text-xs text-gray-500 dark:text-white/40 mt-0.5">{label}</p>
      </div>
    </motion.div>
  );
}

export default function AnalysisResults({ result, preview }: Props) {
  return (
    <div className="w-full max-w-6xl mx-auto space-y-6 pb-16">

      {/* Image preview + Labels */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Preview */}
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5 }} className="lg:col-span-1">
          <div className="glass-card rounded-2xl overflow-hidden">
            <img src={preview} alt="Analyzed" className="w-full aspect-square object-cover" />
            <div className="p-4 space-y-3">
              <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 text-sm">
                <CheckCircle size={16} /><span className="font-medium">Analysis Complete</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-400 dark:text-white/30">
                <Cpu size={12} className="text-purple-500" />
                <span>Powered by TensorFlow.js + Tesseract.js</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { label: 'File', value: result.fileName || 'image' },
                  { label: 'Size', value: formatFileSize(result.fileSize) },
                  { label: 'Width', value: result.imageWidth ? `${result.imageWidth}px` : '—' },
                  { label: 'Height', value: result.imageHeight ? `${result.imageHeight}px` : '—' },
                ].map(({ label, value }) => (
                  <div key={label} className="bg-black/5 dark:bg-white/5 rounded-lg p-2">
                    <p className="text-xs text-gray-400 dark:text-white/30">{label}</p>
                    <p className="text-xs text-gray-700 dark:text-white font-medium truncate">{value}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Labels */}
        <div className="lg:col-span-2">
          <SectionCard title="Detected Labels" icon={<Tag size={16} />} delay={D} accent="purple">
            <div className="space-y-3">
              {result.labels.slice(0, 12).map((label, i) => (
                <motion.div key={label.description} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 + i * 0.04 }} className="flex items-center gap-3">
                  <span className="text-sm text-gray-700 dark:text-white/80 w-40 truncate">{label.description}</span>
                  <Bar value={label.score} />
                  <span className="text-xs text-gray-400 dark:text-white/40 w-10 text-right">{Math.round(label.score * 100)}%</span>
                </motion.div>
              ))}
              {result.labels.length === 0 && <p className="text-sm text-gray-400 dark:text-white/30">No labels detected</p>}
            </div>
          </SectionCard>
        </div>
      </div>

      {/* Colors + Objects */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Colors */}
        <SectionCard title="Dominant Colors" icon={<Palette size={16} />} delay={D * 2} accent="pink">
          <div className="space-y-4">
            <div className="flex flex-wrap gap-3">
              {result.colors.slice(0, 8).map((c, i) => {
                const hex = rgbToHex(c.color.red, c.color.green, c.color.blue);
                return (
                  <motion.div key={i} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.1 + i * 0.05, type: 'spring' }} className="flex flex-col items-center gap-1.5">
                    <div
                      className="color-swatch shadow-md"
                      style={{ background: hex }}
                      title={`${hex} — ${Math.round(c.pixelFraction * 100)}%`}
                    />
                    <span className="text-[10px] text-gray-500 dark:text-white/40 font-mono">{hex}</span>
                    <span className="text-[10px] text-gray-400 dark:text-white/25">{Math.round(c.pixelFraction * 100)}%</span>
                  </motion.div>
                );
              })}
            </div>
            {result.colors.length > 0 && (
              <div className="h-3 rounded-full overflow-hidden flex">
                {result.colors.slice(0, 8).map((c, i) => (
                  <motion.div key={i}
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.max(c.pixelFraction * 100, 3)}%` }}
                    transition={{ delay: 0.3 + i * 0.05, duration: 0.6 }}
                    style={{ background: rgbToHex(c.color.red, c.color.green, c.color.blue), minWidth: '4px' }}
                  />
                ))}
              </div>
            )}
          </div>
        </SectionCard>

        {/* Objects */}
        <SectionCard title="Detected Objects" icon={<Box size={16} />} delay={D * 3} accent="blue">
          <div className="space-y-3">
            {result.objects.slice(0, 8).map((obj, i) => (
              <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 + i * 0.05 }} className="flex items-center gap-3">
                <div className="w-8 h-8 bg-blue-500/10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Box size={14} className="text-blue-500 dark:text-blue-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-700 dark:text-white/80">{obj.name}</span>
                    {(obj.count ?? 0) > 1 && (
                      <span className="text-xs bg-blue-500/10 text-blue-600 dark:text-blue-400 px-1.5 py-0.5 rounded-full">×{obj.count}</span>
                    )}
                  </div>
                </div>
                <Bar value={obj.score} color="from-blue-500 to-cyan-500" />
                <span className="text-xs text-gray-400 dark:text-white/40 w-10 text-right">{Math.round(obj.score * 100)}%</span>
              </motion.div>
            ))}
            {result.objects.length === 0 && <p className="text-sm text-gray-400 dark:text-white/30">No objects detected</p>}
          </div>
        </SectionCard>
      </div>



      {/* OCR Text */}
      {result.texts.length > 0 && result.texts[0].description && (
        <SectionCard title="Extracted Text (OCR)" icon={<FileText size={16} />} delay={D * 4} accent="green">
          <div className="bg-black/5 dark:bg-white/5 rounded-xl p-4 font-mono text-sm text-gray-700 dark:text-white/80 max-h-48 overflow-y-auto whitespace-pre-wrap leading-relaxed border border-black/5 dark:border-white/5">
            {result.texts[0].description}
          </div>
          <p className="mt-2 text-xs text-gray-400 dark:text-white/30">
            Recognized using Tesseract.js OCR engine
          </p>
        </SectionCard>
      )}

      {/* People + No text notice */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* People detection */}
        <SectionCard title="People Detection" icon={<Users size={16} />} delay={D * 5} accent="amber">
          {result.personCount > 0 ? (
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400/20 to-orange-400/20 flex items-center justify-center">
                  <span className="text-3xl font-black text-amber-500 dark:text-amber-400">{result.personCount}</span>
                </div>
                <div>
                  <p className="text-lg font-semibold text-gray-800 dark:text-white">
                    {result.personCount === 1 ? '1 person detected' : `${result.personCount} people detected`}
                  </p>
                  <p className="text-sm text-gray-400 dark:text-white/40 mt-0.5">via COCO-SSD object detection</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {Array.from({ length: Math.min(result.personCount, 8) }, (_, i) => (
                  <div key={i} className="w-9 h-9 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
                    <Users size={16} className="text-amber-500 dark:text-amber-400" />
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-6 gap-3">
              <div className="w-14 h-14 bg-black/5 dark:bg-white/5 rounded-2xl flex items-center justify-center">
                <Users size={28} className="text-gray-300 dark:text-white/20" />
              </div>
              <p className="text-sm text-gray-400 dark:text-white/30">No people detected in this image</p>
            </div>
          )}
        </SectionCard>

        {/* Image info */}
        <SectionCard title="Image Metadata" icon={<ImageIcon size={16} />} delay={D * 6} accent="slate">
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'File Name', value: result.fileName || 'Unknown' },
              { label: 'File Size', value: formatFileSize(result.fileSize) },
              { label: 'Dimensions', value: result.imageWidth ? `${result.imageWidth} × ${result.imageHeight}` : '—' },
              { label: 'MIME Type', value: result.mimeType || 'image/jpeg' },
              { label: 'Aspect Ratio', value: result.imageWidth && result.imageHeight ? (result.imageWidth / result.imageHeight).toFixed(2) + ':1' : '—' },
              { label: 'Megapixels', value: result.imageWidth && result.imageHeight ? ((result.imageWidth * result.imageHeight) / 1_000_000).toFixed(1) + ' MP' : '—' },
            ].map(({ label, value }) => (
              <div key={label} className="bg-black/[0.03] dark:bg-white/[0.03] rounded-xl p-3 border border-black/[0.04] dark:border-white/[0.04]">
                <p className="text-xs text-gray-400 dark:text-white/30 uppercase tracking-wider mb-1">{label}</p>
                <p className="text-sm text-gray-700 dark:text-white font-medium truncate">{value}</p>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Labels Found" value={result.labels.length} color="from-purple-500/8 to-purple-600/4 dark:from-purple-500/10 dark:to-purple-600/5" icon={<Tag size={20} className="text-purple-600 dark:text-purple-400" />} />
        <StatCard label="Objects Detected" value={result.objects.length} color="from-blue-500/8 to-blue-600/4 dark:from-blue-500/10 dark:to-blue-600/5" icon={<Box size={20} className="text-blue-600 dark:text-blue-400" />} />
        <StatCard label="Color Palettes" value={result.colors.length} color="from-pink-500/8 to-pink-600/4 dark:from-pink-500/10 dark:to-pink-600/5" icon={<Palette size={20} className="text-pink-600 dark:text-pink-400" />} />
        <StatCard label="People Detected" value={result.personCount} color="from-amber-500/8 to-amber-600/4 dark:from-amber-500/10 dark:to-amber-600/5" icon={<Users size={20} className="text-amber-600 dark:text-amber-400" />} />
      </div>

    </div>
  );
}
