import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Flag, RotateCw, RotateCcw } from 'lucide-react';
import { playGameOverSound, playMoveTick, playScoreChime, playWinFanfare } from '../lib/sound';
import { GameComponentProps } from './types';

// 7. 2048 MERGE
export const Game2048: React.FC<GameComponentProps> = ({ onGameOver }) => {
  const spawnTile = (board: number[][]) => {
    const empty: [number, number][] = [];
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        if (board[r][c] === 0) empty.push([r, c]);
      }
    }
    if (empty.length === 0) return board;
    const [r, c] = empty[Math.floor(Math.random() * empty.length)];
    const copy = board.map((row) => [...row]);
    copy[r][c] = Math.random() < 0.9 ? 2 : 4;
    return copy;
  };

  const initBoard = () => {
    let b = Array.from({ length: 4 }, () => [0, 0, 0, 0]);
    b = spawnTile(b);
    b = spawnTile(b);
    return b;
  };

  const [board, setBoard] = useState<number[][]>(() => initBoard());
  const [score, setScore] = useState(0);
  const [over, setOver] = useState(false);
  const touchRef = useRef<{ x: number; y: number } | null>(null);

  const canMove = (b: number[][]) => {
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        if (b[r][c] === 0) return true;
        if (r < 3 && b[r][c] === b[r + 1][c]) return true;
        if (c < 3 && b[r][c] === b[r][c + 1]) return true;
      }
    }
    return false;
  };

  const slideRow = (row: number[]) => {
    const vals = row.filter((v) => v !== 0);
    let gained = 0;
    const merged: number[] = [];
    for (let i = 0; i < vals.length; i++) {
      if (i + 1 < vals.length && vals[i] === vals[i + 1]) {
        const doubled = vals[i] * 2;
        merged.push(doubled);
        gained += doubled;
        i++;
      } else {
        merged.push(vals[i]);
      }
    }
    while (merged.length < 4) merged.push(0);
    return { merged, gained };
  };

  const move = useCallback(
    (dir: 'left' | 'right' | 'up' | 'down') => {
      if (over) return;
      let changed = false;
      let totalGain = 0;
      let next = board.map((r) => [...r]);

      const rotateCW = (m: number[][]) => m[0].map((_, idx) => m.map((row) => row[idx]).reverse());
      const rotations = dir === 'left' ? 0 : dir === 'down' ? 1 : dir === 'right' ? 2 : 3;
      for (let i = 0; i < rotations; i++) next = rotateCW(next);

      next = next.map((row) => {
        const { merged, gained } = slideRow(row);
        if (merged.some((v, i) => v !== row[i])) changed = true;
        totalGain += gained;
        return merged;
      });

      for (let i = 0; i < (4 - rotations) % 4; i++) next = rotateCW(next);

      if (!changed) return;
      const withNew = spawnTile(next);
      const nextScore = score + totalGain;
      setBoard(withNew);
      setScore(nextScore);
      if (totalGain > 0) playScoreChime();
      else playMoveTick();

      if (!canMove(withNew)) {
        setOver(true);
        playGameOverSound();
        onGameOver(nextScore);
      }
    },
    [board, onGameOver, over, score]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
        e.preventDefault();
      }
      if (e.key === 'ArrowLeft' || e.key === 'a') move('left');
      if (e.key === 'ArrowRight' || e.key === 'd') move('right');
      if (e.key === 'ArrowUp' || e.key === 'w') move('up');
      if (e.key === 'ArrowDown' || e.key === 's') move('down');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [move]);

  const tileStyle = (val: number) => {
    if (val === 0) return 'bg-slate-200 dark:bg-slate-800 text-transparent';
    if (val === 2) return 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100';
    if (val === 4) return 'bg-amber-50 dark:bg-slate-600 text-slate-900 dark:text-white';
    if (val <= 16) return 'bg-amber-200 dark:bg-amber-700 text-slate-900 dark:text-white';
    if (val <= 64) return 'bg-amber-400 dark:bg-amber-600 text-slate-950 dark:text-white';
    if (val <= 256) return 'bg-blue-500 text-white';
    return 'bg-blue-700 text-white';
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-center justify-between w-full max-w-xs">
        <span className="text-sm font-semibold tabular-nums">
          Score: <span className="font-mono text-blue-600 dark:text-blue-400">{score}</span>
        </span>
        <button
          type="button"
          onClick={() => {
            if (score > 0 && !over) onGameOver(score);
            setBoard(initBoard());
            setScore(0);
            setOver(false);
          }}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          New Board
        </button>
      </div>

      <div
        className="relative grid grid-cols-4 gap-2.5 p-3 rounded-xl bg-slate-300 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 touch-none"
        onTouchStart={(e) => (touchRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY })}
        onTouchEnd={(e) => {
          if (!touchRef.current) return;
          const dx = e.changedTouches[0].clientX - touchRef.current.x;
          const dy = e.changedTouches[0].clientY - touchRef.current.y;
          if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 22) move(dx > 0 ? 'right' : 'left');
          else if (Math.abs(dy) > 22) move(dy > 0 ? 'down' : 'up');
          touchRef.current = null;
        }}
      >
        {board.flat().map((val, idx) => (
          <div
            key={idx}
            className={`w-16 h-16 sm:w-20 sm:h-20 rounded-lg flex items-center justify-center font-mono font-bold text-lg sm:text-xl transition-transform duration-100 ${tileStyle(val)}`}
          >
            {val > 0 ? val : ''}
          </div>
        ))}
        {over && (
          <div className="absolute inset-0 bg-slate-950/75 rounded-xl flex flex-col items-center justify-center text-white p-4">
            <p className="text-lg font-bold">No Moves Left</p>
            <p className="text-sm text-slate-300 mt-1">Final Score: {score}</p>
            <button
              type="button"
              onClick={() => {
                setBoard(initBoard());
                setScore(0);
                setOver(false);
              }}
              className="mt-3 px-4 py-2 rounded-lg bg-blue-600 text-sm font-semibold hover:bg-blue-700"
            >
              Play Again
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-3 gap-2 sm:hidden">
        <div />
        <button type="button" onClick={() => move('up')} className="w-12 h-11 rounded-lg bg-slate-200 dark:bg-slate-800 flex items-center justify-center"><ArrowUp className="w-4 h-4" /></button>
        <div />
        <button type="button" onClick={() => move('left')} className="w-12 h-11 rounded-lg bg-slate-200 dark:bg-slate-800 flex items-center justify-center"><ArrowLeft className="w-4 h-4" /></button>
        <button type="button" onClick={() => move('down')} className="w-12 h-11 rounded-lg bg-slate-200 dark:bg-slate-800 flex items-center justify-center"><ArrowDown className="w-4 h-4" /></button>
        <button type="button" onClick={() => move('right')} className="w-12 h-11 rounded-lg bg-slate-200 dark:bg-slate-800 flex items-center justify-center"><ArrowRight className="w-4 h-4" /></button>
      </div>
    </div>
  );
};

