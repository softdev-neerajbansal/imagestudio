import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion } from 'framer-motion';
import { Upload, Image as ImageIcon, Sparkles } from 'lucide-react';

interface UploadZoneProps {
  onImageSelect: (file: File, preview: string) => void;
}

export default function UploadZone({ onImageSelect }: UploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => onImageSelect(file, reader.result as string);
    reader.readAsDataURL(file);
    setIsDragging(false);
  }, [onImageSelect]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp', '.tiff'] },
    maxSize: 20 * 1024 * 1024,
    multiple: false,
    onDragEnter: () => setIsDragging(true),
    onDragLeave: () => setIsDragging(false),
  });

  const active = isDragActive || isDragging;

  return (
    <div className="w-full max-w-2xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <div
          {...getRootProps()}
          className={`
            relative cursor-pointer rounded-2xl border-2 border-dashed transition-all duration-300 overflow-hidden
            ${active
              ? 'border-purple-400 scale-[1.02]'
              : 'border-black/10 dark:border-white/20 hover:border-purple-400/60'
            }
          `}
          style={{
            background: active
              ? 'rgba(168, 85, 247, 0.07)'
              : 'var(--glass-bg-2)',
          }}
        >
          <input {...getInputProps()} />
          {active && (
            <div className="absolute inset-0 bg-gradient-radial from-purple-500/10 via-transparent to-transparent pointer-events-none" />
          )}

          <div className="flex flex-col items-center justify-center py-16 px-8 gap-5">
            <motion.div
              animate={active ? { scale: [1, 1.15, 1], rotate: [0, -5, 5, 0] } : {}}
              transition={{ duration: 0.5 }}
              className="relative"
            >
              <div className={`w-20 h-20 rounded-2xl flex items-center justify-center transition-all duration-300 ${active ? 'bg-purple-500/20 shadow-lg shadow-purple-500/20' : 'bg-black/5 dark:bg-white/5'}`}>
                {active
                  ? <Sparkles size={36} className="text-purple-500 dark:text-purple-400" />
                  : <Upload size={36} className="text-gray-400 dark:text-white/40" />
                }
              </div>
              {!active && (
                <div className="absolute -bottom-1 -right-1 w-7 h-7 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center shadow-lg">
                  <ImageIcon size={14} className="text-white" />
                </div>
              )}
            </motion.div>

            <div className="text-center space-y-2">
              <h3 className="text-xl font-semibold text-gray-800 dark:text-white">
                {active ? 'Drop your image here!' : 'Upload an Image to Analyze'}
              </h3>
              <p className="text-sm text-gray-500 dark:text-white/40">
                {active
                  ? 'Release to start AI analysis'
                  : 'Drag & drop or click to browse • JPG, PNG, WebP, GIF • Max 20MB'
                }
              </p>
            </div>

            {!active && (
              <div className="flex gap-2 flex-wrap justify-center">
                {['JPG', 'PNG', 'WebP', 'GIF', 'BMP', 'TIFF'].map(fmt => (
                  <span key={fmt} className="tag-badge bg-black/5 dark:bg-white/5 text-gray-500 dark:text-white/40 border border-black/10 dark:border-white/10">
                    {fmt}
                  </span>
                ))}
              </div>
            )}

            {!active && (
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="mt-2 px-8 py-3 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl text-white font-semibold text-sm shadow-lg shadow-purple-500/25 hover:shadow-purple-500/40 transition-all duration-300"
              >
                Choose Image
              </motion.button>
            )}
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3, duration: 0.5 }}
        className="flex flex-wrap justify-center gap-3 mt-5"
      >
        {[
          { icon: '🏷️', text: 'Label Detection' },
          { icon: '📝', text: 'Text (OCR)' },
          { icon: '👤', text: 'People Count' },
          { icon: '🎨', text: 'Color Palette' },
          { icon: '📦', text: 'Object Detection' },
          { icon: '📊', text: 'Image Metadata' },
        ].map(item => (
          <span key={item.text} className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-white/40 bg-black/[0.04] dark:bg-white/[0.03] border border-black/[0.07] dark:border-white/[0.06] px-3 py-1.5 rounded-full">
            <span>{item.icon}</span>
            <span>{item.text}</span>
          </span>
        ))}
      </motion.div>
    </div>
  );
}
