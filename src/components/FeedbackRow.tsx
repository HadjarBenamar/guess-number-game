import React from 'react';

interface HistoryDigitsDisplayProps {
  digits: string;
}

/**
 * In history rows: Show only the guess digits in black on white (or dark on light in light mode;
 * in dark mode: white digits on card background).
 * Remove ALL per-digit green/red colouring, remove ✓/✗ on individual digits.
 */
export function HistoryDigitsDisplay({ digits }: HistoryDigitsDisplayProps): React.JSX.Element {
  const cells = (digits || '').split('');

  return (
    <div className="flex items-center gap-1 sm:gap-1.5">
      {cells.map((d, idx) => (
        <div
          key={idx}
          className="w-7 h-7 sm:w-8 sm:h-8 rounded border-2 border-ink bg-paper text-ink flex items-center justify-center font-black text-sm sm:text-base tabular-nums shadow-sm"
        >
          {d}
        </div>
      ))}
    </div>
  );
}

interface FeedbackCountsLabelProps {
  greenCount?: number | null;
  yellowCount?: number | null;
}

/**
 * Text "X green, Y yellow":
 * ALWAYS shows the numbers, e.g. "1 green, 2 yellow" — never just "green, yellow".
 * Green #16A34A used ONLY for green count label text.
 * Yellow #EAB308 used ONLY for yellow count label text.
 * Digits themselves stay neutral.
 */
export function FeedbackCountsLabel({
  greenCount,
  yellowCount,
}: FeedbackCountsLabelProps): React.JSX.Element {
  const g = typeof greenCount === 'number' && !isNaN(greenCount) ? greenCount : 0;
  const y = typeof yellowCount === 'number' && !isNaN(yellowCount) ? yellowCount : 0;

  return (
    <span className="font-black text-xs sm:text-sm tabular-nums tracking-wide inline-flex items-center gap-1">
      <span className="text-feedback-green">{g} green</span>
      <span className="text-ink-soft">,</span>
      <span className="text-feedback-yellow">{y} yellow</span>
    </span>
  );
}

interface CurrentGuessDisplayProps {
  guess: string;
}

export function CurrentGuessDisplay({ guess }: CurrentGuessDisplayProps): React.JSX.Element {
  const cells: (string | null)[] = [
    guess[0] || null,
    guess[1] || null,
    guess[2] || null,
    guess[3] || null,
  ];

  return (
    <div className="flex items-center justify-center gap-2 sm:gap-2.5">
      {cells.map((digit, idx) => {
        const isFilled = digit !== null;
        return (
          <div
            key={idx}
            className={`w-10 h-11 sm:w-12 sm:h-13 rounded-lg flex items-center justify-center bg-paper tabular-nums transition-all ${
              isFilled
                ? 'border-2 border-ink text-ink font-black text-xl sm:text-2xl shadow-hard-2'
                : 'border-2 border-dashed border-ink/40 text-ink-soft'
            }`}
          >
            {isFilled ? digit : ''}
          </div>
        );
      })}
    </div>
  );
}
