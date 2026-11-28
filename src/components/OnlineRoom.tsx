import React, { useState, useEffect, useRef } from 'react';
import { UserProfile, GuessRecord, ThemeMode } from '../types';
import {
  generateRoomCode,
  getMyPlayerId,
  createRoomInFirebase,
  joinRoomInFirebase,
  enterLobbyAsCreator,
  submitSecretToFirebase,
  submitGuessToFirebase,
  sendNudgeInFirebase,
  leaveRoomInFirebase,
  requestRematchInFirebase,
  subscribeToRoom,
  RoomData,
} from '../services/firebase';
import { evaluateGuess, isWinningGuess } from '../utils/gameLogic';
import { CurrentGuessDisplay, HistoryDigitsDisplay, FeedbackCountsLabel } from './FeedbackRow';
import { DigitPad } from './DigitPad';
import { RedDigitsRow } from './RedDigitsRow';
import { NudgeOverlay, PixelPawIcon } from './NudgeOverlay';
import { SecretEntry } from './SecretEntry';
import { SparkleIcon, SunIcon, MoonIcon } from './icons/Icons';

interface OnlineRoomProps {
  profile: UserProfile;
  theme?: ThemeMode;
  initialGameType?: 'duel' | 'race';
  onToggleTheme?: () => void;
  onUpdateProfile: (updated: UserProfile) => void;
  onBackToHome: () => void;
  onStartBotRematch: () => void;
}

type OnlineView =
  | 'mode-select'
  | 'create'
  | 'lobby'
  | 'secret-entry'
  | 'waiting-secrets'
  | 'duel'
  | 'opponent-left';

