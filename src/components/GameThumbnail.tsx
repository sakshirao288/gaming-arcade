import React, { useState } from 'react';
import { GameMeta } from '../types/arcade';

interface GameThumbnailProps {
  game: GameMeta;
  className?: string;
}

function renderGameGlyph(id: string, accent: string) {
  switch (id) {
    case 'snake':
      return (
        <svg viewBox="0 0 160 100" className="w-full h-full" aria-hidden="true">
          <rect x="24" y="22" width="112" height="56" rx="8" fill="none" stroke="currentColor" strokeOpacity="0.16" strokeWidth="1.5" />
          <path d="M40 62h36V38h34v18h14" fill="none" stroke={accent} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="128" cy="56" r="5" fill="#F8FAFC" />
          <circle cx="56" cy="36" r="5" fill="#D97706" />
        </svg>
      );
    case 'breakout':
      return (
        <svg viewBox="0 0 160 100" className="w-full h-full" aria-hidden="true">
          {[0, 1, 2, 3].map((c) => (
            <rect key={c} x={24 + c * 29} y="20" width="24" height="9" rx="2" fill={c % 2 === 0 ? accent : '#D97706'} />
          ))}
          {[0, 1, 2, 3].map((c) => (
            <rect key={c} x={24 + c * 29} y="33" width="24" height="9" rx="2" fill="currentColor" fillOpacity="0.25" />
          ))}
          <circle cx="88" cy="58" r="5" fill="#F8FAFC" />
          <rect x="58" y="76" width="44" height="7" rx="3.5" fill={accent} />
        </svg>
      );
    case 'invaders':
      return (
        <svg viewBox="0 0 160 100" className="w-full h-full" aria-hidden="true">
          {[0, 1, 2, 3].map((c) => (
            <rect key={c} x={34 + c * 26} y="22" width="14" height="10" rx="2" fill={accent} />
          ))}
          {[0, 1, 2, 3].map((c) => (
            <rect key={c} x={34 + c * 26} y="38" width="14" height="10" rx="2" fill="currentColor" fillOpacity="0.35" />
          ))}
          <rect x="78" y="54" width="4" height="10" rx="2" fill="#D97706" />
          <path d="M68 78h24l-5-8h-14l-5 8z" fill="#F8FAFC" />
        </svg>
      );
    case 'asteroids':
      return (
        <svg viewBox="0 0 160 100" className="w-full h-full" aria-hidden="true">
          <polygon points="44,24 58,28 62,42 46,48 34,36" fill="none" stroke="currentColor" strokeOpacity="0.45" strokeWidth="2.5" />
          <polygon points="116,44 130,50 124,68 106,64 104,50" fill="none" stroke="currentColor" strokeOpacity="0.45" strokeWidth="2.5" />
          <polygon points="78,42 88,62 78,58 68,62" fill={accent} />
          <circle cx="94" cy="30" r="2.5" fill="#D97706" />
        </svg>
      );
    case 'flappy':
      return (
        <svg viewBox="0 0 160 100" className="w-full h-full" aria-hidden="true">
          <rect x="54" y="10" width="14" height="28" rx="2" fill="currentColor" fillOpacity="0.28" />
          <rect x="54" y="60" width="14" height="30" rx="2" fill="currentColor" fillOpacity="0.28" />
          <rect x="104" y="10" width="14" height="38" rx="2" fill="currentColor" fillOpacity="0.28" />
          <rect x="104" y="70" width="14" height="20" rx="2" fill="currentColor" fillOpacity="0.28" />
          <circle cx="40" cy="48" r="8" fill={accent} />
          <polygon points="47,46 54,49 47,52" fill="#D97706" />
        </svg>
      );
    case 'runner':
      return (
        <svg viewBox="0 0 160 100" className="w-full h-full" aria-hidden="true">
          <line x1="20" y1="76" x2="140" y2="76" stroke="currentColor" strokeOpacity="0.3" strokeWidth="2" />
          <rect x="42" y="42" width="14" height="20" rx="3" fill={accent} />
          <rect x="92" y="56" width="10" height="20" rx="2" fill="#D97706" />
          <rect x="116" y="62" width="8" height="14" rx="2" fill="#D97706" />
        </svg>
      );
    case 'game2048':
      return (
        <svg viewBox="0 0 160 100" className="w-full h-full" aria-hidden="true">
          <rect x="44" y="14" width="72" height="72" rx="8" fill="currentColor" fillOpacity="0.1" />
          <rect x="50" y="20" width="28" height="28" rx="4" fill={accent} />
          <rect x="82" y="20" width="28" height="28" rx="4" fill="#D97706" />
          <rect x="50" y="52" width="28" height="28" rx="4" fill="currentColor" fillOpacity="0.25" />
          <rect x="82" y="52" width="28" height="28" rx="4" fill={accent} fillOpacity="0.7" />
        </svg>
      );
    case 'minesweeper':
      return (
        <svg viewBox="0 0 160 100" className="w-full h-full" aria-hidden="true">
          {[0, 1, 2].map((r) =>
            [0, 1, 2, 3].map((c) => (
              <rect key={`${r}-${c}`} x={44 + c * 18} y={20 + r * 20} width="15" height="17" rx="3" fill={r === 1 && c === 2 ? '#D97706' : 'currentColor'} fillOpacity={r === 1 && c === 2 ? 0.9 : 0.18} />
            ))
          )}
          <circle cx="87.5" cy="48.5" r="4" fill="#0F172A" />
        </svg>
      );
    case 'tetris':
      return (
        <svg viewBox="0 0 160 100" className="w-full h-full" aria-hidden="true">
          <rect x="64" y="20" width="14" height="14" rx="2" fill={accent} />
          <rect x="64" y="36" width="14" height="14" rx="2" fill={accent} />
          <rect x="80" y="36" width="14" height="14" rx="2" fill={accent} />
          <rect x="80" y="52" width="14" height="14" rx="2" fill={accent} />
          <rect x="48" y="68" width="64" height="12" rx="2" fill="#D97706" />
        </svg>
      );
    case 'sudoku':
      return (
        <svg viewBox="0 0 160 100" className="w-full h-full" aria-hidden="true">
          <rect x="47" y="17" width="66" height="66" rx="4" fill="none" stroke="currentColor" strokeOpacity="0.35" strokeWidth="2" />
          <line x1="69" y1="17" x2="69" y2="83" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1.5" />
          <line x1="91" y1="17" x2="91" y2="83" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1.5" />
          <line x1="47" y1="39" x2="113" y2="39" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1.5" />
          <line x1="47" y1="61" x2="113" y2="61" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1.5" />
          <circle cx="58" cy="28" r="5" fill={accent} />
          <circle cx="80" cy="50" r="5" fill="#D97706" />
          <circle cx="102" cy="72" r="5" fill={accent} />
        </svg>
      );
    case 'lightsout':
      return (
        <svg viewBox="0 0 160 100" className="w-full h-full" aria-hidden="true">
          {[0, 1, 2].map((r) =>
            [0, 1, 2].map((c) => {
              const lit = (r === 1 || c === 1) && !(r === 0 && c === 0);
              return (
                <rect key={`${r}-${c}`} x={50 + c * 21} y={20 + r * 21} width="17" height="17" rx="4" fill={lit ? '#D97706' : 'currentColor'} fillOpacity={lit ? 0.95 : 0.16} />
              );
            })
          )}
        </svg>
      );
    case 'sliding15':
      return (
        <svg viewBox="0 0 160 100" className="w-full h-full" aria-hidden="true">
          {[0, 1, 2].map((r) =>
            [0, 1, 2].map((c) =>
              r === 2 && c === 2 ? null : (
                <rect key={`${r}-${c}`} x={50 + c * 21} y={20 + r * 21} width="17" height="17" rx="3" fill={(r + c) % 2 === 0 ? accent : 'currentColor'} fillOpacity={(r + c) % 2 === 0 ? 0.85 : 0.25} />
              )
            )
          )}
        </svg>
      );
    case 'solitaire':
    case 'blackjack':
      return (
        <svg viewBox="0 0 160 100" className="w-full h-full" aria-hidden="true">
          <rect x="46" y="20" width="38" height="54" rx="5" fill="#F8FAFC" stroke="currentColor" strokeOpacity="0.2" transform="rotate(-8 65 47)" />
          <rect x="74" y="24" width="38" height="54" rx="5" fill="#FFFFFF" stroke={accent} strokeWidth="2" transform="rotate(6 93 51)" />
          <circle cx="93" cy="51" r="7" fill={accent} />
        </svg>
      );
    case 'connect4':
      return (
        <svg viewBox="0 0 160 100" className="w-full h-full" aria-hidden="true">
          <rect x="40" y="18" width="80" height="64" rx="6" fill={accent} fillOpacity="0.22" stroke={accent} strokeWidth="2" />
          {[0, 1, 2, 3].map((i) => (
            <circle key={i} cx={52 + i * 18} cy={68 - i * 11} r="6.5" fill={i % 2 === 0 ? '#D97706' : accent} />
          ))}
          <circle cx="70" cy="68" r="6.5" fill="#D97706" />
          <circle cx="88" cy="68" r="6.5" fill="#D97706" />
        </svg>
      );
    case 'reversi':
    case 'checkers':
      return (
        <svg viewBox="0 0 160 100" className="w-full h-full" aria-hidden="true">
          <rect x="44" y="16" width="72" height="68" rx="6" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeOpacity="0.25" />
          <circle cx="66" cy="38" r="10" fill={accent} />
          <circle cx="94" cy="38" r="10" fill="#F8FAFC" />
          <circle cx="66" cy="62" r="10" fill="#F8FAFC" />
          <circle cx="94" cy="62" r="10" fill={accent} />
        </svg>
      );
    case 'wordguess':
    case 'wordsearch':
      return (
        <svg viewBox="0 0 160 100" className="w-full h-full" aria-hidden="true">
          {[0, 1, 2, 3, 4].map((c) => (
            <rect key={c} x={32 + c * 20} y="28" width="16" height="18" rx="3" fill={c === 1 || c === 4 ? '#059669' : c === 2 ? '#D97706' : 'currentColor'} fillOpacity={c === 1 || c === 4 || c === 2 ? 0.9 : 0.2} />
          ))}
          {[0, 1, 2, 3, 4].map((c) => (
            <rect key={c} x={32 + c * 20} y="52" width="16" height="18" rx="3" fill="#059669" />
          ))}
        </svg>
      );
    case 'memory':
      return (
        <svg viewBox="0 0 160 100" className="w-full h-full" aria-hidden="true">
          <rect x="42" y="20" width="32" height="26" rx="4" fill={accent} />
          <rect x="86" y="20" width="32" height="26" rx="4" fill="currentColor" fillOpacity="0.2" />
          <rect x="42" y="54" width="32" height="26" rx="4" fill="currentColor" fillOpacity="0.2" />
          <rect x="86" y="54" width="32" height="26" rx="4" fill={accent} />
        </svg>
      );
    case 'simon':
      return (
        <svg viewBox="0 0 160 100" className="w-full h-full" aria-hidden="true">
          <path d="M78 48V20A28 28 0 0050 48h28z" fill="#059669" />
          <path d="M82 48h28a28 28 0 00-28-28v28z" fill="#DC2626" />
          <path d="M78 52H50a28 28 0 0028 28V52z" fill="#D97706" />
          <path d="M82 52v28a28 28 0 0028-28H82z" fill={accent} />
        </svg>
      );
    case 'whackamole':
      return (
        <svg viewBox="0 0 160 100" className="w-full h-full" aria-hidden="true">
          {[0, 1, 2].map((c) => (
            <ellipse key={c} cx={44 + c * 36} cy="64" rx="13" ry="6" fill="currentColor" fillOpacity="0.25" />
          ))}
          <circle cx="80" cy="48" r="13" fill="#D97706" />
          <circle cx="76" cy="45" r="2" fill="#0F172A" />
          <circle cx="84" cy="45" r="2" fill="#0F172A" />
        </svg>
      );
    case 'reaction':
      return (
        <svg viewBox="0 0 160 100" className="w-full h-full" aria-hidden="true">
          <circle cx="80" cy="50" r="28" fill="none" stroke="currentColor" strokeOpacity="0.2" strokeWidth="6" />
          <path d="M80 22a28 28 0 0125 40" fill="none" stroke="#059669" strokeWidth="6" strokeLinecap="round" />
          <polygon points="82,34 72,52 80,52 77,66 89,48 81,48" fill="#D97706" />
        </svg>
      );
    case 'mathblitz':
    default:
      return (
        <svg viewBox="0 0 160 100" className="w-full h-full" aria-hidden="true">
          <rect x="34" y="22" width="92" height="56" rx="8" fill="currentColor" fillOpacity="0.12" />
          <path d="M56 50h16M64 42v16M90 45h16M90 55h16" stroke={accent} strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
  }
}

export const GameThumbnail: React.FC<GameThumbnailProps> = ({ game, className = '' }) => {
  const [imgError, setImgError] = useState(false);

  if (game.featuredImage && !imgError) {
    return (
      <div className={`relative overflow-hidden bg-slate-900 ${className}`}>
        <img
          src={game.featuredImage}
          alt={game.title}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-950/15 to-transparent" />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden flex items-center justify-center bg-slate-100 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 ${className}`}
    >
      <div
        className="absolute inset-0 opacity-15"
        style={{
          backgroundImage: `radial-gradient(circle at 80% 20%, ${game.accentHex}, transparent 65%)`,
        }}
      />
      <div className="w-full h-full p-2 relative z-10 transition-transform duration-200 group-hover:scale-[1.04]">
        {renderGameGlyph(game.id, game.accentHex)}
      </div>
    </div>
  );
};
