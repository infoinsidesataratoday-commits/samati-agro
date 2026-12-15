import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { prefersReducedMotion } from './webglUtils';

const CUSTOM_LOGO_SRC = '/assets/aistudio/20261215_141538_66bc909f.png';

interface SamatiEmblem3DProps {
  variant?: 'hero' | 'compact';
  showWordmark?: boolean;
  onRevealComplete?: () => void;
}

export const SamatiEmblemSvg: React.FC<{ className?: string }> = ({
  className = 'w-14 h-14',
}) => (
  <span
    className={`inline-flex items-center justify-center rounded-full overflow-hidden bg-white shrink-0 ${className}`}
  >
    <img
      src={CUSTOM_LOGO_SRC}
      alt="Samati Agro Group Logo"
      className="w-full h-full object-contain scale-[2.12] translate-x-[0.16%] -translate-y-[0.57%] select-none"
    />
  </span>
);

export const SamatiEmblem3D: React.FC<SamatiEmblem3DProps> = ({
  variant = 'hero',
  showWordmark = true,
  onRevealComplete,
}) => {
  const badgeRef = useRef<HTMLDivElement>(null);
  const wordmarkRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (variant === 'compact') return;

    const badgeEl = badgeRef.current;
    const wordmarkEl = wordmarkRef.current;
    if (!badgeEl) return;

    if (prefersReducedMotion()) {
      if (wordmarkEl) {
        wordmarkEl.style.opacity = '1';
        wordmarkEl.style.transform = 'translateY(0px)';
      }
      onRevealComplete?.();
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => {
        onRevealComplete?.();
      },
    });

    gsap.set(badgeEl, { opacity: 0, scale: 0.88 });
    tl.to(badgeEl, { opacity: 1, scale: 1, duration: 0.85, ease: 'back.out(1.3)' }, 0);

    if (wordmarkEl) {
      gsap.set(wordmarkEl, { opacity: 0, y: 14 });
      tl.to(wordmarkEl, { opacity: 1, y: 0, duration: 0.75, ease: 'power3.out' }, 0.35);
    }

    return () => {
      tl.kill();
    };
  }, [variant, onRevealComplete]);

  if (variant === 'compact') {
    return (
      <div className="inline-flex items-center gap-3">
        <SamatiEmblemSvg className="w-14 h-14 transition-transform duration-300 hover:scale-105" />
        {showWordmark && (
          <div className="leading-none">
            <span className="block font-editorial text-lg font-bold tracking-wide text-[#073B26] whitespace-nowrap">
              SAMATI AGRO GROUP
            </span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div
        ref={badgeRef}
        className="relative w-44 h-44 sm:w-52 sm:h-52 rounded-full overflow-hidden bg-white shadow-md shrink-0 flex items-center justify-center"
        aria-label="Samati Agro Group Logo"
      >
        <img
          src={CUSTOM_LOGO_SRC}
          alt="Samati Agro Group Logo"
          className="w-full h-full object-contain scale-[2.12] translate-x-[0.16%] -translate-y-[0.57%] select-none"
        />
      </div>

      {showWordmark && (
        <div ref={wordmarkRef} className="text-center sm:text-left">
          <p className="text-xs font-semibold tracking-[0.22em] uppercase text-[#8B6A24]">
            International Agricultural Enterprise
          </p>
          <p className="font-editorial text-2xl sm:text-3xl font-bold text-[#062C1E] tracking-wide mt-1">
            SAMATI AGRO GROUP
          </p>
          <p className="text-sm font-medium text-[#1F4A37] mt-0.5">
            Growing Today. Sustaining Tomorrow.
          </p>
        </div>
      )}
    </div>
  );
};
