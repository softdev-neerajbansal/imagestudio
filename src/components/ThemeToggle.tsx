import { motion } from 'framer-motion';
import { Sun, Moon } from 'lucide-react';

interface ThemeToggleProps {
  isDark: boolean;
  onToggle: () => void;
}

export default function ThemeToggle({ isDark, onToggle }: ThemeToggleProps) {
  return (
    <motion.button
      onClick={onToggle}
      whileTap={{ scale: 0.9 }}
      className="relative w-14 h-7 rounded-full flex items-center px-1 transition-colors duration-300"
      style={{
        background: isDark
          ? 'linear-gradient(135deg, #312e81, #4c1d95)'
          : 'linear-gradient(135deg, #fbbf24, #f97316)',
        boxShadow: isDark
          ? '0 0 12px rgba(139,92,246,0.4)'
          : '0 0 12px rgba(251,191,36,0.4)',
      }}
      aria-label="Toggle theme"
    >
      {/* Track icons */}
      <Sun size={11} className="absolute left-1.5 text-yellow-200 opacity-70" />
      <Moon size={11} className="absolute right-1.5 text-indigo-200 opacity-70" />

      {/* Thumb */}
      <motion.div
        layout
        animate={{ x: isDark ? 26 : 0 }}
        transition={{ type: 'spring', stiffness: 500, damping: 35 }}
        className="w-5 h-5 rounded-full flex items-center justify-center shadow-md z-10"
        style={{ background: 'white' }}
      >
        <motion.div
          animate={{ rotate: isDark ? 0 : 180 }}
          transition={{ duration: 0.4 }}
        >
          {isDark
            ? <Moon size={11} className="text-indigo-600" />
            : <Sun size={11} className="text-yellow-500" />
          }
        </motion.div>
      </motion.div>
    </motion.button>
  );
}
