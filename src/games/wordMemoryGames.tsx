import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Lightbulb, RotateCcw } from 'lucide-react';
import { playGameOverSound, playMoveTick, playScoreChime, playTone, playWinFanfare } from '../lib/sound';
import { GameComponentProps } from './types';

// 18. LEXICON 5 (WORD GUESS)
const WORDS_5 = [
  'CRANE', 'SPARK', 'FLINT', 'QUEST', 'BOARD', 'CHESS', 'BLAZE', 'STORM',
  'ORBIT', 'PRISM', 'PIXEL', 'SWIFT', 'CROWN', 'BADGE', 'SCORE', 'VAULT',
  'GLOBE', 'TORCH', 'FORGE', 'PULSE', 'DELTA', 'RIVAL', 'GUILD', 'TRACK',
];

export const WordGuessGame: React.FC<GameComponentProps> = ({ onGameOver }) => {
  const [target, setTarget] = useState(() => WORDS_5[Math.floor(Math.random() * WORDS_5.length)]);
  const [guesses, setGuesses] = useState<string[]>([]);
  const [current, setCurrent] = useState('');
  const [status, setStatus] = useState<'PLAYING' | 'WON' | 'LOST'>('PLAYING');

  const submitGuess = useCallback(() => {
    if (status !== 'PLAYING' || current.length !== 5) return;
    const next = [...guesses, current];
    setGuesses(next);
    setCurrent('');

    if (current === target) {
      setStatus('WON');
      playWinFanfare();
      onGameOver(Math.max(150, 650 - (next.length - 1) * 90));
    } else if (next.length >= 6) {
      setStatus('LOST');
      playGameOverSound();
      onGameOver(50);
    } else {
      playMoveTick();
    }
  }, [current, guesses, onGameOver, status, target]);

  const pressKey = useCallback(
    (k: string) => {
      if (status !== 'PLAYING') return;
      if (k === 'ENTER') submitGuess();
      else if (k === 'DEL') setCurrent((c) => c.slice(0, -1));
      else if (/^[A-Z]$/.test(k) && current.length < 5) {
        setCurrent((c) => c + k);
      }
    },
    [current.length, status, submitGuess]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter') pressKey('ENTER');
      else if (e.key === 'Backspace') pressKey('DEL');
      else if (/^[a-zA-Z]$/.test(e.key)) pressKey(e.key.toUpperCase());
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [pressKey]);

  const evaluateLetter = (word: string, idx: number) => {
    const ch = word[idx];
    if (target[idx] === ch) return 'exact';
    if (target.includes(ch)) return 'present';
    return 'miss';
  };

  const reset = () => {
    setTarget(WORDS_5[Math.floor(Math.random() * WORDS_5.length)]);
    setGuesses([]);
    setCurrent('');
    setStatus('PLAYING');
  };

  const rows = [
    ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
    ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
    ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'DEL'],
  ];

  return (
    <div className="flex flex-col items-center gap-3 w-full max-w-md">
      <div className="flex items-center justify-between w-full text-xs text-slate-600 dark:text-slate-400">
        <span>Attempts: {guesses.length}/6 · Exact (✓) · Elsewhere (~)</span>
        <button type="button" onClick={reset} className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 font-semibold text-slate-700 dark:text-slate-200">
          New Word
        </button>
      </div>

      <div className="grid grid-rows-6 gap-1.5">
        {Array.from({ length: 6 }).map((_, r) => {
          const word = r < guesses.length ? guesses[r] : r === guesses.length ? current : '';
          const locked = r < guesses.length;
          return (
            <div key={r} className="grid grid-cols-5 gap-1.5">
              {Array.from({ length: 5 }).map((_, c) => {
                const ch = word[c] || '';
                const state = locked ? evaluateLetter(word, c) : null;
                return (
                  <div
                    key={c}
                    className={`relative w-12 h-12 rounded-lg border-2 flex items-center justify-center font-mono text-lg font-bold ${
                      state === 'exact'
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : state === 'present'
                        ? 'bg-amber-500 border-amber-500 text-white'
                        : state === 'miss'
                        ? 'bg-slate-600 border-slate-600 text-white'
                        : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white'
                    }`}
                  >
                    {ch}
                    {state === 'exact' && <span className="absolute top-0.5 right-1 text-[9px]">✓</span>}
                    {state === 'present' && <span className="absolute top-0.5 right-1 text-[9px]">~</span>}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      {status !== 'PLAYING' && (
        <p className={`text-sm font-semibold ${status === 'WON' ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
          {status === 'WON' ? `Solved in ${guesses.length} tries!` : `The word was ${target}.`}
        </p>
      )}

      <div className="flex flex-col gap-1.5 w-full mt-1">
        {rows.map((row, idx) => (
          <div key={idx} className="flex justify-center gap-1">
            {row.map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => pressKey(k)}
                className="px-2 sm:px-3 h-10 rounded-md bg-slate-200 dark:bg-slate-800 hover:bg-blue-600 hover:text-white font-mono text-xs font-bold transition-colors"
              >
                {k}
              </button>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

// 19. MEMORY PAIRS
const SYMBOLS = ['♠', '♦', '★', '▲', '●', '✦', '✚', '❖'];

export const MemoryPairsGame: React.FC<GameComponentProps> = ({ onGameOver }) => {
  const buildDeck = () =>
    [...SYMBOLS, ...SYMBOLS]
      .sort(() => Math.random() - 0.5)
      .map((sym, idx) => ({ id: idx, sym, flipped: false, matched: false }));

  const [cards, setCards] = useState(() => buildDeck());
  const [openIds, setOpenIds] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [combo, setCombo] = useState(0);
  const [score, setScore] = useState(0);
  const [locked, setLocked] = useState(false);

  const flipCard = (id: number) => {
    if (locked) return;
    const card = cards[id];
    if (card.flipped || card.matched) return;

    const nextCards = cards.map((c) => (c.id === id ? { ...c, flipped: true } : c));
    const nextOpen = [...openIds, id];
    setCards(nextCards);
    setOpenIds(nextOpen);
    playMoveTick();

    if (nextOpen.length === 2) {
      setMoves((m) => m + 1);
      const [first, second] = nextOpen;
      if (nextCards[first].sym === nextCards[second].sym) {
        const nextCombo = combo + 1;
        const nextScore = score + 75 * nextCombo;
        setCombo(nextCombo);
        setScore(nextScore);
        playScoreChime();

        const matchedCards = nextCards.map((c) =>
          c.id === first || c.id === second ? { ...c, matched: true } : c
        );
        setCards(matchedCards);
        setOpenIds([]);

        if (matchedCards.every((c) => c.matched)) {
          const finalScore = nextScore + Math.max(0, 300 - moves * 10);
          setScore(finalScore);
          playWinFanfare();
          onGameOver(finalScore);
        }
      } else {
        setCombo(0);
        setLocked(true);
        window.setTimeout(() => {
          setCards((prev) =>
            prev.map((c) => (c.id === first || c.id === second ? { ...c, flipped: false } : c))
          );
          setOpenIds([]);
          setLocked(false);
        }, 650);
      }
    }
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-center justify-between w-full max-w-xs text-sm font-semibold tabular-nums">
        <span>Score: <span className="font-mono text-blue-600 dark:text-blue-400">{score}</span></span>
        <span>Moves: <span className="font-mono">{moves}</span></span>
        <button
          type="button"
          onClick={() => {
            setCards(buildDeck());
            setOpenIds([]);
            setMoves(0);
            setCombo(0);
            setScore(0);
            setLocked(false);
          }}
          className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold"
        >
          Reset
        </button>
      </div>
      <div className="grid grid-cols-4 gap-2.5">
        {cards.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => flipCard(c.id)}
            className={`w-16 h-16 sm:w-20 sm:h-20 rounded-xl text-2xl font-bold flex items-center justify-center transition-colors ${
              c.matched
                ? 'bg-emerald-600 text-white'
                : c.flipped
                ? 'bg-blue-600 text-white'
                : 'bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-500'
            }`}
          >
            {c.flipped || c.matched ? c.sym : '?'}
          </button>
        ))}
      </div>
    </div>
  );
};

// 20. SIMON ECHO
const SIMON_PADS = [
  { id: 0, label: 'North-West (1)', freq: 329.63, color: 'bg-emerald-600', active: 'bg-emerald-400 ring-4 ring-emerald-200' },
  { id: 1, label: 'North-East (2)', freq: 440.0, color: 'bg-red-600', active: 'bg-red-400 ring-4 ring-red-200' },
  { id: 2, label: 'South-West (3)', freq: 554.37, color: 'bg-amber-500', active: 'bg-amber-300 ring-4 ring-amber-100' },
  { id: 3, label: 'South-East (4)', freq: 659.25, color: 'bg-blue-600', active: 'bg-blue-400 ring-4 ring-blue-200' },
];

export const SimonEchoGame: React.FC<GameComponentProps> = ({ onGameOver }) => {
  const [sequence, setSequence] = useState<number[]>([]);
  const [userIdx, setUserIdx] = useState(0);
  const [activePad, setActivePad] = useState<number | null>(null);
  const [phase, setPhase] = useState<'IDLE' | 'SHOWING' | 'INPUT' | 'OVER'>('IDLE');
  const [score, setScore] = useState(0);

  const playSequence = useCallback((seq: number[]) => {
    setPhase('SHOWING');
    seq.forEach((padId, i) => {
      window.setTimeout(() => {
        setActivePad(padId);
        playTone(SIMON_PADS[padId].freq, 0.22, 'triangle', 0.1);
        window.setTimeout(() => setActivePad(null), 260);
      }, i * 480 + 250);
    });
    window.setTimeout(() => {
      setUserIdx(0);
      setPhase('INPUT');
    }, seq.length * 480 + 300);
  }, []);

  const start = () => {
    const first = [Math.floor(Math.random() * 4)];
    setSequence(first);
    setScore(0);
    playSequence(first);
  };

  const handlePad = (id: number) => {
    if (phase !== 'INPUT') return;
    setActivePad(id);
    playTone(SIMON_PADS[id].freq, 0.18, 'triangle', 0.1);
    window.setTimeout(() => setActivePad(null), 180);

    if (sequence[userIdx] !== id) {
      setPhase('OVER');
      playGameOverSound();
      onGameOver(score);
      return;
    }

    if (userIdx + 1 === sequence.length) {
      const nextScore = score + sequence.length * 35;
      setScore(nextScore);
      const nextSeq = [...sequence, Math.floor(Math.random() * 4)];
      setSequence(nextSeq);
      window.setTimeout(() => playSequence(nextSeq), 400);
    } else {
      setUserIdx((u) => u + 1);
    }
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-center justify-between w-full max-w-xs text-sm font-semibold tabular-nums">
        <span>Score: <span className="font-mono text-blue-600 dark:text-blue-400">{score}</span></span>
        <span>Round: <span className="font-mono">{sequence.length}</span></span>
      </div>

      <div className="grid grid-cols-2 gap-3 p-4 rounded-2xl bg-slate-900 border border-slate-800">
        {SIMON_PADS.map((p) => (
          <button
            key={p.id}
            type="button"
            disabled={phase !== 'INPUT'}
            onClick={() => handlePad(p.id)}
            aria-label={p.label}
            className={`w-28 h-28 sm:w-32 sm:h-32 rounded-xl transition-transform active:scale-95 ${
              activePad === p.id ? p.active : p.color
            }`}
          />
        ))}
      </div>

      {phase === 'IDLE' || phase === 'OVER' ? (
        <div className="text-center">
          {phase === 'OVER' && <p className="text-sm font-semibold text-red-500 mb-2">Sequence missed! Final Score: {score}</p>}
          <button
            type="button"
            onClick={start}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700"
          >
            <RotateCcw className="w-4 h-4" />
            {phase === 'OVER' ? 'Play Again' : 'Start Sequence'}
          </button>
        </div>
      ) : (
        <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
          {phase === 'SHOWING' ? 'Watch and listen to the sequence...' : `Your turn (${userIdx}/${sequence.length})`}
        </p>
      )}
    </div>
  );
};

// 21. WORD SEARCH GRID (With 4-tier Hint System)
const SEARCH_BANK = [
  ['ARCADE', 'PUZZLE', 'TROPHY', 'BADGE', 'CLOUD', 'SCORE'],
  ['KNIGHT', 'VECTOR', 'MATRIX', 'COMBO', 'FLASH', 'QUEST'],
];

function buildWordSearch(words: string[]) {
  const SIZE = 10;
  const grid: string[][] = Array.from({ length: SIZE }, () => Array(SIZE).fill(''));
  const placements: { word: string; cells: [number, number][]; dir: string }[] = [];
  const dirs: { dr: number; dc: number; name: string }[] = [
    { dr: 0, dc: 1, name: 'Horizontal' },
    { dr: 1, dc: 0, name: 'Vertical' },
    { dr: 1, dc: 1, name: 'Diagonal' },
  ];

  for (const word of words) {
    let placed = false;
    for (let attempt = 0; attempt < 100 && !placed; attempt++) {
      const dir = dirs[Math.floor(Math.random() * dirs.length)];
      const r0 = Math.floor(Math.random() * SIZE);
      const c0 = Math.floor(Math.random() * SIZE);
      const cells: [number, number][] = [];
      let ok = true;
      for (let i = 0; i < word.length; i++) {
        const r = r0 + dir.dr * i;
        const c = c0 + dir.dc * i;
        if (r < 0 || r >= SIZE || c < 0 || c >= SIZE) { ok = false; break; }
        if (grid[r][c] !== '' && grid[r][c] !== word[i]) { ok = false; break; }
        cells.push([r, c]);
      }
      if (ok) {
        cells.forEach(([r, c], i) => (grid[r][c] = word[i]));
        placements.push({ word, cells, dir: dir.name });
        placed = true;
      }
    }
  }
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (grid[r][c] === '') grid[r][c] = letters[Math.floor(Math.random() * letters.length)];
    }
  }
  return { grid, placements };
}

export const WordSearchGame: React.FC<GameComponentProps> = ({ onGameOver }) => {
  const [bankIdx, setBankIdx] = useState(0);
  const [{ grid, placements }, setPuzzle] = useState(() => buildWordSearch(SEARCH_BANK[0]));
  const [foundWords, setFoundWords] = useState<string[]>([]);
  const [startCell, setStartCell] = useState<[number, number] | null>(null);
  const [hintTier, setHintTier] = useState(0);
  const [hintText, setHintText] = useState<string | null>(null);

  const foundCellSet = useMemo(() => {
    const s = new Set<string>();
    placements.forEach((p) => {
      if (foundWords.includes(p.word)) p.cells.forEach(([r, c]) => s.add(`${r}-${c}`));
    });
    return s;
  }, [foundWords, placements]);

  const handleCellClick = (r: number, c: number) => {
    if (!startCell) {
      setStartCell([r, c]);
      playMoveTick();
      return;
    }
    const [sr, sc] = startCell;
    setStartCell(null);
    if (sr === r && sc === c) return;

    const match = placements.find((p) => {
      if (foundWords.includes(p.word)) return false;
      const first = p.cells[0];
      const last = p.cells[p.cells.length - 1];
      return (
        (first[0] === sr && first[1] === sc && last[0] === r && last[1] === c) ||
        (last[0] === sr && last[1] === sc && first[0] === r && first[1] === c)
      );
    });

    if (match) {
      const nextFound = [...foundWords, match.word];
      setFoundWords(nextFound);
      setHintText(null);
      playScoreChime();
      if (nextFound.length === placements.length) {
        playWinFanfare();
        onGameOver(Math.max(250, 750 - hintTier * 50));
      }
    }
  };

  const triggerHint = () => {
    const target = placements.find((p) => !foundWords.includes(p.word));
    if (!target) return;
    const nextTier = (hintTier % 4) + 1;
    setHintTier((t) => t + 1);
    const [r0, c0] = target.cells[0];
    if (nextTier === 1) setHintText(`Hint: Look for "${target.word}" starting with "${target.word[0]}".`);
    else if (nextTier === 2) setHintText(`Orientation: "${target.word}" runs ${target.dir}.`);
    else if (nextTier === 3) setHintText(`Column Clue: "${target.word}" starts in Column ${c0 + 1}.`);
    else setHintText(`Exact Start: Row ${r0 + 1}, Column ${c0 + 1} for "${target.word}".`);
  };

  const reset = () => {
    const nextIdx = (bankIdx + 1) % SEARCH_BANK.length;
    setBankIdx(nextIdx);
    setPuzzle(buildWordSearch(SEARCH_BANK[nextIdx]));
    setFoundWords([]);
    setStartCell(null);
    setHintTier(0);
    setHintText(null);
  };

  return (
    <div className="flex flex-col items-center gap-3 w-full max-w-md">
      <div className="flex items-center justify-between w-full text-xs sm:text-sm font-semibold">
        <span>Found: {foundWords.length}/{placements.length}</span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={triggerHint}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-500/15 text-amber-700 dark:text-amber-300 text-xs font-semibold hover:bg-amber-500/25"
          >
            <Lightbulb className="w-3.5 h-3.5" />
            Hint
          </button>
          <button
            type="button"
            onClick={reset}
            className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold"
          >
            New Grid
          </button>
        </div>
      </div>

      {hintText && (
        <p className="w-full text-xs font-medium text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 rounded-lg px-3 py-2">
          {hintText}
        </p>
      )}

      <div className="grid grid-cols-10 gap-1 p-2 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        {grid.map((row, r) =>
          row.map((ch, c) => {
            const isStart = startCell?.[0] === r && startCell?.[1] === c;
            const isFound = foundCellSet.has(`${r}-${c}`);
            return (
              <button
                key={`${r}-${c}`}
                type="button"
                onClick={() => handleCellClick(r, c)}
                className={`w-7 h-7 sm:w-9 sm:h-9 rounded font-mono text-sm sm:text-base font-bold flex items-center justify-center transition-colors ${
                  isStart
                    ? 'bg-blue-600 text-white'
                    : isFound
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 hover:bg-blue-50 dark:hover:bg-slate-700'
                }`}
              >
                {ch}
              </button>
            );
          })
        )}
      </div>

      <div className="flex flex-wrap justify-center gap-3 text-xs font-semibold">
        {placements.map((p) => (
          <span
            key={p.word}
            className={foundWords.includes(p.word) ? 'line-through text-emerald-600 dark:text-emerald-400' : 'text-slate-700 dark:text-slate-300'}
          >
            {p.word}
          </span>
        ))}
      </div>
    </div>
  );
};
