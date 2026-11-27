import React, { useState } from 'react';
import { UserProfile, GuessRecord, ActiveBotGame, ThemeMode } from '../types';
import {
  generateSecret,
  obfuscateSecret,
  deobfuscateSecret,
  validateGuess,
  evaluateGuess,
  isWinningGuess,
} from '../utils/gameLogic';
import { CurrentGuessDisplay, HistoryDigitsDisplay, FeedbackCountsLabel } from './FeedbackRow';
import { DigitPad } from './DigitPad';
import { RedDigitsRow } from './RedDigitsRow';
import { SparkleIcon, SunIcon, MoonIcon } from './icons/Icons';

interface BotGameProps {
  profile: UserProfile;
  theme?: ThemeMode;
  onToggleTheme?: () => void;
  onUpdateProfile: (updated: UserProfile) => void;
  onBackToHome: () => void;
}

export function BotGame({
  profile,
  theme = 'light',
  onToggleTheme,
  onUpdateProfile,
  onBackToHome,
}: BotGameProps): React.JSX.Element {
  // Guesses & active round are kept ONLY in memory. Never saved to localStorage.
  // On page reload or restart, always begins with a fresh game and EMPTY guesses.
  const [activeGame, setActiveGame] = useState<ActiveBotGame>(() => {
    const secret = generateSecret();
    return {
      id: `bot_${Date.now()}`,
      obfuscatedSecret: obfuscateSecret(secret),
      guesses: [],
      isGameOver: false,
      outcome: null,
      startTime: Date.now(),
    };
  });

  const [guessSlots, setGuessSlots] = useState<(string | null)[]>([null, null, null, null]);
  const [highlightedDigit, setHighlightedDigit] = useState<string | null>(null);
  const [redDigits, setRedDigits] = useState<Set<string>>(() => new Set());
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showGiveUpConfirm, setShowGiveUpConfirm] = useState<boolean>(false);
  const [showExitConfirm, setShowExitConfirm] = useState<boolean>(false);

  // Bot mode retains the 10-tries limit
  const guessesCount = activeGame.guesses.length;
  const guessesLeft = Math.max(0, 10 - guessesCount);

  // Form current guess string from slots (or empty if not all 4 are filled)
  const currentGuess = guessSlots.every((s) => s !== null && s !== '')
    ? guessSlots.join('')
    : guessSlots.filter(Boolean).join('');

  const handleAddDigit = (digit: string) => {
    if (activeGame.isGameOver) return;
    setErrorMessage(null);
    setGuessSlots((prev) => {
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
    if (activeGame.isGameOver) return;
    setErrorMessage(null);
    setGuessSlots((prev) => {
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
    if (activeGame.isGameOver) return;
    setErrorMessage(null);
    setGuessSlots((prev) => {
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
    if (activeGame.isGameOver) return;
    setErrorMessage(null);
    setGuessSlots((prev) => {
      const next = [...prev];
      next[slotIndex] = null;
      return next;
    });
  };

  const handleGuess = () => {
    if (activeGame.isGameOver) return;

    // Validate 4 distinct digits
    const validation = validateGuess(currentGuess);
    if (!validation.isValid) {
      setErrorMessage(validation.error || 'Invalid guess');
      return;
    }

    const secret = deobfuscateSecret(activeGame.obfuscatedSecret);
    const feedback = evaluateGuess(currentGuess, secret);
    const newGuessNumber = activeGame.guesses.length + 1;
    const newGuessesLeft = 10 - newGuessNumber;

    const record: GuessRecord = {
      guessNumber: newGuessNumber,
      guess: currentGuess,
      greenCount: feedback.greenCount,
      yellowCount: feedback.yellowCount,
      guessesLeftAfter: newGuessesLeft,
      timestamp: Date.now(),
    };

    const updatedGuesses = [record, ...activeGame.guesses];
    const isWin = isWinningGuess(feedback);
    const isLoss = !isWin && newGuessesLeft <= 0;

    if (isWin || isLoss) {
      const outcome: 'win' | 'loss' = isWin ? 'win' : 'loss';
      const xpEarned = isWin ? 100 : 20;

      const finishedGame: ActiveBotGame = {
        ...activeGame,
        guesses: updatedGuesses, // Kept in memory so player can review round
        isGameOver: true,
        outcome,
        secretRevealed: secret,
      };
      setActiveGame(finishedGame);

      // Update user stats numbers only (guesses are NEVER saved)
      const nextGamesPlayed = profile.stats.gamesPlayed + 1;
      const nextGamesWon = isWin ? profile.stats.gamesWon + 1 : profile.stats.gamesWon;
      const nextStreak = isWin ? profile.stats.currentStreak + 1 : 0;
      const nextBestStreak = Math.max(profile.stats.bestStreak, nextStreak);

      onUpdateProfile({
        ...profile,
        xp: profile.xp + xpEarned,
        stats: {
          gamesPlayed: nextGamesPlayed,
          gamesWon: nextGamesWon,
          currentStreak: nextStreak,
          bestStreak: nextBestStreak,
        },
      });
    } else {
      setActiveGame({
        ...activeGame,
        guesses: updatedGuesses,
      });
    }

    setGuessSlots([null, null, null, null]);
    setErrorMessage(null);
  };

  // Give Up handler: ends round, reveals secret, keeps guesses in memory for review
  const handleGiveUp = () => {
    setShowGiveUpConfirm(false);
    const secret = deobfuscateSecret(activeGame.obfuscatedSecret);
    const finishedGame: ActiveBotGame = {
      ...activeGame,
      isGameOver: true,
      outcome: 'loss',
      secretRevealed: secret,
    };
    setActiveGame(finishedGame);
  };

  // Start new game: ONLY now is the guesses list cleared, with a new secret number
  const handleStartNewGame = () => {
    const newSecret = generateSecret();
    const newGame: ActiveBotGame = {
      id: `bot_${Date.now()}`,
      obfuscatedSecret: obfuscateSecret(newSecret),
      guesses: [], // Empty list for new game
      isGameOver: false,
      outcome: null,
      startTime: Date.now(),
    };
    setActiveGame(newGame);
    setGuessSlots([null, null, null, null]);
    setHighlightedDigit(null);
    setRedDigits(new Set());
    setErrorMessage(null);
  };

  const handleBack = () => {
    if (!activeGame.isGameOver && activeGame.guesses.length > 0) {
      setShowExitConfirm(true);
    } else {
      onBackToHome();
    }
  };

  return (
    <div className="w-full flex flex-col justify-between min-h-screen sm:min-h-[844px] p-3 sm:p-5 relative bg-paper">
      {/* Top Bar */}
      <header className="w-full flex items-center justify-between pb-2 border-b-2 border-ink">
        <button
          type="button"
          onClick={handleBack}
          className="py-1 px-2.5 rounded-full border-2 border-ink font-bold text-xs uppercase btn-press hover:bg-paper-soft"
          title="Back to home"
        >
          ← Home
        </button>

        <span className="font-black text-sm uppercase tracking-wider text-ink">
          VS BOT
        </span>

        <div className="flex items-center gap-1.5">
          {!activeGame.isGameOver ? (
            <>
              <button
                type="button"
                onClick={() => setShowGiveUpConfirm(true)}
                className="text-[11px] font-bold text-ink underline uppercase hover:text-black cursor-pointer mr-1"
              >
                Give Up
              </button>
              <span className="text-xs font-bold text-ink-soft tabular-nums">
                {guessesLeft} / 10 left
              </span>
            </>
          ) : (
            <span className="text-xs font-black uppercase text-ink">
              Round Ended
            </span>
          )}

          {onToggleTheme && (
            <button
              type="button"
              onClick={onToggleTheme}
              className="w-7 h-7 rounded-full border-2 border-ink bg-paper text-ink flex items-center justify-center btn-press hover:bg-paper-soft cursor-pointer transition-colors ml-1"
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? (
                <SunIcon className="w-3.5 h-3.5 text-ink" />
              ) : (
                <MoonIcon className="w-3.5 h-3.5 text-ink" />
              )}
            </button>
          )}
        </div>
      </header>

      {/* Secret Status Line or End-of-Round Review Banner */}
      {!activeGame.isGameOver ? (
        <div className="text-center py-1 px-1">
          <p className="text-[11px] sm:text-xs font-semibold text-ink-soft">
            Bot picked a secret. 4 different digits.
          </p>
        </div>
      ) : (
        <div className="w-full my-2 p-4 bg-paper border-3 border-ink rounded-card shadow-hard-4 flex flex-col items-center text-center relative">
          <div className="absolute top-2.5 left-2.5 text-ink">
            <SparkleIcon className="w-4 h-4" />
          </div>
          <div className="absolute top-2.5 right-2.5 text-ink">
            <SparkleIcon className="w-4 h-4" />
          </div>

          <h3 className="text-xl font-black uppercase tracking-tight text-ink mt-0.5">
            {activeGame.outcome === 'win' ? 'YOU WIN!' : 'BOT WINS'}
          </h3>

          <p className="text-xs font-semibold text-ink-soft mt-0.5">
            {activeGame.outcome === 'win'
              ? `Code broken in ${activeGame.guesses.length} guesses (+100 XP)`
              : 'Round ended (+20 XP)'}
          </p>

          <div className="my-2.5 py-1 px-4 border-2 border-ink rounded-input bg-paper-soft flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-ink-soft">
              Secret Was:
            </span>
            <span className="text-lg font-black text-ink tracking-widest tabular-nums">
              {activeGame.secretRevealed}
            </span>
          </div>

          <div className="w-full flex gap-2 mt-1">
            <button
              type="button"
              onClick={handleStartNewGame}
              className="flex-1 py-2.5 rounded-full bg-ink text-paper border-2 border-ink font-black text-xs uppercase tracking-wider shadow-hard-3 btn-press cursor-pointer"
            >
              Start New Game
            </button>
            <button
              type="button"
              onClick={onBackToHome}
              className="flex-1 py-2.5 rounded-full bg-paper text-ink border-2 border-ink font-bold text-xs uppercase tracking-wider shadow-hard-2 btn-press cursor-pointer hover:bg-paper-soft"
            >
              Back to Home
            </button>
          </div>
        </div>
      )}

      {/* Current Guess Display (Supports drag & drop onto individual slots) */}
      {!activeGame.isGameOver && (
        <div className="my-0.5 flex flex-col items-center">
          <CurrentGuessDisplay
            slots={guessSlots}
            onSlotDrop={handleSlotDrop}
            onSlotClick={handleSlotClick}
          />
          {errorMessage && (
            <p className="text-xs font-bold text-ink mt-1.5 uppercase tracking-wide bg-paper-soft px-3 py-0.5 border border-ink rounded-md">
              {errorMessage}
            </p>
          )}

          {/* Guesses-Left 10 Dots (Bot Only) */}
          <div className="flex flex-col items-center gap-1 py-0.5 mt-1">
            <div className="flex items-center gap-1">
              {Array.from({ length: 10 }).map((_, idx) => {
                const isUsed = idx < guessesCount;
                return (
                  <div
                    key={idx}
                    className={`w-2 h-2 rounded-full border border-ink transition-all ${
                      isUsed ? 'bg-ink' : 'bg-paper'
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* GUESSES HISTORY list: Shows ONLY current round guesses for review */}
      <div className="w-full mt-1 pt-1 border-t-2 border-ink flex-1 flex flex-col min-h-0">
        <div className="flex items-center justify-between mb-1 px-0.5">
          <span className="text-xs font-black uppercase tracking-wider text-ink">
            {activeGame.isGameOver ? 'Review Round Guesses' : 'Guesses History'} ({guessesCount})
          </span>
          <span className="text-[11px] font-semibold text-ink-soft">
            {activeGame.isGameOver ? 'Current round' : 'Newest at top'}
          </span>
        </div>

        <div className="flex-1 overflow-y-auto max-h-[220px] sm:max-h-[280px] flex flex-col gap-1.5 sm:gap-2 pr-1">
          {activeGame.guesses.length === 0 ? (
            <div className="my-auto text-center py-4 border-2 border-dashed border-ink/40 rounded-card p-3">
              <p className="text-xs font-semibold text-ink-soft">
                No guesses yet — your first guess goes here.
              </p>
            </div>
          ) : (
            activeGame.guesses.map((rec) => (
              <div
                key={rec.guessNumber}
                className="w-full bg-paper border-2 border-ink rounded-lg sm:rounded-card p-1.5 sm:p-2 shadow-hard-2 flex items-center justify-between"
              >
                <div className="flex items-center gap-2">
                  <span className="font-black text-sm text-ink tabular-nums">
                    #{rec.guessNumber}
                  </span>
                  <HistoryDigitsDisplay
                    digits={rec.guess}
                    highlightedDigit={highlightedDigit}
                    onDigitClick={(d) => setHighlightedDigit((prev) => (prev === d ? null : d))}
                  />
                </div>
                {/* ALWAYS shows exact numbers: e.g. "1 green, 2 yellow" */}
                <FeedbackCountsLabel
                  greenCount={rec.greenCount}
                  yellowCount={rec.yellowCount}
                />
              </div>
            ))
          )}
        </div>
      </div>

      {/* Red Section under history and above keypad */}
      {!activeGame.isGameOver && (
        <div className="w-full flex flex-col">
          <RedDigitsRow
            redDigits={redDigits}
            onToggleRed={(d) =>
              setRedDigits((prev) => {
                const next = new Set(prev);
                if (next.has(d)) next.delete(d);
                else next.add(d);
                return next;
              })
            }
          />

          {/* Digit Pad */}
          <div className="w-full my-0.5">
            <DigitPad
              currentGuess={currentGuess}
              onAddDigit={handleAddDigit}
              onDeleteDigit={handleDeleteDigit}
              onGuess={handleGuess}
              disabled={activeGame.isGameOver}
            />
          </div>
        </div>
      )}

      {/* Give Up Confirmation Dialog */}
      {showGiveUpConfirm && (
        <div className="fixed inset-0 bg-ink/60 flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-xs bg-paper border-3 border-ink rounded-card shadow-hard-4 p-5 flex flex-col items-center text-center">
            <h4 className="text-base font-black uppercase tracking-tight text-ink">
              Give Up Round?
            </h4>
            <p className="text-xs text-ink-soft mt-1">
              The secret number will be revealed and you can review your guesses.
            </p>
            <div className="w-full mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => setShowGiveUpConfirm(false)}
                className="flex-1 py-2.5 rounded-full bg-paper text-ink border-2 border-ink font-bold text-xs uppercase shadow-hard-2 btn-press"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleGiveUp}
                className="flex-1 py-2.5 rounded-full bg-ink text-paper border-2 border-ink font-black text-xs uppercase shadow-hard-2 btn-press"
              >
                Give Up
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Exit Game Confirmation Dialog */}
      {showExitConfirm && (
        <div className="fixed inset-0 bg-ink/60 flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-xs bg-paper border-3 border-ink rounded-card shadow-hard-4 p-5 flex flex-col items-center text-center">
            <h4 className="text-base font-black uppercase tracking-tight text-ink">
              Leave Match?
            </h4>
            <p className="text-xs text-ink-soft mt-1">
              Your match progress is not saved and will reset on return.
            </p>
            <div className="w-full mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => setShowExitConfirm(false)}
                className="flex-1 py-2.5 rounded-full bg-paper text-ink border-2 border-ink font-bold text-xs uppercase shadow-hard-2 btn-press"
              >
                Stay
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowExitConfirm(false);
                  onBackToHome();
                }}
                className="flex-1 py-2.5 rounded-full bg-ink text-paper border-2 border-ink font-black text-xs uppercase shadow-hard-2 btn-press"
              >
                Leave
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
