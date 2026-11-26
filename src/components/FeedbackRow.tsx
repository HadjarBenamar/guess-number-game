import React, { useState, useEffect } from 'react';

interface HistoryDigitsDisplayProps {
  digits: string;
  highlightedDigit?: string | null;
  onDigitClick?: (digit: string) => void;
}

/**
 * In history rows: Show only the guess digits in black on white (or dark on light in light mode;
 * in dark mode: white digits on card background).
 * Feature 1: Tap to highlight: tapping a digit highlights ALL occurrences of that digit across history.
 * Feature 2: Drag from history: each digit is draggable to drop into guess slots.
 * Remove ALL per-digit green/red colouring, remove ✓/✗ on individual digits.
 */
export function HistoryDigitsDisplay({
  digits,
  highlightedDigit,
  onDigitClick,
}: HistoryDigitsDisplayProps): React.JSX.Element {
  const cells = (digits || '').split('');

  return (
    <div className="flex items-center gap-1 sm:gap-1.5">
      {cells.map((d, idx) => {
        const isHighlighted = Boolean(highlightedDigit && highlightedDigit === d);

        return (
          <div
            key={idx}
            draggable
            data-drag-digit={d}
            onDragStart={(e) => {
              e.dataTransfer.setData('text/plain', d);
              e.dataTransfer.effectAllowed = 'copy';
            }}
            onClick={(e) => {
              e.stopPropagation();
              onDigitClick?.(d);
            }}
            className={`w-7 h-7 sm:w-8 sm:h-8 rounded border-2 tabular-nums flex items-center justify-center font-black text-sm sm:text-base cursor-pointer select-none transition-all ${
              isHighlighted
                ? 'bg-ink text-paper border-ink shadow-hard-2 scale-110 ring-2 ring-ink/30 z-10'
                : 'bg-paper text-ink border-ink hover:bg-paper-soft active:scale-95'
            }`}
            title={`Digit ${d} · Tap to highlight · Drag to guess slot`}
          >
            {d}
          </div>
        );
      })}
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
  guess?: string;
  slots?: (string | null)[];
  onSlotDrop?: (digit: string, slotIndex: number) => void;
  onSlotClick?: (slotIndex: number) => void;
  isMasked?: boolean;
}

/**
 * 4 Guess / Secret Slots:
 * Supports tap-to-enter (via parent), click to clear a slot,
 * and Drag & Drop onto specific slots from keypad and history rows.
 */
export function CurrentGuessDisplay({
  guess,
  slots,
  onSlotDrop,
  onSlotClick,
  isMasked = false,
}: CurrentGuessDisplayProps): React.JSX.Element {
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  // Compute 4 slot values from either `slots` prop or `guess` string
  const cells: (string | null)[] = slots
    ? [slots[0] || null, slots[1] || null, slots[2] || null, slots[3] || null]
    : [
        guess?.[0] || null,
        guess?.[1] || null,
        guess?.[2] || null,
        guess?.[3] || null,
      ];

  // Listen to mobile touch drag-and-drop events dispatched by touchDrag.ts
  useEffect(() => {
    if (!onSlotDrop) return;
    const handleTouchDrop = (e: Event) => {
      const customEvent = e as CustomEvent<{ digit: string; slotIndex: number }>;
      if (customEvent.detail) {
        onSlotDrop(customEvent.detail.digit, customEvent.detail.slotIndex);
      }
    };
    window.addEventListener('gtn-digit-drop', handleTouchDrop);
    return () => {
      window.removeEventListener('gtn-digit-drop', handleTouchDrop);
    };
  }, [onSlotDrop]);

  return (
    <div className="flex items-center justify-center gap-2 sm:gap-2.5">
      {cells.map((digit, idx) => {
        const isFilled = digit !== null && digit !== '';
        const isOver = dragOverIndex === idx;

        return (
          <div
            key={idx}
            data-guess-slot={idx}
            onDragOver={(e) => {
              e.preventDefault();
              e.dataTransfer.dropEffect = 'copy';
              setDragOverIndex(idx);
            }}
            onDragLeave={() => {
              setDragOverIndex((cur) => (cur === idx ? null : cur));
            }}
            onDrop={(e) => {
              e.preventDefault();
              setDragOverIndex(null);
              const droppedDigit = e.dataTransfer.getData('text/plain');
              if (droppedDigit && /^[0-9]$/.test(droppedDigit)) {
                onSlotDrop?.(droppedDigit, idx);
              }
            }}
            onClick={() => {
              if (isFilled) {
                onSlotClick?.(idx);
              }
            }}
            className={`w-10 h-11 sm:w-12 sm:h-13 rounded-lg flex items-center justify-center bg-paper tabular-nums transition-all select-none ${
              isOver
                ? 'border-2 border-ink ring-2 ring-ink/40 scale-105 bg-paper-soft'
                : isFilled
                ? 'border-2 border-ink text-ink font-black text-xl sm:text-2xl shadow-hard-2 cursor-pointer'
                : 'border-2 border-dashed border-ink/40 text-ink-soft'
            }`}
            title={
              isFilled
                ? `Slot ${idx + 1}: ${digit} (Click to remove)`
                : `Slot ${idx + 1} (Drop digit here)`
            }
          >
            {isFilled ? (isMasked ? '•' : digit) : isOver ? '↓' : ''}
          </div>
        );
      })}
    </div>
  );
}
