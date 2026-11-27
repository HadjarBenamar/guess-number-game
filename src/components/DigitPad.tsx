import React from 'react';

interface DigitPadProps {
  currentGuess: string;
  onAddDigit: (digit: string) => void;
  onDeleteDigit: () => void;
  onGuess: () => void;
  disabled?: boolean;
  submitLabel?: string;
  isSubmitLocked?: boolean;
  lockedSubmitLabel?: string;
}

export function DigitPad({
  currentGuess,
  onAddDigit,
  onDeleteDigit,
  onGuess,
  disabled = false,
  submitLabel = 'GUESS',
  isSubmitLocked = false,
  lockedSubmitLabel = "WAITING FOR OPPONENT'S TURN",
}: DigitPadProps): React.JSX.Element {
  const usedDigits = new Set(currentGuess.split(''));
  const canGuess = !disabled && !isSubmitLocked && currentGuess.length === 4;

  const handleKeyClick = (digit: string) => {
    if (disabled) return;
    if (usedDigits.has(digit)) return;
    if (currentGuess.length >= 4) return;
    onAddDigit(digit);
  };

  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

  return (
    <div className="w-full flex flex-col gap-1.5">
      {/* 3x3 Keys for 1-9 */}
      <div className="grid grid-cols-3 gap-1.5">
        {keys.map((d) => {
          const isUsed = usedDigits.has(d);
          const isKeyDisabled = disabled || isUsed || currentGuess.length >= 4;

          return (
            <button
              key={d}
              type="button"
              disabled={isKeyDisabled}
              draggable={!isKeyDisabled}
              data-drag-digit={!isKeyDisabled ? d : undefined}
              onDragStart={(e) => {
                if (!isKeyDisabled) {
                  e.dataTransfer.setData('text/plain', d);
                  e.dataTransfer.effectAllowed = 'copy';
                }
              }}
              onClick={() => handleKeyClick(d)}
              title={isKeyDisabled ? undefined : `Digit ${d} · Tap or Drag to slot`}
              className={`h-10 sm:h-11 min-h-[40px] sm:min-h-[44px] rounded-lg text-lg sm:text-xl font-black tabular-nums transition-all flex items-center justify-center select-none ${
                isUsed
                  ? 'bg-paper text-ink-soft/40 border-2 border-ink-soft/30 line-through cursor-not-allowed'
                  : disabled
                  ? 'bg-paper text-ink-soft/40 border-2 border-ink-soft/30 cursor-not-allowed'
                  : 'bg-paper text-ink border-2 border-ink shadow-hard-2 btn-press hover:bg-paper-soft cursor-pointer active:cursor-grabbing'
              }`}
            >
              {d}
            </button>
          );
        })}
      </div>

      {/* Bottom Row: Backspace, 0, CLR */}
      <div className="grid grid-cols-3 gap-1.5">
        {/* Backspace */}
        <button
          type="button"
          disabled={disabled || currentGuess.length === 0}
          onClick={onDeleteDigit}
          className={`h-10 sm:h-11 min-h-[40px] sm:min-h-[44px] rounded-lg text-base font-black transition-all flex items-center justify-center ${
            disabled || currentGuess.length === 0
              ? 'bg-paper text-ink-soft/40 border-2 border-ink-soft/30 cursor-not-allowed'
              : 'bg-paper text-ink border-2 border-ink shadow-hard-2 btn-press hover:bg-paper-soft cursor-pointer'
          }`}
          title="Delete last digit"
          aria-label="Delete last digit"
        >
          ⌫
        </button>

        {/* Digit 0 */}
        {(() => {
          const isUsed = usedDigits.has('0');
          const isKeyDisabled = disabled || isUsed || currentGuess.length >= 4;

          return (
            <button
              type="button"
              disabled={isKeyDisabled}
              draggable={!isKeyDisabled}
              data-drag-digit={!isKeyDisabled ? '0' : undefined}
              onDragStart={(e) => {
                if (!isKeyDisabled) {
                  e.dataTransfer.setData('text/plain', '0');
                  e.dataTransfer.effectAllowed = 'copy';
                }
              }}
              onClick={() => handleKeyClick('0')}
              title={isKeyDisabled ? undefined : 'Digit 0 · Tap or Drag to slot'}
              className={`h-10 sm:h-11 min-h-[40px] sm:min-h-[44px] rounded-lg text-lg sm:text-xl font-black tabular-nums transition-all flex items-center justify-center select-none ${
                isUsed
                  ? 'bg-paper text-ink-soft/40 border-2 border-ink-soft/30 line-through cursor-not-allowed'
                  : disabled
                  ? 'bg-paper text-ink-soft/40 border-2 border-ink-soft/30 cursor-not-allowed'
                  : 'bg-paper text-ink border-2 border-ink shadow-hard-2 btn-press hover:bg-paper-soft cursor-pointer active:cursor-grabbing'
              }`}
            >
              0
            </button>
          );
        })()}

        {/* Clear All Key */}
        <button
          type="button"
          disabled={disabled || currentGuess.length === 0}
          onClick={() => {
            if (!disabled && currentGuess.length > 0) {
              for (let i = 0; i < 4; i++) onDeleteDigit();
            }
          }}
          className={`h-10 sm:h-11 min-h-[40px] sm:min-h-[44px] rounded-lg text-[11px] font-black uppercase tracking-wider transition-all flex items-center justify-center ${
            disabled || currentGuess.length === 0
              ? 'bg-paper text-ink-soft/40 border-2 border-ink-soft/30 cursor-not-allowed'
              : 'bg-paper text-ink border-2 border-ink shadow-hard-2 btn-press hover:bg-paper-soft cursor-pointer'
          }`}
          title="Clear input"
        >
          CLR
        </button>
      </div>

      {/* Full Width Action Button (smaller, tighter) */}
      <div className="w-full mt-0.5">
        {isSubmitLocked ? (
          <button
            type="button"
            disabled
            className="w-full py-2.5 sm:py-3 rounded-full bg-paper text-ink-soft border-2 border-ink-soft font-bold text-xs sm:text-sm uppercase tracking-wider cursor-not-allowed opacity-80"
          >
            {lockedSubmitLabel}
          </button>
        ) : canGuess ? (
          <button
            type="button"
            onClick={onGuess}
            className="w-full py-2.5 sm:py-3 rounded-full bg-ink text-paper border-2 border-ink font-black text-xs sm:text-sm uppercase tracking-wider shadow-hard-3 btn-press cursor-pointer hover:opacity-90 transition-all"
          >
            {submitLabel}
          </button>
        ) : (
          <button
            type="button"
            disabled
            className="w-full py-2.5 sm:py-3 rounded-full bg-paper text-ink-soft border-2 border-ink-soft font-bold text-xs sm:text-sm uppercase tracking-wider cursor-not-allowed opacity-80"
          >
            {submitLabel}
          </button>
        )}
      </div>
    </div>
  );
}
