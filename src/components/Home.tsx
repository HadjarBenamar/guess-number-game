import React, { useState } from 'react';
import { GameMode, AppScreen, UserProfile, ThemeMode } from '../types';
import { ProfileCard } from './ProfileCard';
import { RobotIcon, TwoUsersIcon, PhoneSwapIcon, GridMenuIcon, SparkleIcon, SunIcon, MoonIcon } from './icons/Icons';
import { getNextTier } from '../utils/levels';

interface HomeProps {
  profile: UserProfile;
  theme?: ThemeMode;
  onToggleTheme?: () => void;
  onUpdateProfile: (updated: UserProfile) => void;
  onStartGame: (mode: GameMode) => void;
  onNavigate: (screen: AppScreen) => void;
}

export function Home({
  profile,
  theme = 'light',
  onToggleTheme,
  onUpdateProfile,
  onStartGame,
  onNavigate,
}: HomeProps): React.JSX.Element {
  const [selectedMode, setSelectedMode] = useState<GameMode>('bot');
  const [nicknameInput, setNicknameInput] = useState<string>(profile.nickname);
  const [showLevelUpModal, setShowLevelUpModal] = useState<boolean>(false);
  const [leveledUpTierTitle, setLeveledUpTierTitle] = useState<string>('');

  const handleNicknameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.slice(0, 12);
    setNicknameInput(val);
  };

  const handlePlay = () => {
    // If nickname changed or not marked custom, save it
    const trimmed = nicknameInput.trim() || 'Player';
    const updated: UserProfile = {
      ...profile,
      nickname: trimmed,
      hasCustomNickname: true,
    };
    onUpdateProfile(updated);
    onStartGame(selectedMode);
  };

  const handleIncreaseLevel = () => {
    const nextTier = getNextTier(profile.level);
    if (!nextTier || profile.xp < nextTier.threshold) return;

    const updated: UserProfile = {
      ...profile,
      level: nextTier.level,
    };
    onUpdateProfile(updated);
    setLeveledUpTierTitle(nextTier.title);
    setShowLevelUpModal(true);
  };

  const initialLetter = (profile.nickname || 'P').charAt(0).toUpperCase();

  return (
    <div className="w-full flex flex-col gap-5 p-4 sm:p-5">
      {/* Header Row */}
      <header className="w-full flex items-center justify-between pb-2 border-b-2 border-ink">
        <button
          type="button"
          onClick={() => onNavigate('profile')}
          className="w-9 h-9 rounded-md border-2 border-ink flex items-center justify-center btn-press hover:bg-paper-soft"
          title="Menu"
          aria-label="Open menu"
        >
          <GridMenuIcon className="w-5 h-5 text-ink" />
        </button>

        <div className="text-center">
          <h1 className="text-xl font-black uppercase tracking-tight text-ink">GUESS THE NUMBER</h1>
          <p className="text-[11px] font-semibold text-ink-soft tracking-wide uppercase">lv. up ↑</p>
        </div>

        <div className="flex items-center gap-1.5">
          {onToggleTheme && (
            <button
              type="button"
              onClick={onToggleTheme}
              className="w-9 h-9 rounded-full border-2 border-ink bg-paper text-ink flex items-center justify-center btn-press hover:bg-paper-soft cursor-pointer transition-colors"
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? (
                <SunIcon className="w-4 h-4 text-ink" />
              ) : (
                <MoonIcon className="w-4 h-4 text-ink" />
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => onNavigate('profile')}
            className="w-9 h-9 rounded-full bg-ink text-paper border-2 border-ink flex items-center justify-center font-black text-sm btn-press"
            title="Profile"
            aria-label="Profile initial"
          >
            {initialLetter}
          </button>
        </div>
      </header>

      {/* Profile Card (Paladin Reference) */}
      <ProfileCard
        profile={profile}
        onIncreaseLevel={handleIncreaseLevel}
        onNavigate={onNavigate}
      />

      {/* First-time Nickname Input (shown if not yet confirmed) */}
      {!profile.hasCustomNickname && (
        <div className="w-full bg-paper border-2 border-ink rounded-input p-3 shadow-hard-2 flex flex-col gap-1.5">
          <label htmlFor="nickname" className="text-xs font-bold text-ink-soft uppercase tracking-wider">
            Your Nickname (max 12 chars)
          </label>
          <input
            id="nickname"
            type="text"
            maxLength={12}
            value={nicknameInput}
            onChange={handleNicknameChange}
            placeholder="Enter nickname"
            className="w-full py-2 px-3 border-2 border-ink rounded-lg font-bold text-ink outline-none focus:border-ink focus:shadow-hard-2 bg-paper text-base"
          />
        </div>
      )}

      {/* Mode Select Cards */}
      <div className="flex flex-col gap-3">
        <h3 className="text-xs font-black uppercase tracking-wider text-ink-soft px-1">
          Select Game Mode
        </h3>

        {/* Vs Bot Mode */}
        <button
          type="button"
          onClick={() => setSelectedMode('bot')}
          className={`w-full p-4 rounded-card text-left transition-all flex items-center gap-4 cursor-pointer btn-press ${
            selectedMode === 'bot'
              ? 'bg-paper border-3 border-ink shadow-hard-4'
              : 'bg-paper border-2 border-ink hover:bg-paper-soft'
          }`}
        >
          <div className="w-12 h-12 rounded-full border-2 border-ink flex items-center justify-center flex-shrink-0 bg-paper">
            <RobotIcon className="w-6 h-6 stroke-ink" />
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <span className="font-extrabold text-base uppercase text-ink">Vs Bot</span>
              {selectedMode === 'bot' && <span className="text-xs font-black uppercase text-ink">● Selected</span>}
            </div>
            <p className="text-xs font-medium text-ink-soft mt-0.5">
              Play against the bot. 10 guesses.
            </p>
          </div>
        </button>

        {/* Friends Online Mode */}
        <button
          type="button"
          onClick={() => setSelectedMode('online')}
          className={`w-full p-4 rounded-card text-left transition-all flex items-center gap-4 cursor-pointer btn-press ${
            selectedMode === 'online'
              ? 'bg-paper border-3 border-ink shadow-hard-4'
              : 'bg-paper border-2 border-ink hover:bg-paper-soft'
          }`}
        >
          <div className="w-12 h-12 rounded-full border-2 border-ink flex items-center justify-center flex-shrink-0 bg-paper">
            <TwoUsersIcon className="w-6 h-6 stroke-ink" />
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <span className="font-extrabold text-base uppercase text-ink">Friends Online</span>
              {selectedMode === 'online' && <span className="text-xs font-black uppercase text-ink">● Selected</span>}
            </div>
            <p className="text-xs font-medium text-ink-soft mt-0.5">
              Duel a friend with a room code.
            </p>
          </div>
        </button>

        {/* Race Mode */}
        <button
          type="button"
          onClick={() => setSelectedMode('race')}
          className={`w-full p-4 rounded-card text-left transition-all flex items-center gap-4 cursor-pointer btn-press ${
            selectedMode === 'race'
              ? 'bg-paper border-3 border-ink shadow-hard-4'
              : 'bg-paper border-2 border-ink hover:bg-paper-soft'
          }`}
        >
          <div className="w-12 h-12 rounded-full border-2 border-ink flex items-center justify-center flex-shrink-0 bg-paper">
            <span className="font-black text-xl text-ink">⚡</span>
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <span className="font-extrabold text-base uppercase text-ink">Race</span>
              {selectedMode === 'race' && <span className="text-xs font-black uppercase text-ink">● Selected</span>}
            </div>
            <p className="text-xs font-medium text-ink-soft mt-0.5">
              Simultaneous guessing. First to 4 greens wins.
            </p>
          </div>
        </button>

        {/* Pass-and-Play Mode */}
        <button
          type="button"
          onClick={() => setSelectedMode('pass-and-play')}
          className={`w-full p-4 rounded-card text-left transition-all flex items-center gap-4 cursor-pointer btn-press ${
            selectedMode === 'pass-and-play'
              ? 'bg-paper border-3 border-ink shadow-hard-4'
              : 'bg-paper border-2 border-ink hover:bg-paper-soft'
          }`}
        >
          <div className="w-12 h-12 rounded-full border-2 border-ink flex items-center justify-center flex-shrink-0 bg-paper">
            <PhoneSwapIcon className="w-6 h-6 stroke-ink" />
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <span className="font-extrabold text-base uppercase text-ink">Pass-and-Play</span>
              {selectedMode === 'pass-and-play' && <span className="text-xs font-black uppercase text-ink">● Selected</span>}
            </div>
            <p className="text-xs font-medium text-ink-soft mt-0.5">
              Two players, one phone.
            </p>
          </div>
        </button>
      </div>

      {/* Big Black PLAY Button */}
      <div className="w-full pt-1">
        <button
          type="button"
          onClick={handlePlay}
          className="w-full py-4 rounded-full bg-ink text-paper border-2 border-ink font-black text-lg uppercase tracking-wider shadow-hard-4 btn-press cursor-pointer flex items-center justify-center gap-2 hover:bg-black"
        >
          <span>PLAY</span>
          <span className="text-base">➔</span>
        </button>
      </div>

      {/* Stats Row */}
      <div className="w-full text-center py-2 text-xs font-semibold text-ink-soft tabular-nums">
        Games: {profile.stats.gamesPlayed} · Won: {profile.stats.gamesWon} · Streak: {profile.stats.currentStreak}
      </div>

      {/* Level Up Pure B&W Modal */}
      {showLevelUpModal && (
        <div className="fixed inset-0 bg-ink/50 flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-sm bg-paper border-3 border-ink rounded-card shadow-hard-4 p-6 flex flex-col items-center text-center relative">
            <div className="absolute top-3 left-3 text-ink">
              <SparkleIcon className="w-4 h-4" />
            </div>
            <div className="absolute top-3 right-3 text-ink">
              <SparkleIcon className="w-4 h-4" />
            </div>
            <h3 className="text-2xl font-black uppercase tracking-tight text-ink mt-2">
              LEVEL UP!
            </h3>
            <p className="text-sm font-bold text-ink mt-2">
              You attained the rank of <span className="uppercase underline">{leveledUpTierTitle}</span>!
            </p>
            <p className="text-xs text-ink-soft mt-1">
              Your XP bar has expanded to the next milestone. Keep dueling to reach Legend!
            </p>
            <button
              type="button"
              onClick={() => setShowLevelUpModal(false)}
              className="mt-6 w-full py-3 rounded-full bg-ink text-paper border-2 border-ink font-extrabold text-sm uppercase tracking-wider shadow-hard-4 btn-press"
            >
              CONTINUE
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
