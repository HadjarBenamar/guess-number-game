import React, { useState, useEffect } from 'react';
import { AppScreen, GameMode, UserProfile } from './types';
import { loadUserProfile, saveUserProfile } from './utils/storage';
import { Home } from './components/Home';
import { BotGame } from './components/BotGame';
import { PassAndPlay } from './components/PassAndPlay';
import { OnlineRoom } from './components/OnlineRoom';
import { ProfileScreen } from './components/ProfileScreen';

export default function App(): React.JSX.Element {
  const [profile, setProfile] = useState<UserProfile>(() => loadUserProfile());
  const [screen, setScreen] = useState<AppScreen>('home');

  useEffect(() => {
    saveUserProfile(profile);
  }, [profile]);

  const handleUpdateProfile = (updated: UserProfile) => {
    setProfile(updated);
    saveUserProfile(updated);
  };

  const handleStartGame = (mode: GameMode) => {
    if (mode === 'bot') {
      setScreen('bot-game');
    } else if (mode === 'online') {
      setScreen('online-room');
    } else {
      setScreen('pass-and-play');
    }
  };

  const handleNavigate = (target: AppScreen) => {
    setScreen(target);
  };

  return (
    <div className="min-h-screen bg-paper-soft flex justify-center items-start sm:p-6 p-0 selection:bg-ink selection:text-paper">
      {/* Desktop Centered Phone Frame (max-width 430px, 390px mobile target) */}
      <main className="w-full max-w-[430px] min-h-screen sm:min-h-[844px] bg-paper sm:border-2 sm:border-ink sm:rounded-[28px] sm:shadow-hard-4 flex flex-col justify-between overflow-x-hidden">
        {screen === 'home' && (
          <Home
            profile={profile}
            onUpdateProfile={handleUpdateProfile}
            onStartGame={handleStartGame}
            onNavigate={handleNavigate}
          />
        )}

        {screen === 'bot-game' && (
          <BotGame
            profile={profile}
            onUpdateProfile={handleUpdateProfile}
            onBackToHome={() => setScreen('home')}
          />
        )}

        {screen === 'pass-and-play' && (
          <PassAndPlay
            profile={profile}
            onUpdateProfile={handleUpdateProfile}
            onBackToHome={() => setScreen('home')}
          />
        )}

        {screen === 'online-room' && (
          <OnlineRoom
            profile={profile}
            onUpdateProfile={handleUpdateProfile}
            onBackToHome={() => setScreen('home')}
            onStartBotRematch={() => setScreen('bot-game')}
          />
        )}

        {screen === 'profile' && (
          <ProfileScreen
            profile={profile}
            onUpdateProfile={handleUpdateProfile}
            onBackToHome={() => setScreen('home')}
            onNavigate={handleNavigate}
          />
        )}
      </main>
    </div>
  );
}