// 8. MINESWEEPER
interface MineCell {
  mine: boolean;
  revealed: boolean;
  flagged: boolean;
  adj: number;
}

export const MinesweeperGame: React.FC<GameComponentProps> = ({ onGameOver }) => {
  const SIZE = 9;
  const MINES = 10;

  const createEmpty = (): MineCell[][] =>
    Array.from({ length: SIZE }, () =>
      Array.from({ length: SIZE }, () => ({ mine: false, revealed: false, flagged: false, adj: 0 }))
    );

  const [grid, setGrid] = useState<MineCell[][]>(() => createEmpty());
  const [initialized, setInitialized] = useState(false);
  const [flagMode, setFlagMode] = useState(false);
  const [status, setStatus] = useState<'PLAYING' | 'WON' | 'LOST'>('PLAYING');
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (!initialized || status !== 'PLAYING') return;
    const t = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [initialized, status]);

  const populateMines = (safeR: number, safeC: number, base: MineCell[][]) => {
    const copy = base.map((r) => r.map((c) => ({ ...c })));
    let placed = 0;
    while (placed < MINES) {
      const r = Math.floor(Math.random() * SIZE);
      const c = Math.floor(Math.random() * SIZE);
      if (copy[r][c].mine || (Math.abs(r - safeR) <= 1 && Math.abs(c - safeC) <= 1)) continue;
      copy[r][c].mine = true;
      placed++;
    }
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        if (copy[r][c].mine) continue;
        let count = 0;
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const nr = r + dr;
            const nc = c + dc;
            if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE && copy[nr][nc].mine) count++;
          }
        }
        copy[r][c].adj = count;
      }
    }
    return copy;
  };

  const revealFlood = (board: MineCell[][], r: number, c: number) => {
    const stack = [[r, c]];
    while (stack.length) {
      const [cr, cc] = stack.pop()!;
      const cell = board[cr][cc];
      if (cell.revealed || cell.flagged) continue;
      cell.revealed = true;
      if (cell.adj === 0 && !cell.mine) {
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const nr = cr + dr;
            const nc = cc + dc;
            if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE && !board[nr][nc].revealed) {
              stack.push([nr, nc]);
            }
          }
        }
      }
    }
  };

  const handleCellClick = (r: number, c: number, forceFlag = false) => {
    if (status !== 'PLAYING') return;
    let working = grid.map((row) => row.map((cell) => ({ ...cell })));

    if ((flagMode || forceFlag) && initialized) {
      if (!working[r][c].revealed) {
        working[r][c].flagged = !working[r][c].flagged;
        playMoveTick();
        setGrid(working);
      }
      return;
    }

    if (!initialized) {
      working = populateMines(r, c, working);
      setInitialized(true);
    }

    const target = working[r][c];
    if (target.flagged || target.revealed) return;

    if (target.mine) {
      working.forEach((row) => row.forEach((cell) => { if (cell.mine) cell.revealed = true; }));
      setGrid(working);
      setStatus('LOST');
      playGameOverSound();
      const safeRevealed = working.flat().filter((cell) => cell.revealed && !cell.mine).length;
      onGameOver(safeRevealed * 5);
      return;
    }

    revealFlood(working, r, c);
    setGrid(working);
    playMoveTick();

    const hiddenSafe = working.flat().filter((cell) => !cell.mine && !cell.revealed).length;
    if (hiddenSafe === 0) {
      setStatus('WON');
      playWinFanfare();
      const finalScore = Math.max(200, 900 - seconds * 4);
      onGameOver(finalScore);
    }
  };

  const reset = () => {
    setGrid(createEmpty());
    setInitialized(false);
    setStatus('PLAYING');
    setSeconds(0);
  };

  const flagsUsed = grid.flat().filter((c) => c.flagged).length;

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex flex-wrap items-center justify-between w-full max-w-sm gap-2 text-sm font-semibold tabular-nums">
        <span>Mines: <span className="font-mono text-amber-600 dark:text-amber-400">{MINES - flagsUsed}</span></span>
        <span>Time: <span className="font-mono">{seconds}s</span></span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFlagMode((f) => !f)}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
              flagMode
                ? 'bg-amber-600 text-white border-amber-600'
                : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
            }`}
          >
            <Flag className="w-3.5 h-3.5" />
            {flagMode ? 'Flag On' : 'Reveal'}
          </button>
          <button
            type="button"
            onClick={reset}
            className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Reset
          </button>
        </div>
      </div>

      <div className="grid grid-cols-9 gap-1 p-2 rounded-xl bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700">
        {grid.map((row, r) =>
          row.map((cell, c) => (
            <button
              key={`${r}-${c}`}
              type="button"
              onClick={() => handleCellClick(r, c)}
              onContextMenu={(e) => {
                e.preventDefault();
                handleCellClick(r, c, true);
              }}
              className={`w-8 h-8 sm:w-9 sm:h-9 rounded text-xs sm:text-sm font-mono font-bold flex items-center justify-center transition-colors ${
                cell.revealed
                  ? cell.mine
                    ? 'bg-red-600 text-white'
                    : 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100'
                  : cell.flagged
                  ? 'bg-amber-500 text-white'
                  : 'bg-slate-300 dark:bg-slate-700 hover:bg-slate-400/70 dark:hover:bg-slate-600'
              }`}
            >
              {cell.revealed ? (cell.mine ? '*' : cell.adj > 0 ? cell.adj : '') : cell.flagged ? 'F' : ''}
            </button>
          ))
        )}
      </div>
      {status !== 'PLAYING' && (
        <p className={`text-sm font-semibold ${status === 'WON' ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
          {status === 'WON' ? `Cleared! Score: ${Math.max(200, 900 - seconds * 4)}` : 'Mine triggered — try again!'}
        </p>
      )}
    </div>
  );
};

