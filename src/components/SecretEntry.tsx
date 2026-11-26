import React, { useState } from 'react';
import { DigitPad } from './DigitPad';
import { CurrentGuessDisplay } from './FeedbackRow';
import { validateGuess } from '../utils/gameLogic';

interface SecretEntryProps {
  title?: string;
  subtitle?: string;
  playerName?: string;
  onConfirm: (secret: string) => void;
  onCancel?: () => void;
}

export function SecretEntry({
  title = 'Set your secret number',
  subtitle = 'Only you see this. Your opponent never sees it.',
  playerName,
  onConfirm,
  onCancel,
}: SecretEntryProps): React.JSX.Element {
  const [secretSlots, setSecretSlots] = useState<(string | null)[]>([null, null, null, null]);
  const [isMasked, setIsMasked] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const secret = secretSlots.every((s) => s !== null && s !== '')
    ? secretSlots.join('')
    : secretSlots.filter(Boolean).join('');

  const handleAddDigit = (digit: string) => {
    setErrorMessage(null);
    setSecretSlots((prev) => {
      if (prev.includes(digit)) return prev;
      const next = [...prev];
      const emptyIdx = next.findIndex((s) => !s);
      if (emptyIdx !== -1) {
        next[emptyIdx] = digit;
      }
      return next;
    });
  };

  const handleDeleteDigit = () => {
    setErrorMessage(null);
    setSecretSlots((prev) => {
      const next = [...prev];
      for (let i = 3; i >= 0; i--) {
        if (next[i]) {
          next[i] = null;
          break;
        }
      }
      return next;
    });
  };

  const handleSlotDrop = (digit: string, slotIndex: number) => {
    setErrorMessage(null);
    setSecretSlots((prev) => {
      const next = [...prev];
      const existingIdx = next.indexOf(digit);
      if (existingIdx !== -1) {
        next[existingIdx] = next[slotIndex];
      }
      next[slotIndex] = digit;
      return next;
    });
  };

  const handleSlotClick = (slotIndex: number) => {
    setErrorMessage(null);
    setSecretSlots((prev) => {
      const next = [...prev];
      next[slotIndex] = null;
      return next;
    });
  };

  const handleConfirm = () => {
    const validation = validateGuess(secret);
    if (!validation.isValid) {
      setErrorMessage(validation.error || 'Secret must be 4 different digits');
      return;
    }
    onConfirm(secret);
  };

  return (
    <div className="w-full flex flex-col justify-between min-h-full p-4 sm:p-5 bg-paper">
      {/* Header */}
      <div className="w-full flex items-center justify-between pb-2 border-b-2 border-ink">
        {onCancel ? (
          <button
            type="button"
            onClick={onCancel}
            className="py-1 px-3 rounded-full border-2 border-ink font-bold text-xs uppercase btn-press hover:bg-paper-soft"
          >
            ← Back
          </button>
        ) : (
          <div className="w-12" />
        )}
        <span className="font-black text-sm uppercase tracking-wider text-ink text-center">
          {playerName ? `${playerName}'s Secret` : 'Secret Setup'}
        </span>
        <button
          type="button"
          onClick={() => setIsMasked(!isMasked)}
          className="py-1 px-3 rounded-full border-2 border-ink font-bold text-xs uppercase btn-press hover:bg-paper-soft"
          title={isMasked ? 'Reveal secret' : 'Hide secret'}
        >
          {isMasked ? 'Show' : 'Hide'}
        </button>
      </div>

      {/* Title & Instructions */}
      <div className="text-center my-3">
        <h2 className="text-xl font-black uppercase text-ink tracking-tight">
          {title}
        </h2>
        <p className="text-xs font-semibold text-ink-soft mt-1 max-w-[280px] mx-auto">
          {subtitle}
        </p>
      </div>

      {/* 4 Secret Digit Cells (Supports Drag & Drop) */}
      <div className="flex flex-col items-center my-1.5">
        <CurrentGuessDisplay
          slots={secretSlots}
          onSlotDrop={handleSlotDrop}
          onSlotClick={handleSlotClick}
          isMasked={isMasked}
        />

        {errorMessage && (
          <p className="text-xs font-bold text-ink mt-2 uppercase tracking-wide bg-paper-soft px-3 py-0.5 border border-ink rounded-md">
            {errorMessage}
          </p>
        )}
      </div>

      {/* Digit Pad */}
      <div className="w-full my-1.5">
        <DigitPad
          currentGuess={secret}
          onAddDigit={handleAddDigit}
          onDeleteDigit={handleDeleteDigit}
          onGuess={handleConfirm}
          submitLabel="SET SECRET"
        />
      </div>

      {/* Security notice */}
      <div className="text-center text-[11px] font-semibold text-ink-soft pt-2">
        All 4 digits must be different (0-9)
      </div>
    </div>
  );
}
