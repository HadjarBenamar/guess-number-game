import React from 'react';
import { UserProfile, AppScreen } from '../types';
import { getLevelProgress } from '../utils/levels';
import { SparkleIcon, TwoUsersIcon, GearIcon } from './icons/Icons';

interface ProfileCardProps {
  profile: UserProfile;
  onIncreaseLevel: () => void;
  onNavigate: (screen: AppScreen) => void;
}

export function ProfileCard({ profile, onIncreaseLevel, onNavigate }: ProfileCardProps): React.JSX.Element {
  const { currentTier, nextTier, floorXp, nextThresholdXp, progressPercent, canIncrease } = getLevelProgress(
    profile.xp,
    profile.level,
  );

  return (
    <section className="w-full bg-paper border-3 border-ink rounded-card shadow-hard-4 p-5 flex flex-col items-center relative">
      {/* Corner Sparkles */}
      <div className="absolute top-3 left-3 text-ink">
        <SparkleIcon className="w-4 h-4" />
      </div>
      <div className="absolute top-3 right-3 text-ink">
        <SparkleIcon className="w-4 h-4" />
      </div>
      <div className="absolute bottom-3 left-3 text-ink">
        <SparkleIcon className="w-3 h-3" />
      </div>
      <div className="absolute bottom-3 right-3 text-ink">
        <SparkleIcon className="w-3 h-3" />
      </div>

      {/* Avatar Frame with Pixel Cat Mascot */}
      <div className="w-full max-w-[200px] py-2 relative flex justify-center">
        <img
          src="/cat-mascot.jpg"
          alt="Cat Mascot"
          className="w-32 h-32 object-contain mx-auto rounded-lg"
        />
      </div>

      {/* Title & Level Subtitle */}
      <h2 className="text-2xl font-black text-ink uppercase tracking-tight mt-1">
        {currentTier.title}
      </h2>
      <p className="text-sm font-semibold text-ink-soft mt-0.5 tracking-wide tabular-nums">
        lv. {profile.level} ({profile.xp} exp)
      </p>

      {/* XP Progress Bar */}
      <div className="w-full mt-4 px-1">
        <div className="w-full h-3 bg-paper border-2 border-ink rounded-[12px] overflow-hidden p-[1px]">
          <div
            className="h-full bg-ink rounded-[10px] transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        {/* Floor and Ceiling Labels */}
        <div className="flex justify-between items-center text-xs font-semibold text-ink-soft mt-1.5 px-0.5 tabular-nums">
          <span>{floorXp} exp</span>
          <span>{nextTier ? `${nextThresholdXp} exp` : 'MAX'}</span>
        </div>
      </div>

      {/* INCREASE LEVEL Button */}
      <div className="w-full mt-4 flex justify-center">
        {canIncrease ? (
          <button
            type="button"
            onClick={onIncreaseLevel}
            className="w-full py-3 px-6 rounded-full bg-ink text-paper border-2 border-ink font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2 shadow-hard-4 btn-press transition-all cursor-pointer"
          >
            <SparkleIcon className="w-3.5 h-3.5" />
            <span>INCREASE LEVEL</span>
            <SparkleIcon className="w-3.5 h-3.5" />
          </button>
        ) : (
          <button
            type="button"
            disabled
            className="w-full py-3 px-6 rounded-full bg-paper text-ink-soft border-2 border-ink-soft font-bold text-sm uppercase tracking-wider flex items-center justify-center gap-2 cursor-not-allowed opacity-90"
          >
            <SparkleIcon className="w-3.5 h-3.5 opacity-50" />
            <span>INCREASE LEVEL</span>
            <SparkleIcon className="w-3.5 h-3.5 opacity-50" />
          </button>
        )}
      </div>

      {/* Circular Navigation Buttons: Friends Online and Profile */}
      <nav aria-label="Quick Navigation" className="w-full mt-5 pt-4 border-t border-ink/20 flex justify-center gap-8 items-center">
        <button
          type="button"
          onClick={() => onNavigate('online-room')}
          className="w-14 h-14 rounded-full bg-paper border-2 border-ink shadow-hard-3 flex flex-col items-center justify-center btn-press cursor-pointer hover:bg-paper-soft"
          title="Friends Online"
          aria-label="Friends Online Duel"
        >
          <TwoUsersIcon className="w-6 h-6 stroke-ink" />
        </button>

        <button
          type="button"
          onClick={() => onNavigate('profile')}
          className="w-14 h-14 rounded-full bg-paper border-2 border-ink shadow-hard-3 flex flex-col items-center justify-center btn-press cursor-pointer hover:bg-paper-soft"
          title="Profile & Settings"
          aria-label="Profile and Settings"
        >
          <GearIcon className="w-6 h-6 stroke-ink" />
        </button>
      </nav>
    </section>
  );
}