// 9. TETROMINO STACK (TETRIS)
const TETROMINOES = [
  { shape: [[1, 1, 1, 1]], color: '#0EA5E9' },
  { shape: [[1, 1], [1, 1]], color: '#D97706' },
  { shape: [[0, 1, 0], [1, 1, 1]], color: '#6366F1' },
  { shape: [[1, 0, 0], [1, 1, 1]], color: '#2563EB' },
  { shape: [[0, 0, 1], [1, 1, 1]], color: '#F59E0B' },
  { shape: [[0, 1, 1], [1, 1, 0]], color: '#059669' },
  { shape: [[1, 1, 0], [0, 1, 1]], color: '#DC2626' },
];

export const TetrisGame: React.FC<GameComponentProps> = ({ onGameOver }) => {
  const COLS = 10;
  const ROWS = 18;
  const [status, setStatus] = useState<'IDLE' | 'PLAYING' | 'OVER'>('IDLE');
  const [score, setScore] = useState(0);
  const [lines, setLines] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const stateRef = useRef({
    board: Array.from({ length: ROWS }, () => Array(COLS).fill('')),
    piece: { x: 3, y: 0, shape: TETROMINOES[0].shape, color: TETROMINOES[0].color },
    score: 0,
    lines: 0,
  });

  const spawnPiece = () => {
    const t = TETROMINOES[Math.floor(Math.random() * TETROMINOES.length)];
    return {
      x: Math.floor((COLS - t.shape[0].length) / 2),
      y: 0,
      shape: t.shape.map((r) => [...r]),
      color: t.color,
    };
  };

  const collides = (board: string[][], piece: { x: number; y: number; shape: number[][] }) => {
    for (let r = 0; r < piece.shape.length; r++) {
      for (let c = 0; c < piece.shape[r].length; c++) {
        if (!piece.shape[r][c]) continue;
        const nx = piece.x + c;
        const ny = piece.y + r;
        if (nx < 0 || nx >= COLS || ny >= ROWS) return true;
        if (ny >= 0 && board[ny][nx]) return true;
      }
    }
    return false;
  };

  const drawBoard = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const cell = 20;
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const { board, piece } = stateRef.current;
    board.forEach((row, r) =>
      row.forEach((col, c) => {
        if (col) {
          ctx.fillStyle = col;
          ctx.fillRect(c * cell + 1, r * cell + 1, cell - 2, cell - 2);
        }
      })
    );

    if (status === 'PLAYING') {
      piece.shape.forEach((row, r) =>
        row.forEach((v, c) => {
          if (v) {
            ctx.fillStyle = piece.color;
            ctx.fillRect((piece.x + c) * cell + 1, (piece.y + r) * cell + 1, cell - 2, cell - 2);
          }
        })
      );
    }
  }, [status]);

  const lockAndClear = useCallback(() => {
    const st = stateRef.current;
    st.piece.shape.forEach((row, r) =>
      row.forEach((v, c) => {
        if (v && st.piece.y + r >= 0) {
          st.board[st.piece.y + r][st.piece.x + c] = st.piece.color;
        }
      })
    );

    let cleared = 0;
    st.board = st.board.filter((row) => {
      if (row.every((cell) => cell !== '')) {
        cleared++;
        return false;
      }
      return true;
    });
    while (st.board.length < ROWS) st.board.unshift(Array(COLS).fill(''));

    if (cleared > 0) {
      const pts = [0, 100, 300, 500, 800][cleared] || 800;
      st.score += pts;
      st.lines += cleared;
      setScore(st.score);
      setLines(st.lines);
      playScoreChime();
    } else {
      st.score += 10;
      setScore(st.score);
      playMoveTick();
    }

    const next = spawnPiece();
    if (collides(st.board, next)) {
      setStatus('OVER');
      playGameOverSound();
      onGameOver(st.score);
    } else {
      st.piece = next;
    }
  }, [onGameOver]);

  const stepDown = useCallback(() => {
    const st = stateRef.current;
    const candidate = { ...st.piece, y: st.piece.y + 1 };
    if (!collides(st.board, candidate)) {
      st.piece = candidate;
    } else {
      lockAndClear();
    }
    drawBoard();
  }, [drawBoard, lockAndClear]);

  const moveX = useCallback(
    (dx: number) => {
      if (status !== 'PLAYING') return;
      const st = stateRef.current;
      const candidate = { ...st.piece, x: st.piece.x + dx };
      if (!collides(st.board, candidate)) {
        st.piece = candidate;
        drawBoard();
      }
    },
    [drawBoard, status]
  );

  const rotatePiece = useCallback(() => {
    if (status !== 'PLAYING') return;
    const st = stateRef.current;
    const rotated = st.piece.shape[0].map((_, i) => st.piece.shape.map((r) => r[i]).reverse());
    const candidate = { ...st.piece, shape: rotated };
    if (!collides(st.board, candidate)) {
      st.piece = candidate;
      playMoveTick();
      drawBoard();
    }
  }, [drawBoard, status]);

  const hardDrop = useCallback(() => {
    if (status !== 'PLAYING') return;
    const st = stateRef.current;
    while (!collides(st.board, { ...st.piece, y: st.piece.y + 1 })) {
      st.piece.y += 1;
    }
    lockAndClear();
    drawBoard();
  }, [drawBoard, lockAndClear, status]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (status !== 'PLAYING') return;
      if (['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp', ' '].includes(e.key)) e.preventDefault();
      if (e.key === 'ArrowLeft') moveX(-1);
      if (e.key === 'ArrowRight') moveX(1);
      if (e.key === 'ArrowUp') rotatePiece();
      if (e.key === 'ArrowDown') stepDown();
      if (e.key === ' ') hardDrop();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [hardDrop, moveX, rotatePiece, status, stepDown]);

  useEffect(() => {
    drawBoard();
    if (status !== 'PLAYING') return;
    const ms = Math.max(180, 520 - Math.floor(lines / 4) * 35);
    const id = window.setInterval(stepDown, ms);
    return () => window.clearInterval(id);
  }, [drawBoard, lines, status, stepDown]);

  const start = () => {
    stateRef.current = {
      board: Array.from({ length: ROWS }, () => Array(COLS).fill('')),
      piece: spawnPiece(),
      score: 0,
      lines: 0,
    };
    setScore(0);
    setLines(0);
    setStatus('PLAYING');
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex items-center justify-between w-full max-w-[240px] text-sm font-semibold tabular-nums">
        <span>Score: <span className="font-mono text-blue-600 dark:text-blue-400">{score}</span></span>
        <span>Lines: <span className="font-mono text-amber-600 dark:text-amber-400">{lines}</span></span>
      </div>
      <div className="relative rounded-xl overflow-hidden border border-slate-300 dark:border-slate-700">
        <canvas ref={canvasRef} width={200} height={360} className="block" />
        {status !== 'PLAYING' && (
          <div className="absolute inset-0 bg-slate-950/75 flex flex-col items-center justify-center p-4 text-center">
            <h4 className="text-lg font-bold text-white">
              {status === 'OVER' ? `Score: ${score}` : 'Tetromino Stack'}
            </h4>
            <button
              type="button"
              onClick={start}
              className="mt-3 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700"
            >
              {status === 'OVER' ? 'Play Again' : 'Start Game'}
            </button>
          </div>
        )}
      </div>
      <div className="flex items-center gap-2">
        <button type="button" onClick={() => moveX(-1)} className="px-3.5 py-2.5 rounded-lg bg-slate-200 dark:bg-slate-800 text-xs font-semibold">Left</button>
        <button type="button" onClick={rotatePiece} className="px-3.5 py-2.5 rounded-lg bg-slate-200 dark:bg-slate-800 text-xs font-semibold inline-flex items-center gap-1"><RotateCw className="w-3.5 h-3.5" />Rotate</button>
        <button type="button" onClick={hardDrop} className="px-3.5 py-2.5 rounded-lg bg-blue-600 text-white text-xs font-semibold">Drop</button>
        <button type="button" onClick={() => moveX(1)} className="px-3.5 py-2.5 rounded-lg bg-slate-200 dark:bg-slate-800 text-xs font-semibold">Right</button>
      </div>
    </div>
  );
};

