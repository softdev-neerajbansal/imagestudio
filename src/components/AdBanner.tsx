import { useEffect, useRef } from 'react';

interface AdBannerProps {
  slot: string;
  format?: 'auto' | 'horizontal' | 'vertical' | 'rectangle';
  className?: string;
  label?: string;
}

declare global {
  interface Window { adsbygoogle: unknown[]; }
}

export default function AdBanner({ slot, format = 'auto', className = '', label = 'Advertisement' }: AdBannerProps) {
  const initialized = useRef(false);
  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch { /* not loaded in dev */ }
  }, []);

  return (
    <div className={`relative pt-4 ${className}`}>
      <div className="absolute top-0 left-1/2 -translate-x-1/2">
        <span className="text-[10px] text-gray-400 dark:text-white/20 bg-black/5 dark:bg-white/5 px-3 py-0.5 rounded-full border border-black/10 dark:border-white/10 uppercase tracking-widest">
          {label}
        </span>
      </div>
      <div className="ad-container min-h-[90px] w-full rounded-xl overflow-hidden">
        <ins
          className="adsbygoogle"
          style={{ display: 'block' }}
          data-ad-client="ca-pub-XXXXXXXXXX"
          data-ad-slot={slot}
          data-ad-format={format}
          data-full-width-responsive="true"
        />
        <div className="flex flex-col items-center justify-center h-full min-h-[90px] gap-1 pointer-events-none select-none">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500/15 to-pink-500/15 flex items-center justify-center">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="rgba(168,85,247,0.5)" strokeWidth="2">
              <rect x="2" y="3" width="20" height="14" rx="2" /><path d="M8 21h8M12 17v4" />
            </svg>
          </div>
          <span className="text-xs text-gray-400 dark:text-white/20 uppercase tracking-widest">Ad Space</span>
        </div>
      </div>
    </div>
  );
}