export function OnlineRoom({
  profile,
  theme = 'light',
  initialGameType = 'duel',
  onToggleTheme,
  onUpdateProfile,
  onBackToHome,
  onStartBotRematch,
}: OnlineRoomProps): React.JSX.Element {
  const [tab, setTab] = useState<'create' | 'join'>('create');
  const [view, setView] = useState<OnlineView>('mode-select');

  const [roomCode, setRoomCode] = useState<string>('');
  const [joinInput, setJoinInput] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);
  const [joinError, setJoinError] = useState<string | null>(null);
  const [isCreatingRoom, setIsCreatingRoom] = useState<boolean>(false);
  const [createError, setCreateError] = useState<string | null>(null);

  const [myRole, setMyRole] = useState<'creator' | 'opponent'>('creator');
  const [roomData, setRoomData] = useState<RoomData | null>(null);
  const [guessSlots, setGuessSlots] = useState<(string | null)[]>([null, null, null, null]);
  const [highlightedDigit, setHighlightedDigit] = useState<string | null>(null);
  const [redDigits, setRedDigits] = useState<Set<string>>(() => new Set());
  const [nudgeCooldown, setNudgeCooldown] = useState<number>(0);
  const [showNudgeOverlay, setShowNudgeOverlay] = useState<boolean>(false);
  const lastNudgeIdRef = useRef<string | null>(null);

  const [isRematchLoading, setIsRematchLoading] = useState<boolean>(false);
  const [activeHistoryTab, setActiveHistoryTab] = useState<'yours' | 'opponent'>('yours');
  const [hasAwardedXp, setHasAwardedXp] = useState<boolean>(false);

  const unsubscribeRef = useRef<(() => void) | null>(null);
  const playerId = getMyPlayerId();

  // Is current game race mode?
  const isRace = (roomData?.gameType || initialGameType) === 'race';
  const isMyTurn = roomData?.status === 'playing' && roomData?.currentTurn === myRole;
  const firstFinisher = roomData?.firstFinisher;
  const isFirstFinisher = Boolean(isRace && firstFinisher && firstFinisher.role === myRole);

  // Form current guess string from slots
  const currentGuess = guessSlots.every((s) => s !== null && s !== '')
    ? guessSlots.join('')
    : guessSlots.filter(Boolean).join('');

  // Nudge cooldown timer (15 seconds)
  useEffect(() => {
    if (nudgeCooldown <= 0) return;
    const interval = setInterval(() => {
      setNudgeCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [nudgeCooldown]);

  // Listen for incoming nudges from opponent
  useEffect(() => {
    if (!roomData?.nudge) return;
    if (roomData.nudge.from !== myRole && roomData.nudge.id !== lastNudgeIdRef.current) {
      lastNudgeIdRef.current = roomData.nudge.id;
      setShowNudgeOverlay(true);
      const timer = setTimeout(() => {
        setShowNudgeOverlay(false);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [roomData?.nudge, myRole]);

  // Keypad filling is allowed even during opponent's turn in Duel (only GUESS button is locked).
  // In Race, unlimited simultaneous guessing until a player has finished their allowed guesses.
  const handleAddDigit = (digit: string) => {
    if (roomData?.status !== 'playing' || isFirstFinisher) return;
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
    if (roomData?.status !== 'playing' || isFirstFinisher) return;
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
    if (roomData?.status !== 'playing' || isFirstFinisher) return;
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
    if (roomData?.status !== 'playing' || isFirstFinisher) return;
    setGuessSlots((prev) => {
      const next = [...prev];
      next[slotIndex] = null;
      return next;
    });
  };

  // Cleanup room subscription on unmount
  useEffect(() => {
    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
      }
    };
  }, []);

  // Listen live to Firebase room updates
  const startListening = (code: string) => {
    if (unsubscribeRef.current) {
      unsubscribeRef.current();
    }
    unsubscribeRef.current = subscribeToRoom(code, (data) => {
      setRoomData(data);
    });
  };

  // React to live room state changes
  useEffect(() => {
    if (!roomData) return;

    // Handle opponent left or forfeit
    if (roomData.status === 'abandoned' && roomData.leftPlayerId !== playerId) {
      setView('opponent-left');
      return;
    }

    // Rematch agreed by both players -> reset round state in same room
    if (roomData.status === 'secret_entry' && view !== 'secret-entry' && view !== 'waiting-secrets') {
      setGuessSlots([null, null, null, null]);
      setHighlightedDigit(null);
      setRedDigits(new Set());
      setHasAwardedXp(false);
      setView('secret-entry');
      return;
    }

    // When room status is 'playing', transition to active play view
    if (roomData.status === 'playing') {
      if (hasAwardedXp) {
        // Rematch started in Race mode! Reset round state
        setGuessSlots([null, null, null, null]);
        setHighlightedDigit(null);
        setRedDigits(new Set());
        setHasAwardedXp(false);
      }
      if (view !== 'duel') {
        setView('duel');
        return;
      }
    }

    // Handle game completion awards
    if (roomData.status === 'ended' && !hasAwardedXp) {
      const isWinner = roomData.winner === myRole;
      const isDraw = roomData.winner === 'draw';
      const xpEarned = isWinner ? 100 : isDraw ? 50 : 20;
      setHasAwardedXp(true);

      onUpdateProfile({
        ...profile,
        xp: profile.xp + xpEarned,
        stats: {
          gamesPlayed: profile.stats.gamesPlayed + 1,
          gamesWon: isWinner ? profile.stats.gamesWon + 1 : profile.stats.gamesWon,
          currentStreak: isWinner ? profile.stats.currentStreak + 1 : isDraw ? profile.stats.currentStreak : 0,
          bestStreak: Math.max(
            profile.stats.bestStreak,
            isWinner ? profile.stats.currentStreak + 1 : 0,
          ),
        },
      });
    }
  }, [roomData, view, myRole, hasAwardedXp, playerId, profile, onUpdateProfile]);

  // Creator starts room creation: verifies write before showing code
  const handleStartCreate = async () => {
    if (isCreatingRoom) return;
    setIsCreatingRoom(true);
    setCreateError(null);
    const code = generateRoomCode();
    try {
      const result = await createRoomInFirebase(code, profile.nickname, isRace ? 'race' : 'duel');
      if (!result.success) {
        setCreateError(result.error || 'Failed to create room. Please try again.');
        return;
      }
      const verifiedCode = result.code || code;
      setRoomCode(verifiedCode);
      setMyRole('creator');
      setHasAwardedXp(false);
      setView('create');
      startListening(verifiedCode);
    } catch (err: any) {
      setCreateError(err?.message || 'Error creating room.');
    } finally {
      setIsCreatingRoom(false);
    }
  };

  // Creator enters lobby once real friend has joined
  const handleCreatorEnterLobby = async () => {
    if (!roomCode) return;
    await enterLobbyAsCreator(roomCode);
    setView('lobby');
  };

  // Joiner submits room code (4 characters)
  const handleJoin = async () => {
    const cleaned = joinInput.trim().toUpperCase();
    if (cleaned.length !== 4) {
      setJoinError('Room code must be 4 characters.');
      return;
    }

    setJoinError(null);
    const result = await joinRoomInFirebase(cleaned, profile.nickname);

    if (!result.success) {
      setJoinError(result.error || 'Failed to join room.');
      return;
    }

    setRoomCode(cleaned);
    setMyRole('opponent');
    setHasAwardedXp(false);
    startListening(cleaned);
    setView('lobby');
  };

  const handleRematchInSameRoom = async () => {
    if (!roomCode || isRematchLoading) return;
    setIsRematchLoading(true);
    try {
      await requestRematchInFirebase(roomCode, myRole);
    } finally {
      setIsRematchLoading(false);
    }
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(roomCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
    }
  };

  const handleShareLink = async () => {
    const shareData = {
      title: 'Guess The Number Duel',
      text: `Join my Guess The Number room: ${roomCode}`,
      url: window.location.href,
    };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        handleCopyCode();
      }
    } catch {
      handleCopyCode();
    }
  };

  // Submits secret to Firebase
  const handleConfirmMySecret = async (secret: string) => {
    if (!roomCode) return;
    setView('waiting-secrets');
    await submitSecretToFirebase(roomCode, myRole, secret);
  };

  // Active player submits a guess in duel or race
  const handleMyGuess = async () => {
    if (!roomData || currentGuess.length !== 4) return;
    if (!isRace && !isMyTurn) return;
    if (isFirstFinisher) return;
    if (roomData.status !== 'playing') return;

    let targetSecret: string | undefined;
    if (isRace) {
      targetSecret = roomData.sharedSecret;
    } else {
      const otherRole = myRole === 'creator' ? 'opponent' : 'creator';
      const otherPlayerData = roomData[otherRole];
      targetSecret = otherPlayerData?.secret;
    }

    if (!targetSecret) return;

    const feedback = evaluateGuess(currentGuess, targetSecret);
    const myExistingGuesses = roomData[myRole]?.guesses || [];
    const newGuessNum = myExistingGuesses.length + 1;

    const newRecord: GuessRecord = {
      guessNumber: newGuessNum,
      guess: currentGuess,
      greenCount: feedback.greenCount,
      yellowCount: feedback.yellowCount,
      timestamp: Date.now(),
      guesser: profile.nickname,
    };

    const isWin = isWinningGuess(feedback);
    const updated = [newRecord, ...myExistingGuesses];
    setGuessSlots([null, null, null, null]);
    await submitGuessToFirebase(roomCode, myRole, updated, isWin, isRace);
  };

  // Nudge opponent (15s cooldown)
  const handleSendNudge = async () => {
    if (!roomCode || nudgeCooldown > 0) return;
    setNudgeCooldown(15);
    await sendNudgeInFirebase(roomCode, myRole);
  };

  // Leave room / forfeit
  const handleLeaveMatch = async () => {
    if (roomCode) {
      await leaveRoomInFirebase(roomCode);
    }
    onBackToHome();
  };

  // Role data helpers
  const creatorData = roomData?.creator;
  const opponentData = roomData?.opponent;
  const myPlayerData = myRole === 'creator' ? creatorData : opponentData;
  const oppPlayerData = myRole === 'creator' ? opponentData : creatorData;

  const myGuesses = myPlayerData?.guesses || [];
  const opponentGuesses = oppPlayerData?.guesses || [];
  const myLast = myGuesses.length > 0 ? myGuesses[0] : null;
  const oppLast = opponentGuesses.length > 0 ? opponentGuesses[0] : null;

  // Race opponent progress: 0 to 4 greens (25% per green). Black fill only, never green, no numbers.
  const oppGreensList = opponentGuesses.map((g) => g.greenCount || 0);
  const oppMaxGreens = oppGreensList.length > 0 ? Math.max(...oppGreensList) : 0;
  const oppProgressPercent = Math.min(100, (oppMaxGreens / 4) * 100);

  // Race mode fewest-guesses rule helpers
  const isTrailingFinisher = Boolean(isRace && firstFinisher && firstFinisher.role !== myRole);
  const guessesLeftToFinish = isTrailingFinisher ? Math.max(0, firstFinisher!.guessCount - myGuesses.length) : 0;

  // Check if both players are present in lobby
  const bothInLobby = Boolean(creatorData?.inLobby && opponentData?.inLobby);

  // View: Secret Setup (Duel only - Race never uses Secret Setup)
  if (!isRace && view === 'secret-entry') {
    return (
      <SecretEntry
        title="Set your secret number"
        subtitle="Only you see this. Your opponent never sees it."
        onConfirm={handleConfirmMySecret}
        onCancel={() => setView('lobby')}
      />
    );
  }

  // View: Waiting for opponent's secret (Duel only)
  if (!isRace && view === 'waiting-secrets') {
    return (
      <div className="w-full flex-1 flex flex-col justify-center items-center text-center p-6 bg-paper">
        <div className="w-20 h-20 rounded-full border-3 border-ink flex items-center justify-center font-black text-2xl mb-4">
          🔒
        </div>
        <h2 className="text-xl font-black uppercase text-ink">
          Secret Locked!
        </h2>
        <div className="flex items-center gap-2 mt-4 text-xs font-bold text-ink">
          <span className="w-2.5 h-2.5 rounded-full bg-ink animate-pulse" />
          <span>Waiting for opponent to set their secret…</span>
        </div>
        <p className="text-xs text-ink-soft mt-3 max-w-[280px]">
          Both players start at the exact same moment. Neither player can guess early.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col justify-between min-h-screen sm:min-h-[844px] p-4 sm:p-5 relative bg-paper">
      {/* Top Bar */}
      <header className="w-full flex items-center justify-between pb-2 border-b-2 border-ink">
        <button
          type="button"
          onClick={handleLeaveMatch}
          className="py-1 px-2.5 rounded-full border-2 border-ink font-bold text-xs uppercase btn-press hover:bg-paper-soft"
        >
          ← Exit
        </button>
        <span className="font-black text-sm uppercase tracking-wider text-ink">
          {isRace ? 'RACE' : 'FRIENDS ONLINE'}
        </span>
        <div className="flex items-center gap-1.5">
          {view === 'duel' && (
            <button
              type="button"
              onClick={handleLeaveMatch}
              className="text-[10px] font-bold text-ink-soft underline uppercase cursor-pointer mr-1"
              title="Forfeit room"
            >
              Forfeit
            </button>
          )}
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

      {/* Mode Select / Create & Join Tabs */}
      {view === 'mode-select' && (
        <div className="flex-1 flex flex-col justify-between my-2">
          {/* Top Tabs */}
          <div className="flex gap-2 p-1 bg-paper border-2 border-ink rounded-full">
            <button
              type="button"
              onClick={() => {
                setTab('create');
                setJoinError(null);
                setCreateError(null);
              }}
              className={`flex-1 py-2 rounded-full font-black text-xs uppercase tracking-wider transition-all ${
                tab === 'create'
                  ? 'bg-ink text-paper shadow-hard-2'
                  : 'text-ink hover:bg-paper-soft'
              }`}
            >
              Create Room
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('join');
                setJoinError(null);
                setCreateError(null);
              }}
              className={`flex-1 py-2 rounded-full font-black text-xs uppercase tracking-wider transition-all ${
                tab === 'join'
                  ? 'bg-ink text-paper shadow-hard-2'
                  : 'text-ink hover:bg-paper-soft'
              }`}
            >
              Join Room
            </button>
          </div>

          {tab === 'create' ? (
            <div className="my-auto flex flex-col items-center text-center gap-4">
              <div className="w-20 h-20 rounded-full border-3 border-ink flex items-center justify-center font-black text-2xl">
                ✦
              </div>
              <h2 className="text-xl font-black uppercase text-ink">
                {isRace ? 'Host a Race' : 'Host a Duel'}
              </h2>
              <p className="text-xs font-semibold text-ink-soft max-w-[280px]">
                Create a 4-character room code. A real friend must join before the lobby opens.
              </p>
              {createError && (
                <p className="text-xs font-bold text-ink uppercase tracking-wide bg-paper-soft py-1 px-3 border border-ink rounded-md max-w-xs text-center">
                  {createError}
                </p>
              )}
              <button
                type="button"
                onClick={handleStartCreate}
                disabled={isCreatingRoom}
                className={`w-full max-w-xs py-4 rounded-full border-2 border-ink font-black text-base uppercase tracking-wider shadow-hard-4 btn-press mt-2 transition-all ${
                  isCreatingRoom
                    ? 'bg-paper text-ink-soft border-ink-soft cursor-not-allowed opacity-80'
                    : 'bg-ink text-paper cursor-pointer'
                }`}
              >
                {isCreatingRoom ? 'CREATING ROOM...' : 'CREATE ROOM'}
              </button>
            </div>
          ) : (
            <div className="my-auto flex flex-col items-center text-center gap-4">
              <div className="w-20 h-20 rounded-full border-3 border-ink flex items-center justify-center font-black text-2xl">
                #
              </div>
              <h2 className="text-xl font-black uppercase text-ink">
                Join with Room Code
              </h2>
              <div className="w-full max-w-xs flex flex-col gap-2">
                <input
                  type="text"
                  maxLength={4}
                  value={joinInput}
                  onChange={(e) => {
                    setJoinInput(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''));
                    setJoinError(null);
                  }}
                  placeholder="CODE e.g. K7Q2"
                  className="w-full py-3 px-4 border-2 border-ink rounded-input text-center text-xl font-black tracking-widest text-ink outline-none focus:shadow-hard-2 bg-paper uppercase"
                />
                {joinError && (
                  <p className="text-xs font-bold text-ink uppercase tracking-wide bg-paper-soft py-1 px-2 border border-ink rounded-md">
                    {joinError}
                  </p>
                )}
                <p className="text-xs font-medium text-ink-soft">
                  Enter the 4-character code your friend sent you.
                </p>
              </div>
              <button
                type="button"
                onClick={handleJoin}
                className="w-full max-w-xs py-4 rounded-full bg-ink text-paper border-2 border-ink font-black text-base uppercase tracking-wider shadow-hard-4 btn-press cursor-pointer"
              >
                JOIN ROOM
              </button>
            </div>
          )}

          <div className="text-center text-[11px] font-semibold text-ink-soft py-2">
            Realtime Firebase Sync · 4-Character Room Codes
          </div>
        </div>
      )}

      {/* Creator Waiting Screen: Listens live to Firebase */}
      {view === 'create' && (
        <div className="flex-1 flex flex-col justify-between my-2">
          <div className="my-auto flex flex-col items-center text-center gap-4">
            <h2 className="text-lg font-black uppercase text-ink">
              Your Room Code
            </h2>
            <div className="w-full max-w-xs p-6 bg-paper border-3 border-ink rounded-card shadow-hard-4 flex flex-col items-center">
              <span className="text-4xl font-black tracking-[0.2em] text-ink tabular-nums">
                {roomCode}
              </span>
            </div>

            <div className="w-full max-w-xs flex gap-2">
              <button
                type="button"
                onClick={handleCopyCode}
                className="flex-1 py-3 rounded-full bg-paper text-ink border-2 border-ink font-bold text-xs uppercase shadow-hard-2 btn-press cursor-pointer hover:bg-paper-soft"
              >
                {copied ? 'Copied!' : 'Copy Code'}
              </button>
              <button
                type="button"
                onClick={handleShareLink}
                className="flex-1 py-3 rounded-full bg-paper text-ink border-2 border-ink font-bold text-xs uppercase shadow-hard-2 btn-press cursor-pointer hover:bg-paper-soft"
              >
                Share Link
              </button>
            </div>

            {/* Live Status: Only enabled when real opponent joins */}
            {!opponentData ? (
              <div className="flex items-center gap-2 mt-4 text-xs font-bold text-ink">
                <span className="w-2.5 h-2.5 rounded-full bg-ink animate-pulse" />
                <span>Waiting for your friend…</span>
              </div>
            ) : (
              <div className="w-full max-w-xs flex flex-col items-center gap-3 mt-4">
                <div className="text-sm font-black text-ink uppercase">
                  Friend joined! ({opponentData.nickname})
                </div>
                <button
                  type="button"
                  onClick={handleCreatorEnterLobby}
                  className="w-full py-3.5 rounded-full bg-ink text-paper border-2 border-ink font-black text-sm uppercase tracking-wider shadow-hard-4 btn-press cursor-pointer"
                >
                  ENTER LOBBY
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              if (unsubscribeRef.current) unsubscribeRef.current();
              setView('mode-select');
            }}
            className="w-full py-3 rounded-full bg-paper text-ink border-2 border-ink font-bold text-xs uppercase shadow-hard-2 btn-press"
          >
            Cancel
          </button>
        </div>
      )}

      {/* Waiting Lobby Screen */}
      {view === 'lobby' && (
        <div className="flex-1 flex flex-col justify-between my-2">
          <div className="my-auto flex flex-col items-center text-center gap-4">
            <h2 className="text-xl font-black uppercase text-ink tracking-tight">
              Waiting Lobby
            </h2>
            <p className="text-xs font-semibold text-ink-soft">
              Room Code: <span className="font-black text-ink">{roomCode}</span>
            </p>

            <div className="w-full max-w-xs flex flex-col gap-3 my-2">
              {/* Creator Card */}
              <div className="p-3 bg-paper border-2 border-ink rounded-input flex items-center justify-between shadow-hard-2">
                <span className="font-bold text-sm text-ink">
                  {creatorData?.nickname || 'Host'} {myRole === 'creator' ? '(You)' : '(Host)'}
                </span>
                <span className="text-xs font-black text-ink">
                  {creatorData?.inLobby ? '✓ Ready' : 'Entering...'}
                </span>
              </div>

              {/* Opponent Card */}
              <div className="p-3 bg-paper border-2 border-ink rounded-input flex items-center justify-between shadow-hard-2">
                <span className="font-bold text-sm text-ink">
                  {opponentData?.nickname || 'Friend'} {myRole === 'opponent' ? '(You)' : ''}
                </span>
                <span className="text-xs font-black text-ink">
                  {opponentData?.inLobby ? '✓ Ready' : 'Waiting...'}
                </span>
              </div>
            </div>

            {/* Set Secret Button: Only active in Duel when BOTH players have entered lobby */}
            {!isRace && bothInLobby && (
              <button
                type="button"
                onClick={() => setView('secret-entry')}
                className="w-full max-w-xs py-4 rounded-full bg-ink text-paper border-2 border-ink font-black text-base uppercase tracking-wider shadow-hard-4 btn-press cursor-pointer mt-2"
              >
                SET YOUR SECRET
              </button>
            )}
            {!isRace && !bothInLobby && (
              <button
                type="button"
                disabled
                className="w-full max-w-xs py-4 rounded-full bg-paper text-ink-soft border-2 border-ink-soft font-bold text-xs uppercase tracking-wider cursor-not-allowed opacity-80 mt-2"
              >
                {myRole === 'opponent'
                  ? 'Waiting for host to enter lobby...'
                  : 'Waiting for opponent to enter lobby...'}
              </button>
            )}
            {isRace && (
              <div className="flex items-center gap-2 mt-2 text-xs font-bold text-ink">
                <span className="w-2.5 h-2.5 rounded-full bg-ink animate-pulse" />
                <span>Starting race...</span>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleLeaveMatch}
            className="w-full py-3 rounded-full bg-paper text-ink border-2 border-ink font-bold text-xs uppercase shadow-hard-2 btn-press"
          >
            Leave Lobby
          </button>
        </div>
      )}

      {/* Duel or Race Playing Screen */}
      {view === 'duel' && (
        <div className="flex-1 flex flex-col justify-between">
          {/* Top Status Area: Progress bar for Race, Turn & Score for Duel */}
          {isRace ? (
            <div className="w-full flex items-center justify-between py-1 px-1 border-b border-ink/20">
              <div className="flex-1 mr-3">
                <div className="flex items-center justify-between text-[11px] font-black uppercase text-ink mb-1">
                  <span>Opponent Progress</span>
                </div>
                {/* User fix 1: Opponent progress bar is black fill only, never green, no numbers on it. */}
                <div className="w-full h-3 rounded-full border-2 border-ink bg-paper overflow-hidden p-[1px]">
                  <div
                    className="h-full bg-ink rounded-full transition-all duration-300"
                    style={{ width: `${oppProgressPercent}%` }}
                  />
                </div>
              </div>

              {/* Nudge Button: User fix 2: text + paw image only, NO emoji */}
              <button
                type="button"
                onClick={handleSendNudge}
                disabled={nudgeCooldown > 0}
                className={`py-1 px-2.5 rounded-full border-2 border-ink font-bold text-[11px] uppercase flex items-center gap-1.5 transition-all btn-press flex-shrink-0 ${
                  nudgeCooldown > 0
                    ? 'bg-paper text-ink-soft border-ink-soft cursor-not-allowed opacity-70'
                    : 'bg-paper text-ink hover:bg-paper-soft cursor-pointer shadow-hard-2'
                }`}
                title="Nudge opponent"
              >
                <PixelPawIcon className="w-3.5 h-3.5" />
                <span>{nudgeCooldown > 0 ? `Nudge (${nudgeCooldown}s)` : 'Nudge'}</span>
              </button>
            </div>
          ) : (
            <div className="w-full flex items-center justify-between py-1.5 border-b border-ink/20">
              <div className="flex items-center gap-2">
                <div
                  className={`py-1 px-2.5 rounded-full text-xs font-black uppercase tracking-wider border-2 border-ink ${
                    isMyTurn
                      ? 'bg-ink text-paper shadow-hard-2'
                      : 'bg-paper text-ink-soft border-ink-soft'
                  }`}
                >
                  {isMyTurn ? 'YOUR TURN' : "OPPONENT'S TURN"}
                </div>
                {!isMyTurn && (
                  <button
                    type="button"
                    onClick={handleSendNudge}
                    disabled={nudgeCooldown > 0}
                    className={`py-1 px-2.5 rounded-full border-2 border-ink font-bold text-[11px] uppercase flex items-center gap-1.5 transition-all btn-press ${
                      nudgeCooldown > 0
                        ? 'bg-paper text-ink-soft border-ink-soft cursor-not-allowed opacity-70'
                        : 'bg-paper text-ink hover:bg-paper-soft cursor-pointer shadow-hard-2'
                    }`}
                    title="Nudge opponent"
                  >
                    <PixelPawIcon className="w-3.5 h-3.5" />
                    <span>{nudgeCooldown > 0 ? `Nudge (${nudgeCooldown}s)` : 'Nudge'}</span>
                  </button>
                )}
              </div>

              {/* Top Score Bar: Exactly matches latest history counts */}
              <div className="text-right text-xs font-bold text-ink tabular-nums">
                <span>
                  You: <span className="text-feedback-green">{myLast ? myLast.greenCount : 0} green</span>, <span className="text-feedback-yellow">{myLast ? myLast.yellowCount : 0} yellow</span>
                </span>
                <span className="mx-1.5 text-ink-soft">·</span>
                <span>
                  Opponent: <span className="text-feedback-green">{oppLast ? oppLast.greenCount : 0} green</span>, <span className="text-feedback-yellow">{oppLast ? oppLast.yellowCount : 0} yellow</span>
                </span>
              </div>
            </div>
          )}

          <div className="text-center py-0.5 text-[11px] font-semibold text-ink-soft">
            First to 4 greens wins · Unlimited guesses
          </div>

          {/* Current Guess Display (Supports drag & drop onto individual slots) */}
          <div className="my-0.5 flex flex-col items-center">
            <CurrentGuessDisplay
              slots={guessSlots}
              onSlotDrop={handleSlotDrop}
              onSlotClick={handleSlotClick}
            />
            {!isRace && !isMyTurn && (
              <p className="text-xs font-bold text-ink-soft mt-1 uppercase tracking-wide">
                Waiting for opponent to guess…
              </p>
            )}
            {/* Race mode status for finished player */}
            {isFirstFinisher && (
              <div className="mt-1 px-3 py-1 bg-paper border-2 border-ink rounded-md shadow-hard-2 text-center max-w-xs animate-pulse">
                <p className="text-xs font-black text-ink uppercase tracking-tight">
                  You got it in {firstFinisher!.guessCount} guesses!
                </p>
                <p className="text-[10px] font-semibold text-ink-soft">
                  Waiting for opponent to finish their {firstFinisher!.guessCount}th guess…
                </p>
              </div>
            )}
            {/* Race mode status for trailing player */}
            {isTrailingFinisher && (
              <div className="mt-1 px-3 py-1 bg-paper border-2 border-ink rounded-md shadow-hard-2 text-center max-w-xs">
                <p className="text-xs font-black text-ink uppercase tracking-tight">
                  Opponent got it in {firstFinisher!.guessCount}
                </p>
                <p className="text-[11px] font-bold text-ink">
                  You have <span className="underline">{guessesLeftToFinish}</span> {guessesLeftToFinish === 1 ? 'guess' : 'guesses'} left to beat / tie them.
                </p>
              </div>
            )}
          </div>

          {/* Guesses History list */}
          <div className="w-full mt-1 pt-1 border-t-2 border-ink flex-1 flex flex-col min-h-0">
            {isRace ? (
              // In Race mode: opponent guesses are HIDDEN, show only player's own history
              <div className="flex items-center justify-between mb-1 px-0.5">
                <span className="text-xs font-black uppercase tracking-wider text-ink">
                  Your Guesses ({myGuesses.length})
                </span>
                <span className="text-[11px] font-semibold text-ink-soft">
                  Newest at top
                </span>
              </div>
            ) : (
              // In Duel mode: tab between Yours and Opponent
              <div className="flex gap-2 mb-1">
                <button
                  type="button"
                  onClick={() => setActiveHistoryTab('yours')}
                  className={`flex-1 py-1 rounded-full text-xs font-black uppercase tracking-wider transition-all btn-press ${
                    activeHistoryTab === 'yours'
                      ? 'bg-ink text-paper border-2 border-ink shadow-hard-2'
                      : 'bg-paper text-ink border-2 border-ink hover:bg-paper-soft'
                  }`}
                >
                  Yours ({myGuesses.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveHistoryTab('opponent')}
                  className={`flex-1 py-1 rounded-full text-xs font-black uppercase tracking-wider transition-all btn-press ${
                    activeHistoryTab === 'opponent'
                      ? 'bg-ink text-paper border-2 border-ink shadow-hard-2'
                      : 'bg-paper text-ink border-2 border-ink hover:bg-paper-soft'
                  }`}
                >
                  Opponent ({opponentGuesses.length})
                </button>
              </div>
            )}

            <div className="flex-1 overflow-y-auto max-h-[220px] sm:max-h-[280px] flex flex-col gap-1.5 sm:gap-2 pr-1">
              {(isRace ? myGuesses : (activeHistoryTab === 'yours' ? myGuesses : opponentGuesses)).length === 0 ? (
                <div className="my-auto text-center py-4 border-2 border-dashed border-ink/40 rounded-card p-3">
                  <p className="text-xs font-semibold text-ink-soft">
                    No guesses yet — your first guess goes here.
                  </p>
                </div>
              ) : (
                (isRace ? myGuesses : (activeHistoryTab === 'yours' ? myGuesses : opponentGuesses)).map((rec) => (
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

          {/* Red section: under history and above keypad */}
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
                onGuess={handleMyGuess}
                disabled={roomData?.status !== 'playing' || isFirstFinisher}
                isSubmitLocked={(!isRace && !isMyTurn) || isFirstFinisher}
                lockedSubmitLabel={isFirstFinisher ? 'CODE BROKEN!' : 'WAITING...'}
              />
            </div>
          </div>
        </div>
      )}

      {/* Opponent Left / Forfeit Banner Card */}
      {view === 'opponent-left' && (
        <div className="fixed inset-0 bg-ink/60 flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-sm bg-paper border-3 border-ink rounded-card shadow-hard-4 p-6 flex flex-col items-center text-center">
            <h3 className="text-2xl font-black uppercase tracking-tight text-ink">
              Opponent left — you win!
            </h3>
            <p className="text-xs font-semibold text-ink-soft mt-2">
              The opponent has disconnected or left the room.
            </p>
            <div className="w-full mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={onStartBotRematch}
                className="w-full py-3 rounded-full bg-ink text-paper border-2 border-ink font-black text-sm uppercase tracking-wider shadow-hard-3 btn-press cursor-pointer"
              >
                Rematch vs Bot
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

      {/* Game Ended (Win / Loss) */}
      {roomData?.status === 'ended' && (
        <div className="fixed inset-0 bg-ink/60 flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-sm bg-paper border-3 border-ink rounded-card shadow-hard-4 p-6 flex flex-col items-center text-center relative">
            <div className="absolute top-3 left-3 text-ink">
              <SparkleIcon className="w-4 h-4" />
            </div>
            <div className="absolute top-3 right-3 text-ink">
              <SparkleIcon className="w-4 h-4" />
            </div>

            <h3 className="text-2xl font-black uppercase tracking-tight text-ink mt-1">
              {roomData.winner === 'draw'
                ? "IT'S A DRAW!"
                : roomData.winner === myRole
                ? 'YOU WIN!'
                : 'OPPONENT WINS'}
            </h3>

            <p className="text-xs font-bold text-ink-soft uppercase tracking-wider mt-1">
              {isRace
                ? roomData.winner === 'draw'
                  ? `Both players broke the code in ${myGuesses.length} guesses! (+50 XP)`
                  : roomData.winner === myRole
                  ? `You broke the code in fewer guesses (${myGuesses.length} vs ${opponentGuesses.length}) (+100 XP)`
                  : `Opponent broke the code in fewer guesses (${opponentGuesses.length} vs ${myGuesses.length}) (+20 XP)`
                : roomData.winner === myRole
                ? '+100 XP Earned'
                : '+20 XP Earned'}
            </p>

            {isRace ? (
              <div className="w-full my-4 p-3 border-2 border-ink rounded-input bg-paper-soft flex flex-col items-center text-center">
                <span className="text-[10px] font-bold uppercase tracking-wider text-ink-soft block">
                  Secret Number Was
                </span>
                <span className="text-xl font-black text-ink tracking-widest tabular-nums mt-0.5">
                  {roomData.sharedSecret}
                </span>
              </div>
            ) : (
              <div className="w-full my-4 p-3 border-2 border-ink rounded-input bg-paper-soft flex justify-around text-center">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-ink-soft block">
                    Your Secret
                  </span>
                  <span className="text-lg font-black text-ink tracking-widest tabular-nums">
                    {myPlayerData?.secret}
                  </span>
                </div>
                <div className="w-[1px] bg-ink/20" />
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-ink-soft block">
                    Opponent's Secret
                  </span>
                  <span className="text-lg font-black text-ink tracking-widest tabular-nums">
                    {oppPlayerData?.secret}
                  </span>
                </div>
              </div>
            )}

            <div className="w-full mt-4 flex flex-col gap-2.5">
              {/* Rematch in SAME room with SAME opponent */}
              {(() => {
                const myRematch = Boolean(roomData.rematch?.[myRole]);
                const otherRole = myRole === 'creator' ? 'opponent' : 'creator';
                const otherRematch = Boolean(roomData.rematch?.[otherRole]);

                if (myRematch && !otherRematch) {
                  return (
                    <button
                      type="button"
                      disabled
                      className="w-full py-3 rounded-full bg-paper text-ink-soft border-2 border-ink-soft font-bold text-xs uppercase tracking-wider cursor-not-allowed opacity-90 flex items-center justify-center gap-2"
                    >
                      <span className="w-2 h-2 rounded-full bg-ink animate-ping" />
                      <span>Waiting for Opponent to Rematch...</span>
                    </button>
                  );
                }

                if (otherRematch && !myRematch) {
                  return (
                    <button
                      type="button"
                      disabled={isRematchLoading}
                      onClick={handleRematchInSameRoom}
                      className="w-full py-3 rounded-full bg-ink text-paper border-2 border-ink font-black text-sm uppercase tracking-wider shadow-hard-4 btn-press cursor-pointer animate-pulse"
                    >
                      ACCEPT REMATCH!
                    </button>
                  );
                }

                return (
                  <button
                    type="button"
                    disabled={isRematchLoading}
                    onClick={handleRematchInSameRoom}
                    className="w-full py-3 rounded-full bg-ink text-paper border-2 border-ink font-black text-sm uppercase tracking-wider shadow-hard-3 btn-press cursor-pointer"
                  >
                    REMATCH
                  </button>
                );
              })()}

              <button
                type="button"
                onClick={handleLeaveMatch}
                className="w-full py-3 rounded-full bg-paper text-ink border-2 border-ink font-bold text-sm uppercase tracking-wider shadow-hard-2 btn-press cursor-pointer hover:bg-paper-soft"
              >
                Exit to Home
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2-Second Animated Flying Paws on Nudge */}
      <NudgeOverlay show={showNudgeOverlay} />
    </div>
  );
}