// 10. SUDOKU 9x9
const SUDOKU_BASE = [
  [5, 3, 4, 6, 7, 8, 9, 1, 2],
  [6, 7, 2, 1, 9, 5, 3, 4, 8],
  [1, 9, 8, 3, 4, 2, 5, 6, 7],
  [8, 5, 9, 7, 6, 1, 4, 2, 3],
  [4, 2, 6, 8, 5, 3, 7, 9, 1],
  [7, 1, 3, 9, 2, 4, 8, 5, 6],
  [9, 6, 1, 5, 3, 7, 2, 8, 4],
  [2, 8, 7, 4, 1, 9, 6, 3, 5],
  [3, 4, 5, 2, 8, 6, 1, 7, 9],
];

function generateSudokuPuzzle() {
  const digits = [1, 2, 3, 4, 5, 6, 7, 8, 9].sort(() => Math.random() - 0.5);
  const solution = SUDOKU_BASE.map((row) => row.map((v) => digits[v - 1]));
  const puzzle = solution.map((row) => row.map((v) => (Math.random() < 0.48 ? v : 0)));
  return { solution, puzzle };
}

export const SudokuGame: React.FC<GameComponentProps> = ({ onGameOver }) => {
  const [{ solution, puzzle }, setGame] = useState(() => generateSudokuPuzzle());
  const [board, setBoard] = useState<number[][]>(() => puzzle.map((r) => [...r]));
  const [selected, setSelected] = useState<[number, number] | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [won, setWon] = useState(false);

  const placeNumber = (num: number) => {
    if (!selected || won) return;
    const [r, c] = selected;
    if (puzzle[r][c] !== 0) return;

    const next = board.map((row) => [...row]);
    next[r][c] = num;
    setBoard(next);

    if (num !== 0 && num !== solution[r][c]) {
      setMistakes((m) => m + 1);
      playGameOverSound();
    } else if (num !== 0) {
      playMoveTick();
    }

    const complete = next.every((row, ri) => row.every((val, ci) => val === solution[ri][ci]));
    if (complete) {
      setWon(true);
      playWinFanfare();
      onGameOver(Math.max(300, 1000 - mistakes * 60));
    }
  };

  const reset = () => {
    const next = generateSudokuPuzzle();
    setGame(next);
    setBoard(next.puzzle.map((r) => [...r]));
    setSelected(null);
    setMistakes(0);
    setWon(false);
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex items-center justify-between w-full max-w-sm text-sm font-semibold tabular-nums">
        <span>Mistakes: <span className="font-mono text-amber-600 dark:text-amber-400">{mistakes}</span></span>
        <button type="button" onClick={reset} className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800">
          New Puzzle
        </button>
      </div>

      <div className="grid grid-cols-9 border-2 border-slate-700 dark:border-slate-500 rounded-lg overflow-hidden bg-white dark:bg-slate-900">
        {board.map((row, r) =>
          row.map((val, c) => {
            const isGiven = puzzle[r][c] !== 0;
            const isSelected = selected?.[0] === r && selected?.[1] === c;
            const isConflict = val !== 0 && val !== solution[r][c];
            return (
              <button
                key={`${r}-${c}`}
                type="button"
                onClick={() => setSelected([r, c])}
                className={`w-8 h-8 sm:w-9 sm:h-9 text-sm font-mono font-semibold flex items-center justify-center border border-slate-200 dark:border-slate-800 ${
                  c % 3 === 2 && c < 8 ? 'border-r-2 border-r-slate-500 dark:border-r-slate-500' : ''
                } ${r % 3 === 2 && r < 8 ? 'border-b-2 border-b-slate-500 dark:border-b-slate-500' : ''} ${
                  isSelected
                    ? 'bg-blue-600 text-white'
                    : isConflict
                    ? 'bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-300'
                    : isGiven
                    ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-bold'
                    : 'text-blue-600 dark:text-blue-400'
                }`}
              >
                {val > 0 ? val : ''}
              </button>
            );
          })
        )}
      </div>

      <div className="flex flex-wrap justify-center gap-1.5 max-w-sm">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => placeNumber(n)}
            className="w-9 h-10 rounded-lg bg-slate-200 dark:bg-slate-800 hover:bg-blue-600 hover:text-white font-mono font-bold text-sm transition-colors"
          >
            {n}
          </button>
        ))}
        <button
          type="button"
          onClick={() => placeNumber(0)}
          className="px-3 h-10 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold"
        >
          Clear
        </button>
      </div>

      {won && (
        <p className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
          Solved! Score: {Math.max(300, 1000 - mistakes * 60)}
        </p>
      )}
    </div>
  );
};

