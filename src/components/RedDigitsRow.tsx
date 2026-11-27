import React from 'react';

interface RedDigitsRowProps {
  redDigits: Set<string>;
  onToggleRed: (digit: string) => void;
}

const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

/**
 * Red Digits section:
 * A private row of digits 0-9 located between the history and keypad.
 * Tap a digit to mark it RED (#DC2626 only) = player thinks that digit is NOT in the secret.
 * Tap again to un-mark it.
 * Note only: does NOT block keypad input. Private to player. Never marked automatically.
 */
export function RedDigitsRow({ redDigits, onToggleRed }: RedDigitsRowProps): React.JSX.Element {
  return (
    <div className="w-full my-1 flex flex-col items-center gap-0.5">
      <div className="w-full flex items-center justify-between px-1">
        <span className="text-[10px] font-black uppercase tracking-wider text-ink-soft">
          Excluded Digits Note
        </span>
        <span className="text-[9px] font-semibold text-ink-soft">
          Private · Tap to mark RED
        </span>
      </div>

      <div className="w-full grid grid-cols-10 gap-1">
        {DIGITS.map((d) => {
          const isRed = redDigits.has(d);

          return (
            <button
              key={d}
              type="button"
              onClick={() => onToggleRed(d)}
              title={
                isRed
                  ? `Digit ${d} marked RED (excluded) · Tap to clear`
                  : `Tap to mark digit ${d} RED (excluded)`
              }
              aria-label={`Mark digit ${d} red`}
              className={`h-7 rounded text-xs tabular-nums font-black transition-all flex items-center justify-center cursor-pointer select-none ${
                isRed
                  ? 'bg-[#DC2626] text-white border-2 border-[#DC2626] shadow-sm line-through'
                  : 'bg-paper text-ink border border-ink/40 hover:bg-paper-soft'
              }`}
            >
              {d}
            </button>
          );
        })}
      </div>
    </div>
  );
}
