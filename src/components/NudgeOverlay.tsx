import React from 'react';

/**
 * Pixel Paw Icon matching the cat mascot palette:
 * Black outline, white fur, pink paw pads (pink allowed ONLY inside the paws).
 * Text + paw image only, NO emoji.
 */
export function PixelPawIcon({ className = 'w-4 h-4' }: { className?: string }): React.JSX.Element {
  return (
    <svg
      className={className}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Outer Paw Contour */}
      <rect x="8" y="14" width="16" height="14" rx="6" fill="var(--color-paper, #FFFFFF)" stroke="var(--color-ink, #111111)" strokeWidth="2.5" />
      {/* Main Center Pad (Pink from pixel cat) */}
      <ellipse cx="16" cy="22" rx="4.5" ry="3.5" fill="#FB7185" />
      {/* 4 Toe Pads (Pink from pixel cat) */}
      <ellipse cx="10" cy="12" rx="2.5" ry="3.5" fill="#FB7185" stroke="var(--color-ink, #111111)" strokeWidth="1.5" />
      <ellipse cx="14" cy="9" rx="2.5" ry="3.5" fill="#FB7185" stroke="var(--color-ink, #111111)" strokeWidth="1.5" />
      <ellipse cx="18" cy="9" rx="2.5" ry="3.5" fill="#FB7185" stroke="var(--color-ink, #111111)" strokeWidth="1.5" />
      <ellipse cx="22" cy="12" rx="2.5" ry="3.5" fill="#FB7185" stroke="var(--color-ink, #111111)" strokeWidth="1.5" />
    </svg>
  );
}

interface NudgeOverlayProps {
  show: boolean;
}

/**
 * 2-second animated overlay on the opponent's screen when nudged.
 * Shows text "Your friend nudged you!" with flying pixel-cat paws.
 * Pink is allowed ONLY inside the paws. No emoji.
 */
export function NudgeOverlay({ show }: NudgeOverlayProps): React.JSX.Element | null {
  if (!show) return null;

  return (
    <div className="fixed inset-0 z-[100] pointer-events-none flex flex-col items-center justify-center overflow-hidden">
      {/* Flying Paws Track 1 (Left to Right) */}
      <div className="absolute top-[20%] left-[-10%] animate-[flyRight_1.8s_ease-out_forwards] flex gap-8">
        <PixelPawIcon className="w-16 h-16 transform -rotate-12 drop-shadow-md" />
        <PixelPawIcon className="w-14 h-14 transform rotate-6 drop-shadow-md" />
      </div>

      {/* Flying Paws Track 2 (Right to Left) */}
      <div className="absolute bottom-[25%] right-[-10%] animate-[flyLeft_1.8s_ease-out_forwards] flex gap-8">
        <PixelPawIcon className="w-16 h-16 transform rotate-45 drop-shadow-md" />
        <PixelPawIcon className="w-14 h-14 transform -rotate-20 drop-shadow-md" />
      </div>

      {/* Flying Paws Track 3 (Diagonal) */}
      <div className="absolute top-[55%] left-[-15%] animate-[flyRight_1.6s_ease-out_0.2s_forwards] flex gap-6">
        <PixelPawIcon className="w-12 h-12 transform rotate-15 drop-shadow-md" />
        <PixelPawIcon className="w-16 h-16 transform -rotate-6 drop-shadow-md" />
      </div>

      {/* Center Nudge Alert Banner */}
      <div className="relative bg-paper border-3 border-ink rounded-card shadow-hard-4 py-3 px-6 flex items-center gap-3 animate-bounce">
        <PixelPawIcon className="w-6 h-6 flex-shrink-0" />
        <span className="font-black text-sm sm:text-base uppercase tracking-tight text-ink">
          Your friend nudged you!
        </span>
        <PixelPawIcon className="w-6 h-6 flex-shrink-0" />
      </div>

      <style>{`
        @keyframes flyRight {
          0% { transform: translateX(0) scale(0.8); opacity: 0; }
          20% { opacity: 1; }
          80% { opacity: 1; }
          100% { transform: translateX(120vw) scale(1.2); opacity: 0; }
        }
        @keyframes flyLeft {
          0% { transform: translateX(0) scale(0.8); opacity: 0; }
          20% { opacity: 1; }
          80% { opacity: 1; }
          100% { transform: translateX(-120vw) scale(1.2); opacity: 0; }
        }
      `}</style>
    </div>
  );
}