// 11. LIGHTS OUT
export const LightsOutGame: React.FC<GameComponentProps> = ({ onGameOver }) => {
  const toggleAt = (grid: boolean[][], r: number, c: number) => {
    const next = grid.map((row) => [...row]);
    const dirs = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]];
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < 5 && nc >= 0 && nc < 5) next[nr][nc] = !next[nr][nc];
    }
    return next;
  };

  const makePuzzle = () => {
    let g = Array.from({ length: 5 }, () => Array(5).fill(false));
    for (let i = 0; i < 8; i++) {
      g = toggleAt(g, Math.floor(Math.random() * 5), Math.floor(Math.random() * 5));
    }
    if (g.flat().every((v) => !v)) g = toggleAt(g, 2, 2);
    return g;
  };

  const [grid, setGrid] = useState<boolean[][]>(() => makePuzzle());
  const [moves, setMoves] = useState(0);
  const [solved, setSolved] = useState(false);

  const handlePress = (r: number, c: number) => {
    if (solved) return;
    const next = toggleAt(grid, r, c);
    const nextMoves = moves + 1;
    setGrid(next);
    setMoves(nextMoves);
    playMoveTick();

    if (next.flat().every((v) => !v)) {
      setSolved(true);
      playWinFanfare();
      onGameOver(Math.max(150, 650 - nextMoves * 15));
    }
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-center justify-between w-full max-w-xs text-sm font-semibold tabular-nums">
        <span>Moves: <span className="font-mono text-blue-600 dark:text-blue-400">{moves}</span></span>
        <button
          type="button"
          onClick={() => {
            setGrid(makePuzzle());
            setMoves(0);
            setSolved(false);
          }}
          className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          New Circuit
        </button>
      </div>
      <div className="grid grid-cols-5 gap-2 p-3 rounded-xl bg-slate-200 dark:bg-slate-900 border border-slate-300 dark:border-slate-700">
        {grid.map((row, r) =>
          row.map((lit, c) => (
            <button
              key={`${r}-${c}`}
              type="button"
              onClick={() => handlePress(r, c)}
              className={`w-12 h-12 sm:w-14 sm:h-14 rounded-lg transition-colors ${
                lit
                  ? 'bg-amber-500 shadow-sm ring-2 ring-amber-300 dark:ring-amber-600'
                  : 'bg-slate-300 dark:bg-slate-800 hover:bg-slate-400/50 dark:hover:bg-slate-700'
              }`}
              aria-label={`Row ${r + 1} Col ${c + 1} ${lit ? 'on' : 'off'}`}
            />
          ))
        )}
      </div>
      {solved && (
        <p className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
          Circuit Cleared! Score: {Math.max(150, 650 - moves * 15)}
        </p>
      )}
    </div>
  );
};

