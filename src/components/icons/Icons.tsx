import React from 'react';

export function SparkleIcon({ className = 'w-4 h-4' }: { className?: string }): React.JSX.Element {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 0C12 7.5 14 10 21.5 12C14 14 12 16.5 12 24C12 16.5 10 14 2.5 12C10 10 12 7.5 12 0Z" />
    </svg>
  );
}

export function SunIcon({ className = 'w-5 h-5' }: { className?: string }): React.JSX.Element {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="5" fill="currentColor" />
      <line x1="12" y1="1" x2="12" y2="3" />
      <line x1="12" y1="21" x2="12" y2="23" />
      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
      <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
      <line x1="1" y1="12" x2="3" y2="12" />
      <line x1="21" y1="12" x2="23" y2="12" />
      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
      <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
    </svg>
  );
}

export function MoonIcon({ className = 'w-5 h-5' }: { className?: string }): React.JSX.Element {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  );
}

export function KnightArt(): React.JSX.Element {
  return (
    <svg
      viewBox="0 0 160 160"
      className="w-32 h-32 mx-auto drop-shadow-none"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Helmet Plume / Crest */}
      <path
        d="M80 18C75 12 85 8 80 4C73 10 70 14 74 20"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Helmet Dome */}
      <path
        d="M52 52C52 32 64 20 80 20C96 20 108 32 108 52V68H52V52Z"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinejoin="round"
        fill="var(--color-paper)"
      />
      {/* Helmet Brow / Visor Ridge */}
      <path
        d="M48 50C58 48 102 48 112 50"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      {/* Visor Slit */}
      <rect
        x="60"
        y="54"
        width="40"
        height="6"
        rx="3"
        fill="currentColor"
      />
      {/* Helmet Lower Cheek & Mouth Guard */}
      <path
        d="M54 68L60 90C64 96 96 96 100 90L106 68"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinejoin="round"
        fill="var(--color-paper)"
      />
      {/* Helmet Vent Slits */}
      <line x1="74" y1="74" x2="74" y2="84" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="80" y1="74" x2="80" y2="85" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="86" y1="74" x2="86" y2="84" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      {/* Pauldrons / Shoulders */}
      <path
        d="M34 110C34 98 48 94 56 94L62 104L46 116C40 120 34 118 34 110Z"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinejoin="round"
        fill="var(--color-paper)"
      />
      <path
        d="M126 110C126 98 112 94 104 94L98 104L114 116C120 120 126 118 126 110Z"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinejoin="round"
        fill="var(--color-paper)"
      />
      {/* Black Tunic / Chest Plate */}
      <path
        d="M56 96H104L110 144H50L56 96Z"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      {/* Neck Gorget */}
      <path
        d="M62 92C68 96 92 96 98 92"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {/* White Cross / Emblem on Black Chest */}
      <path
        d="M80 108V132M70 118H90"
        stroke="var(--color-paper)"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function RobotIcon({ className = 'w-6 h-6' }: { className?: string }): React.JSX.Element {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="8" width="16" height="12" rx="3" />
      <path d="M12 2v6M2 14h2M20 14h2" />
      <circle cx="9" cy="13" r="1" fill="currentColor" />
      <circle cx="15" cy="13" r="1" fill="currentColor" />
      <line x1="9" y1="17" x2="15" y2="17" />
    </svg>
  );
}

export function TwoUsersIcon({ className = 'w-6 h-6' }: { className?: string }): React.JSX.Element {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

export function PhoneSwapIcon({ className = 'w-6 h-6' }: { className?: string }): React.JSX.Element {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="6" y="3" width="12" height="18" rx="2" />
      <line x1="10" y1="18" x2="14" y2="18" />
      <path d="M3 8l3-3 3 3" />
      <path d="M21 16l-3 3-3-3" />
    </svg>
  );
}

export function ClockIcon({ className = 'w-6 h-6' }: { className?: string }): React.JSX.Element {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}

export function GearIcon({ className = 'w-6 h-6' }: { className?: string }): React.JSX.Element {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  );
}

export function GridMenuIcon({ className = 'w-5 h-5' }: { className?: string }): React.JSX.Element {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="5" height="5" rx="1" />
      <rect x="12" y="3" width="5" height="5" rx="1" />
      <rect x="3" y="12" width="5" height="5" rx="1" />
      <rect x="12" y="12" width="5" height="5" rx="1" />
    </svg>
  );
}
