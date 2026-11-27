import React, { useState } from 'react';
import { UserProfile, GuessRecord, ThemeMode } from '../types';
import {
  evaluateGuess,
  isWinningGuess,
} from '../utils/gameLogic';
import { CurrentGuessDisplay, HistoryDigitsDisplay, FeedbackCountsLabel } from './FeedbackRow';
import { DigitPad } from './DigitPad';
import { RedDigitsRow } from './RedDigitsRow';
import { SecretEntry } from './SecretEntry';
import { SparkleIcon, SunIcon, MoonIcon } from './icons/Icons';

interface PassAndPlayProps {
  profile: UserProfile;
  theme?: ThemeMode;
  onToggleTheme?: () => void;
  onUpdateProfile: (updated: UserProfile) => void;
  onBackToHome: () => void;
}

type Stage =
  | 'p1-secret'
  | 'pass-to-p2-secret'
  | 'p2-secret'
  | 'interstitial'
  | 'playing'
  | 'game-over';

export function PassAndPlay({
  profile,
  theme = 'light',
  onToggleTheme,
  onUpdateProfile,
  onBackToHome,
}: PassAndPlayProps): React.JSX.Element {
  const [stage, setStage] = useState<Stage>('p1-secret');
  const [p1Name] = useState<string>(profile.nickname || 'Player 1');
  const [p2Name] = useState<string>('Player 2');

  const [p1Secret, setP1Secret] = useState<string>('');
  const [p2Secret, setP2Secret] = useState<string>('');

  const [activePlayer, setActivePlayer] = useState<'p1' | 'p2'>('p1');
  const [p1Guesses, setP1Guesses] = useState<GuessRecord[]>([]);
  const [p2Guesses, setP2Guesses] = useState<GuessRecord[]>([]);

  const [guessSlots, setGuessSlots] = useState<(string | null)[]>([null, null, null, null]);
  const [highlightedDigit, setHighlightedDigit] = useState<string | null>(null);
  const [p1RedDigits, setP1RedDigits] = useState<Set<string>>(() => new Set());
  const [p2RedDigits, setP2RedDigits] = useState<Set<string>>(() => new Set());
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'p1' | 'p2'>('p1');

  const [gameOutcome, setGameOutcome] = useState<'p1-win' | 'p2-win' | null>(null);

  // Stage 1: P1 sets secret
  if (stage === 'p1-secret') {
    return (
      <SecretEntry
        title="Player 1: Set Secret"
        subtitle="Only Player 1 should see this number."
        playerName={p1Name}
        onConfirm={(secret) => {
          setP1Secret(secret);
          setStage('pass-to-p2-secret');
        }}
        onCancel={onBackToHome}
      />
    );
  }

  // Interstitial between secrets
  if (stage === 'pass-to-p2-secret') {
    return (
      <div className="w-full flex-1 flex flex-col justify-center items-center text-center p-6 bg-paper">
        <div className="w-20 h-20 rounded-full border-3 border-ink flex items-center justify-center font-black text-2xl mb-4">
          ➔
        </div>
        <h2 className="text-xl font-black uppercase text-ink">
          Pass the phone to {p2Name}
        </h2>
        <p className="text-xs font-semibold text-ink-soft mt-1 max-w-[260px]">
          Make sure {p1Name} looks away so secrets stay safe.
        </p>
        <button
          type="button"
          onClick={() => setStage('p2-secret')}
          className="mt-6 w-full max-w-xs py-3.5 rounded-full bg-ink text-paper border-2 border-ink font-black text-sm uppercase tracking-wider shadow-hard-4 btn-press cursor-pointer"
        >
          I'm Ready
        </button>
      </div>
    );
  }

  // Stage 2: P2 sets secret
  if (stage === 'p2-secret') {
    return (
      <SecretEntry
        title="Player 2: Set Secret"
        subtitle="Only Player 2 should see this number."
        playerName={p2Name}
        onConfirm={(secret) => {
          setP2Secret(secret);
          setActivePlayer('p1');
          setStage('interstitial');
        }}
        onCancel={() => setStage('p1-secret')}
      />
    );
  }

  // Turn handover interstitial
  if (stage === 'interstitial') {
    const nextPlayerName = activePlayer === 'p1' ? p1Name : p2Name;
    return (
      <div className="w-full flex-1 flex flex-col justify-center items-center text-center p-6 bg-paper">
        <div className="w-20 h-20 rounded-full border-3 border-ink flex items-center justify-center font-black text-xl mb-4">
          ✦
        </div>
        <h2 className="text-2xl font-black uppercase text-ink tracking-tight">
          Pass the phone to {nextPlayerName}
        </h2>
        <p className="text-xs font-semibold text-ink-soft mt-2 max-w-[260px]">
          It's {nextPlayerName}'s turn to guess. Keep the screen private.
        </p>
        <button
          type="button"
          onClick={() => {
            setActiveTab(activePlayer);
            setStage('playing');
          }}
          className="mt-6 w-full max-w-xs py-3.5 rounded-full bg-ink text-paper border-2 border-ink font-black text-sm uppercase tracking-wider shadow-hard-4 btn-press cursor-pointer"
        >
          I'm Ready ({nextPlayerName})
        </button>
      </div>
    );
  }

  // Main Duel Playing & Game-Over states (UNLIMITED TRIES: First to 4 greens wins)
  const currentPlayerName = activePlayer === 'p1' ? p1Name : p2Name;
  const targetSecret = activePlayer === 'p1' ? p2Secret : p1Secret;

  const p1Last = p1Guesses.length > 0 ? p1Guesses[0] : null;
  const p2Last = p2Guesses.length > 0 ? p2Guesses[0] : null;

  const currentGuess = guessSlots.every((s) => s !== null && s !== '')
    ? guessSlots.join('')
    : guessSlots.filter(Boolean).join('');

  const handleAddDigit = (d: string) => {
    if (stage === 'game-over') return;
    setErrorMessage(null);
    setGuessSlots((prev) => {
      if (prev.includes(d)) return prev;
      const next = [...prev];
      const emptyIdx = next.findIndex((s) => !s);
      if (emptyIdx !== -1) {
        next[emptyIdx] = d;
      }
      return next;
    });
  };

  const handleDeleteDigit = () => {
    if (stage === 'game-over') return;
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
    if (stage === 'game-over') return;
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
    if (stage === 'game-over') return;
    setErrorMessage(null);
    setGuessSlots((prev) => {
      const next = [...prev];
      next[slotIndex] = null;
      return next;
    });
  };

  const handleGuess = () => {
    if (stage === 'game-over' || currentGuess.length !== 4) return;

    const feedback = evaluateGuess(currentGuess, targetSecret);
    const currentGuesses = activePlayer === 'p1' ? p1Guesses : p2Guesses;
    const guessNumber = currentGuesses.length + 1;

    const record: GuessRecord = {
      guessNumber,
      guess: currentGuess,
      greenCount: feedback.greenCount,
      yellowCount: feedback.yellowCount,
      timestamp: Date.now(),
      guesser: currentPlayerName,
    };

    const isWin = isWinningGuess(feedback);
    const updatedP1 = activePlayer === 'p1' ? [record, ...p1Guesses] : p1Guesses;
    const updatedP2 = activePlayer === 'p2' ? [record, ...p2Guesses] : p2Guesses;

    if (activePlayer === 'p1') {
      setP1Guesses(updatedP1);
    } else {
      setP2Guesses(updatedP2);
    }

    setGuessSlots([null, null, null, null]);
    setErrorMessage(null);

    // Win condition check (First to 4 greens wins)
    if (isWin) {
      const outcome = activePlayer === 'p1' ? 'p1-win' : 'p2-win';
      setGameOutcome(outcome);
      setStage('game-over');

      // Award XP to main user profile (NO permanent history saved)
      const isUserWin = activePlayer === 'p1';
      onUpdateProfile({
        ...profile,
        xp: profile.xp + (isUserWin ? 100 : 20),
        stats: {
          gamesPlayed: profile.stats.gamesPlayed + 1,
          gamesWon: isUserWin ? profile.stats.gamesWon + 1 : profile.stats.gamesWon,
          currentStreak: isUserWin ? profile.stats.currentStreak + 1 : 0,
          bestStreak: Math.max(profile.stats.bestStreak, isUserWin ? profile.stats.currentStreak + 1 : 0),
        },
      });
      return;
    }

    // Pass turn to other player (unlimited guesses)
    setActivePlayer(activePlayer === 'p1' ? 'p2' : 'p1');
    setStage('interstitial');
  };

  const handleRematch = () => {
    setP1Guesses([]);
    setP2Guesses([]);
    setP1RedDigits(new Set());
    setP2RedDigits(new Set());
    setGuessSlots([null, null, null, null]);
    setHighlightedDigit(null);
    setGameOutcome(null);
    setStage('p1-secret');
  };

  const displayedHistory = activeTab === 'p1' ? p1Guesses : p2Guesses;

  return (
    <div className="w-full flex flex-col justify-between min-h-screen sm:min-h-[844px] p-3 sm:p-5 relative bg-paper">
      {/* Top Bar: NO tries limit in Duel */}
      <header className="w-full flex items-center justify-between pb-2 border-b-2 border-ink">
        <button
          type="button"
          onClick={onBackToHome}
          className="py-1 px-2.5 rounded-full border-2 border-ink font-bold text-xs uppercase btn-press hover:bg-paper-soft"
        >
          ← Exit
        </button>
        <span className="font-black text-sm uppercase tracking-wider text-ink">
          PASS-AND-PLAY DUEL
        </span>
        <div className="flex items-center gap-1.5">
          <div className="py-1 px-2.5 rounded-full bg-ink text-paper text-[11px] font-black uppercase tracking-wider">
            {currentPlayerName}
          </div>
          {onToggleTheme && (
            <button
              type="button"
              onClick={onToggleTheme}
              className="w-7 h-7 rounded-full border-2 border-ink bg-paper text-ink flex items-center justify-center btn-press hover:bg-paper-soft cursor-pointer transition-colors"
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

      {/* Progress Summary: No tries counter, first to 4 greens wins */}
      <div className="text-center py-1.5 px-1 border-b border-ink/20">
        <div className="flex justify-between items-center text-xs font-bold text-ink tabular-nums">
          <span>
            {p1Name}: <span className="text-feedback-green">{p1Last ? p1Last.greenCount : 0} green</span>, <span className="text-feedback-yellow">{p1Last ? p1Last.yellowCount : 0} yellow</span>
          </span>
          <span>
            {p2Name}: <span className="text-feedback-green">{p2Last ? p2Last.greenCount : 0} green</span>, <span className="text-feedback-yellow">{p2Last ? p2Last.yellowCount : 0} yellow</span>
          </span>
        </div>
        <p className="text-[11px] font-medium text-ink-soft mt-0.5">
          First to 4 greens wins · Unlimited guesses
        </p>
      </div>

      {/* Current Guess Display */}
      <div className="my-1 flex flex-col items-center">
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
      </div>

      {/* Dual Histories Area: Tabs for Yours / Opponent */}
      <div className="w-full mt-1 pt-1 border-t-2 border-ink flex-1 flex flex-col min-h-0">
        <div className="flex gap-2 mb-1">
          <button
            type="button"
            onClick={() => setActiveTab('p1')}
            className={`flex-1 py-1 rounded-full text-xs font-black uppercase tracking-wider transition-all btn-press ${
              activeTab === 'p1'
                ? 'bg-ink text-paper border-2 border-ink shadow-hard-2'
                : 'bg-paper text-ink border-2 border-ink hover:bg-paper-soft'
            }`}
          >
            {p1Name} ({p1Guesses.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('p2')}
            className={`flex-1 py-1 rounded-full text-xs font-black uppercase tracking-wider transition-all btn-press ${
              activeTab === 'p2'
                ? 'bg-ink text-paper border-2 border-ink shadow-hard-2'
                : 'bg-paper text-ink border-2 border-ink hover:bg-paper-soft'
            }`}
          >
            {p2Name} ({p2Guesses.length})
          </button>
        </div>

        <div className="flex-1 overflow-y-auto max-h-[220px] sm:max-h-[280px] flex flex-col gap-1.5 sm:gap-2 pr-1">
          {displayedHistory.length === 0 ? (
            <div className="my-auto text-center py-4 border-2 border-dashed border-ink/40 rounded-card p-3">
              <p className="text-xs font-semibold text-ink-soft">
                No guesses yet in this history.
              </p>
            </div>
          ) : (
            displayedHistory.map((rec) => (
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
                <FeedbackCountsLabel
                  greenCount={rec.greenCount}
                  yellowCount={rec.yellowCount}
                />
              </div>
            ))
          )}
        </div>
      </div>

      {/* Red Section under history and above keypad (Private to active player) */}
      <div className="w-full flex flex-col">
        <RedDigitsRow
          redDigits={activePlayer === 'p1' ? p1RedDigits : p2RedDigits}
          onToggleRed={(d) => {
            if (activePlayer === 'p1') {
              setP1RedDigits((prev) => {
                const next = new Set(prev);
                if (next.has(d)) next.delete(d);
                else next.add(d);
                return next;
              });
            } else {
              setP2RedDigits((prev) => {
                const next = new Set(prev);
                if (next.has(d)) next.delete(d);
                else next.add(d);
                return next;
              });
            }
          }}
        />

        {/* Digit Pad */}
        <div className="w-full my-0.5">
          <DigitPad
            currentGuess={currentGuess}
            onAddDigit={handleAddDigit}
            onDeleteDigit={handleDeleteDigit}
            onGuess={handleGuess}
            disabled={stage === 'game-over'}
          />
        </div>
      </div>

      {/* Game Over Modal Cards */}
      {stage === 'game-over' && (
        <div className="fixed inset-0 bg-ink/60 flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-sm bg-paper border-3 border-ink rounded-card shadow-hard-4 p-6 flex flex-col items-center text-center relative">
            <div className="absolute top-3 left-3 text-ink">
              <SparkleIcon className="w-4 h-4" />
            </div>
            <div className="absolute top-3 right-3 text-ink">
              <SparkleIcon className="w-4 h-4" />
            </div>

            <h3 className="text-2xl font-black uppercase tracking-tight text-ink mt-1">
              {gameOutcome === 'p1-win' && `${p1Name.toUpperCase()} WINS!`}
              {gameOutcome === 'p2-win' && `${p2Name.toUpperCase()} WINS!`}
            </h3>

            <p className="text-xs font-bold text-ink-soft uppercase tracking-wider mt-1">
              Secret code broken with 4 greens!
            </p>

            <div className="w-full my-4 p-3 border-2 border-ink rounded-input bg-paper-soft flex justify-around text-center">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-ink-soft block">
                  {p1Name}'s Secret
                </span>
                <span className="text-lg font-black text-ink tracking-widest tabular-nums">
                  {p1Secret}
                </span>
              </div>
              <div className="w-[1px] bg-ink/20" />
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-ink-soft block">
                  {p2Name}'s Secret
                </span>
                <span className="text-lg font-black text-ink tracking-widest tabular-nums">
                  {p2Secret}
                </span>
              </div>
            </div>

            <div className="w-full mt-4 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={handleRematch}
                className="w-full py-3 rounded-full bg-ink text-paper border-2 border-ink font-black text-sm uppercase tracking-wider shadow-hard-3 btn-press cursor-pointer"
              >
                Rematch
              </button>
              <button
                type="button"
                onClick={onBackToHome}
                className="w-full py-3 rounded-full bg-paper text-ink border-2 border-ink font-bold text-sm uppercase tracking-wider shadow-hard-2 btn-press cursor-pointer hover:bg-paper-soft"
              >
                Back to Home
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
