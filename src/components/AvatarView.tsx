import React from 'react';
import { AVATAR_OPTIONS } from '../data/catalog';
import { AvatarFrame } from '../types/arcade';

interface AvatarViewProps {
  avatarId: string;
  avatarBg?: string;
  avatarFrame?: AvatarFrame;
  displayName?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
}

const SIZE_CLASSES: Record<NonNullable<AvatarViewProps['size']>, string> = {
  xs: 'w-7 h-7 text-xs',
  sm: 'w-9 h-9 text-sm',
  md: 'w-11 h-11 text-base',
  lg: 'w-16 h-16 text-xl',
  xl: 'w-24 h-24 text-2xl',
};

const FRAME_CLASSES: Record<AvatarFrame, string> = {
  none: 'ring-1 ring-slate-200 dark:ring-slate-700',
  cobalt: 'ring-2 ring-blue-500 ring-offset-2 ring-offset-white dark:ring-offset-slate-900',
  amber: 'ring-2 ring-amber-500 ring-offset-2 ring-offset-white dark:ring-offset-slate-900',
  emerald: 'ring-2 ring-emerald-500 ring-offset-2 ring-offset-white dark:ring-offset-slate-900',
  slate: 'ring-2 ring-slate-400 ring-offset-2 ring-offset-white dark:ring-offset-slate-900',
};

function renderVectorSymbol(symbol: string) {
  switch (symbol) {
    case 'kestrel':
      return (
        <svg viewBox="0 0 48 48" className="w-[62%] h-[62%] text-white" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M8 34L22 10l6 10 12-6-10 20H8z" fill="currentColor" fillOpacity="0.2" />
          <path d="M8 34L22 10l6 10 12-6-10 20H8z" />
          <circle cx="23" cy="21" r="2.2" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'knight':
      return (
        <svg viewBox="0 0 48 48" className="w-[62%] h-[62%] text-white" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 38h20v-4H14v4z" fill="currentColor" fillOpacity="0.25" />
          <path d="M17 34l2-10-5-2 2-7 8-5 4 3c4 2 6 6 6 11v10H17z" />
          <circle cx="22" cy="17" r="1.5" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'rocket':
      return (
        <svg viewBox="0 0 48 48" className="w-[62%] h-[62%] text-white" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M24 8c6 6 9 14 9 22l-9-4-9 4c0-8 3-16 9-22z" fill="currentColor" fillOpacity="0.2" />
          <path d="M24 8c6 6 9 14 9 22l-9-4-9 4c0-8 3-16 9-22z" />
          <circle cx="24" cy="20" r="2.8" />
          <path d="M20 35l4 6 4-6" />
        </svg>
      );
    case 'prism':
      return (
        <svg viewBox="0 0 48 48" className="w-[62%] h-[62%] text-white" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round">
          <polygon points="24,8 40,36 8,36" fill="currentColor" fillOpacity="0.2" />
          <polygon points="24,8 40,36 8,36" />
          <line x1="24" y1="8" x2="24" y2="36" />
        </svg>
      );
    case 'ace':
      return (
        <svg viewBox="0 0 48 48" className="w-[62%] h-[62%] text-white" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M24 9C16 17 11 22 11 28a7 7 0 0013 3.5A7 7 0 0037 28c0-6-5-11-13-19z" fill="currentColor" fillOpacity="0.25" />
          <path d="M24 31v8M19 39h10" />
        </svg>
      );
    case 'bolt':
      return (
        <svg viewBox="0 0 48 48" className="w-[62%] h-[62%] text-white" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="26,7 12,26 23,26 20,41 36,21 25,21" fill="currentColor" fillOpacity="0.25" />
        </svg>
      );
    case 'owl':
      return (
        <svg viewBox="0 0 48 48" className="w-[62%] h-[62%] text-white" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M13 15l5 3a12 12 0 0112 0l5-3v15a11 11 0 01-22 0V15z" fill="currentColor" fillOpacity="0.2" />
          <circle cx="19" cy="24" r="3" />
          <circle cx="29" cy="24" r="3" />
          <path d="M24 27l-2 3h4l-2-3z" />
        </svg>
      );
    default:
      return null;
  }
}

export const AvatarView: React.FC<AvatarViewProps> = ({
  avatarId,
  avatarBg = '#1E293B',
  avatarFrame = 'none',
  displayName = 'Player',
  size = 'md',
}) => {
  const option = AVATAR_OPTIONS.find((a) => a.id === avatarId) || AVATAR_OPTIONS[1];
  const sizeClass = SIZE_CLASSES[size];
  const frameClass = FRAME_CLASSES[avatarFrame] || FRAME_CLASSES.none;

  if (option.type === 'image' && option.imageSrc) {
    return (
      <div
        className={`relative rounded-full overflow-hidden shrink-0 flex items-center justify-center bg-slate-800 ${sizeClass} ${frameClass}`}
        style={{ backgroundColor: avatarBg }}
      >
        <img
          src={option.imageSrc}
          alt={displayName}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative rounded-full overflow-hidden shrink-0 flex items-center justify-center select-none ${sizeClass} ${frameClass}`}
      style={{ backgroundColor: avatarBg }}
      aria-label={displayName}
    >
      {renderVectorSymbol(option.symbol || 'kestrel')}
    </div>
  );
};
