import React, { useState } from 'react';
import { UserProfile, AppScreen, ThemeMode } from '../types';
import { LEVEL_TIERS, getNextTier } from '../utils/levels';
import { ProfileCard } from './ProfileCard';
import { SparkleIcon, SunIcon, MoonIcon } from './icons/Icons';

interface ProfileScreenProps {
  profile: UserProfile;
  theme?: ThemeMode;
  onToggleTheme?: () => void;
  onUpdateProfile: (updated: UserProfile) => void;
  onBackToHome: () => void;
  onNavigate: (screen: AppScreen) => void;
}

export function ProfileScreen({
  profile,
  theme = 'light',
  onToggleTheme,
  onUpdateProfile,
  onBackToHome,
  onNavigate,
}: ProfileScreenProps): React.JSX.Element {
  const [isEditingNickname, setIsEditingNickname] = useState<boolean>(false);
  const [nicknameInput, setNicknameInput] = useState<string>(profile.nickname);
  const [nicknameError, setNicknameError] = useState<string | null>(null);

  const [showResetConfirm, setShowResetConfirm] = useState<boolean>(false);
  const [showLevelUpModal, setShowLevelUpModal] = useState<boolean>(false);
  const [newTierTitle, setNewTierTitle] = useState<string>('');

  const handleSaveNickname = () => {
    const trimmed = nicknameInput.trim();
    if (!trimmed) {
      setNicknameError('Nickname cannot be empty.');
      setNicknameInput(profile.nickname);
      return;
    }
    onUpdateProfile({
      ...profile,
      nickname: trimmed.slice(0, 12),
      hasCustomNickname: true,
    });
    setIsEditingNickname(false);
    setNicknameError(null);
  };

  const handleIncreaseLevel = () => {
    const nextTier = getNextTier(profile.level);
    if (!nextTier || profile.xp < nextTier.threshold) return;

    onUpdateProfile({
      ...profile,
      level: nextTier.level,
    });
    setNewTierTitle(nextTier.title);
    setShowLevelUpModal(true);
  };

  const handleResetProgress = () => {
    onUpdateProfile({
      ...profile,
      xp: 0,
      level: 1,
      stats: {
        gamesPlayed: 0,
        gamesWon: 0,
        currentStreak: 0,
        bestStreak: 0,
      },
    });
    setShowResetConfirm(false);
  };

  return (
    <div className="w-full flex flex-col justify-between min-h-screen sm:min-h-[844px] p-4 sm:p-5 relative bg-paper">
      {/* Top Bar */}
      <header className="w-full flex items-center justify-between pb-3 border-b-2 border-ink">
        <button
          type="button"
          onClick={onBackToHome}
          className="py-1 px-3 rounded-full border-2 border-ink font-bold text-xs uppercase btn-press hover:bg-paper-soft"
        >
          ← Home
        </button>
        <h1 className="font-black text-sm uppercase tracking-wider text-ink">
          PROFILE &amp; LEVELS
        </h1>
        {onToggleTheme ? (
          <button
            type="button"
            onClick={onToggleTheme}
            className="w-8 h-8 rounded-full border-2 border-ink bg-paper text-ink flex items-center justify-center btn-press hover:bg-paper-soft cursor-pointer transition-colors"
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? (
              <SunIcon className="w-4 h-4 text-ink" />
            ) : (
              <MoonIcon className="w-4 h-4 text-ink" />
            )}
          </button>
        ) : (
          <div className="w-8" />
        )}
      </header>

      <div className="flex-1 overflow-y-auto max-h-[660px] flex flex-col gap-4 py-2 pr-0.5">
        {/* Full Paladin Profile Card */}
        <ProfileCard
          profile={profile}
          onIncreaseLevel={handleIncreaseLevel}
          onNavigate={onNavigate}
        />

        {/* Appearance / Theme Toggle Card */}
        {onToggleTheme && (
          <div className="w-full bg-paper border-2 border-ink rounded-card p-3.5 shadow-hard-2 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full border-2 border-ink bg-paper-soft flex items-center justify-center text-ink">
                {theme === 'dark' ? <MoonIcon className="w-4 h-4" /> : <SunIcon className="w-4 h-4" />}
              </div>
              <div>
                <h4 className="text-xs font-black uppercase text-ink tracking-wide">Appearance</h4>
                <p className="text-[11px] font-semibold text-ink-soft">
                  {theme === 'dark' ? 'Dark Mode (Active)' : 'Light Mode (Active)'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onToggleTheme}
              className="py-1.5 px-3.5 rounded-full border-2 border-ink bg-ink text-paper font-black text-xs uppercase tracking-wider shadow-hard-2 btn-press cursor-pointer"
            >
              {theme === 'dark' ? 'Light' : 'Dark'}
            </button>
          </div>
        )}

        {/* Nickname Row */}
        <div className="w-full bg-paper border-2 border-ink rounded-card p-3 shadow-hard-2 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black uppercase text-ink-soft tracking-wider">
              Player Nickname
            </span>
            {!isEditingNickname && (
              <button
                type="button"
                onClick={() => {
                  setNicknameInput(profile.nickname);
                  setIsEditingNickname(true);
                  setNicknameError(null);
                }}
                className="text-xs font-bold uppercase underline text-ink hover:text-black cursor-pointer"
              >
                Edit
              </button>
            )}
          </div>

          {isEditingNickname ? (
            <div className="flex flex-col gap-2 mt-1">
              <input
                type="text"
                maxLength={12}
                value={nicknameInput}
                onChange={(e) => {
                  setNicknameInput(e.target.value.slice(0, 12));
                  setNicknameError(null);
                }}
                className="w-full py-2 px-3 border-2 border-ink rounded-lg font-bold text-ink outline-none focus:shadow-hard-2 bg-paper text-sm"
                placeholder="Enter nickname"
              />
              {nicknameError && (
                <p className="text-[11px] font-bold text-ink uppercase bg-paper-soft py-0.5 px-2 border border-ink rounded">
                  {nicknameError}
                </p>
              )}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleSaveNickname}
                  className="flex-1 py-1.5 rounded-full bg-ink text-paper border-2 border-ink font-black text-xs uppercase shadow-hard-2 btn-press"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsEditingNickname(false);
                    setNicknameInput(profile.nickname);
                    setNicknameError(null);
                  }}
                  className="flex-1 py-1.5 rounded-full bg-paper text-ink border-2 border-ink font-bold text-xs uppercase btn-press hover:bg-paper-soft"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <span className="font-black text-base text-ink tracking-wide">
              {profile.nickname}
            </span>
          )}
        </div>

        {/* Stats 2x2 Grid */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="p-3 bg-paper border-2 border-ink rounded-card shadow-hard-2 text-center">
            <span className="text-2xl font-black text-ink tabular-nums block">
              {profile.stats.gamesPlayed}
            </span>
            <span className="text-[11px] font-bold text-ink-soft uppercase tracking-wider">
              Games Played
            </span>
          </div>

          <div className="p-3 bg-paper border-2 border-ink rounded-card shadow-hard-2 text-center">
            <span className="text-2xl font-black text-ink tabular-nums block">
              {profile.stats.gamesWon}
            </span>
            <span className="text-[11px] font-bold text-ink-soft uppercase tracking-wider">
              Games Won
            </span>
          </div>

          <div className="p-3 bg-paper border-2 border-ink rounded-card shadow-hard-2 text-center">
            <span className="text-2xl font-black text-ink tabular-nums block">
              {profile.stats.currentStreak}
            </span>
            <span className="text-[11px] font-bold text-ink-soft uppercase tracking-wider">
              Win Streak
            </span>
          </div>

          <div className="p-3 bg-paper border-2 border-ink rounded-card shadow-hard-2 text-center">
            <span className="text-2xl font-black text-ink tabular-nums block">
              {profile.stats.bestStreak}
            </span>
            <span className="text-[11px] font-bold text-ink-soft uppercase tracking-wider">
              Best Streak
            </span>
          </div>
        </div>

        {/* Level List / Progression Roadmap */}
        <div className="w-full bg-paper border-2 border-ink rounded-card p-3.5 shadow-hard-2 flex flex-col gap-2.5">
          <h3 className="text-xs font-black uppercase tracking-wider text-ink">
            Rank Progression
          </h3>

          <div className="flex flex-col gap-2">
            {LEVEL_TIERS.map((tier) => {
              const isCurrent = tier.level === profile.level;
              const isReached = tier.threshold <= profile.xp;
              const isLocked = !isReached && tier.level > profile.level;

              return (
                <div
                  key={tier.level}
                  className={`p-2.5 rounded-input flex items-center justify-between transition-all ${
                    isCurrent
                      ? 'bg-paper border-3 border-ink shadow-hard-2'
                      : 'bg-paper border border-ink/30'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black text-ink tabular-nums">
                      Lv.{tier.level}
                    </span>
                    <span
                      className={`text-sm font-black uppercase ${
                        isLocked ? 'text-ink-soft' : 'text-ink'
                      }`}
                    >
                      {tier.title}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-bold text-ink-soft tabular-nums">
                      {tier.threshold} XP
                    </span>
                    {isCurrent ? (
                      <span className="text-[10px] font-black uppercase bg-ink text-paper px-2 py-0.5 rounded-full">
                        Current
                      </span>
                    ) : isReached ? (
                      <span className="text-xs font-black text-ink">✓</span>
                    ) : (
                      <span className="text-xs font-bold text-ink-soft">🔒</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Reset Progress Button */}
        <div className="w-full pt-2">
          <button
            type="button"
            onClick={() => setShowResetConfirm(true)}
            className="w-full py-2.5 rounded-full bg-paper text-ink border-2 border-ink font-bold text-xs uppercase tracking-wider shadow-hard-2 btn-press hover:bg-paper-soft"
          >
            Reset Progress
          </button>
        </div>
      </div>

      {/* Reset Progress Confirmation Dialog */}
      {showResetConfirm && (
        <div className="fixed inset-0 bg-ink/60 flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-xs bg-paper border-3 border-ink rounded-card shadow-hard-4 p-5 flex flex-col items-center text-center">
            <h4 className="text-base font-black uppercase tracking-tight text-ink">
              Reset Progress?
            </h4>
            <p className="text-xs text-ink-soft mt-1">
              This resets your XP and Level back to Lv.1 Squire.
            </p>
            <div className="w-full mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="flex-1 py-2.5 rounded-full bg-paper text-ink border-2 border-ink font-bold text-xs uppercase shadow-hard-2 btn-press"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleResetProgress}
                className="flex-1 py-2.5 rounded-full bg-ink text-paper border-2 border-ink font-black text-xs uppercase shadow-hard-2 btn-press"
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Level Up Celebration Modal */}
      {showLevelUpModal && (
        <div className="fixed inset-0 bg-ink/60 flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-sm bg-paper border-3 border-ink rounded-card shadow-hard-4 p-6 flex flex-col items-center text-center relative">
            <div className="absolute top-3 left-3 text-ink">
              <SparkleIcon className="w-4 h-4" />
            </div>
            <div className="absolute top-3 right-3 text-ink">
              <SparkleIcon className="w-4 h-4" />
            </div>
            <h3 className="text-2xl font-black uppercase tracking-tight text-ink mt-1">
              LEVEL UP!
            </h3>
            <p className="text-sm font-bold text-ink mt-2">
              You are now ranked as <span className="uppercase underline">{newTierTitle}</span>!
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