// 12. SLIDING 15 PUZZLE
function createSolvable15(): number[] {
  const arr = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 0];
  let empty = 15;
  for (let i = 0; i < 120; i++) {
    const r = Math.floor(empty / 4);
    const c = empty % 4;
    const neighbors: number[] = [];
    if (r > 0) neighbors.push(empty - 4);
    if (r < 3) neighbors.push(empty + 4);
    if (c > 0) neighbors.push(empty - 1);
    if (c < 3) neighbors.push(empty + 1);
    const pick = neighbors[Math.floor(Math.random() * neighbors.length)];
    [arr[empty], arr[pick]] = [arr[pick], arr[empty]];
    empty = pick;
  }
  return arr;
}

export const Sliding15Game: React.FC<GameComponentProps> = ({ onGameOver }) => {
  const [tiles, setTiles] = useState<number[]>(() => createSolvable15());
  const [moves, setMoves] = useState(0);
  const [solved, setSolved] = useState(false);

  const clickTile = (idx: number) => {
    if (solved) return;
    const empty = tiles.indexOf(0);
    const r1 = Math.floor(idx / 4);
    const c1 = idx % 4;
    const r2 = Math.floor(empty / 4);
    const c2 = empty % 4;
    if (Math.abs(r1 - r2) + Math.abs(c1 - c2) !== 1) return;

    const next = [...tiles];
    [next[idx], next[empty]] = [next[empty], next[idx]];
    const nextMoves = moves + 1;
    setTiles(next);
    setMoves(nextMoves);
    playMoveTick();

    const isDone = next.slice(0, 15).every((v, i) => v === i + 1);
    if (isDone) {
      setSolved(true);
      playWinFanfare();
      onGameOver(Math.max(200, 800 - nextMoves * 4));
    }
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-center justify-between w-full max-w-xs text-sm font-semibold tabular-nums">
        <span>Moves: <span className="font-mono text-blue-600 dark:text-blue-400">{moves}</span></span>
        <button
          type="button"
          onClick={() => {
            setTiles(createSolvable15());
            setMoves(0);
            setSolved(false);
          }}
          className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          Shuffle
        </button>
      </div>
      <div className="grid grid-cols-4 gap-2 p-3 rounded-xl bg-slate-200 dark:bg-slate-900 border border-slate-300 dark:border-slate-700">
        {tiles.map((v, idx) => (
          <button
            key={idx}
            type="button"
            disabled={v === 0}
            onClick={() => clickTile(idx)}
            className={`w-16 h-16 rounded-lg font-mono text-lg font-bold flex items-center justify-center transition-colors ${
              v === 0
                ? 'bg-transparent cursor-default'
                : v === idx + 1
                ? 'bg-blue-600 text-white'
                : 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'
            }`}
          >
            {v > 0 ? v : ''}
          </button>
        ))}
      </div>
      {solved && (
        <p className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
          Restored! Score: {Math.max(200, 800 - moves * 4)}
        </p>
      )}
    </div>
  );
};
