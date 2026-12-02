import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Play, RotateCcw } from 'lucide-react';
import { playGameOverSound, playMoveTick, playScoreChime } from '../lib/sound';
import { GameComponentProps } from './types';

// 1. NEON SNAKE
export const NeonSnakeGame: React.FC<GameComponentProps> = ({ onGameOver }) => {
  const GRID = 18;
  const [status, setStatus] = useState<'IDLE' | 'PLAYING' | 'OVER'>('IDLE');
  const [score, setScore] = useState(0);
  const [wrapWalls, setWrapWalls] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dirRef = useRef<{ x: number; y: number }>({ x: 1, y: 0 });
  const nextDirRef = useRef<{ x: number; y: number }>({ x: 1, y: 0 });
  const snakeRef = useRef<{ x: number; y: number }[]>([
    { x: 8, y: 9 },
    { x: 7, y: 9 },
    { x: 6, y: 9 },
  ]);
  const foodRef = useRef<{ x: number; y: number }>({ x: 13, y: 9 });
  const scoreRef = useRef(0);
  const statusRef = useRef<'IDLE' | 'PLAYING' | 'OVER'>('IDLE');
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const spawnFood = useCallback((snake: { x: number; y: number }[]) => {
    let pt = { x: 0, y: 0 };
    do {
      pt = { x: Math.floor(Math.random() * GRID), y: Math.floor(Math.random() * GRID) };
    } while (snake.some((s) => s.x === pt.x && s.y === pt.y));
    return pt;
  }, []);

  const startGame = useCallback(() => {
    const initSnake = [
      { x: 8, y: 9 },
      { x: 7, y: 9 },
      { x: 6, y: 9 },
    ];
    snakeRef.current = initSnake;
    dirRef.current = { x: 1, y: 0 };
    nextDirRef.current = { x: 1, y: 0 };
    foodRef.current = spawnFood(initSnake);
    scoreRef.current = 0;
    setScore(0);
    statusRef.current = 'PLAYING';
    setStatus('PLAYING');
  }, [spawnFood]);

  const setDirection = useCallback((nx: number, ny: number) => {
    const cur = dirRef.current;
    if (cur.x + nx === 0 && cur.y + ny === 0) return;
    nextDirRef.current = { x: nx, y: ny };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (statusRef.current !== 'PLAYING') return;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
      }
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') setDirection(0, -1);
      else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') setDirection(0, 1);
      else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') setDirection(-1, 0);
      else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') setDirection(1, 0);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setDirection]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const draw = () => {
      const size = canvas.width;
      const cell = size / GRID;
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(0, 0, size, size);

      ctx.strokeStyle = 'rgba(148,163,184,0.08)';
      ctx.lineWidth = 1;
      for (let i = 1; i < GRID; i++) {
        ctx.beginPath();
        ctx.moveTo(i * cell, 0);
        ctx.lineTo(i * cell, size);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i * cell);
        ctx.lineTo(size, i * cell);
        ctx.stroke();
      }

      // Food
      const f = foodRef.current;
      ctx.fillStyle = '#D97706';
      ctx.beginPath();
      ctx.arc(f.x * cell + cell / 2, f.y * cell + cell / 2, cell * 0.36, 0, Math.PI * 2);
      ctx.fill();

      // Snake
      snakeRef.current.forEach((seg, idx) => {
        ctx.fillStyle = idx === 0 ? '#60A5FA' : '#2563EB';
        ctx.fillRect(seg.x * cell + 2, seg.y * cell + 2, cell - 4, cell - 4);
      });
    };

    draw();

    if (status !== 'PLAYING') return;

    const tickMs = Math.max(70, 130 - Math.floor(scoreRef.current / 30) * 5);
    const timer = window.setInterval(() => {
      dirRef.current = nextDirRef.current;
      const head = snakeRef.current[0];
      let nx = head.x + dirRef.current.x;
      let ny = head.y + dirRef.current.y;

      if (wrapWalls) {
        nx = (nx + GRID) % GRID;
        ny = (ny + GRID) % GRID;
      } else if (nx < 0 || nx >= GRID || ny < 0 || ny >= GRID) {
        statusRef.current = 'OVER';
        setStatus('OVER');
        playGameOverSound();
        onGameOver(scoreRef.current);
        return;
      }

      if (snakeRef.current.some((s) => s.x === nx && s.y === ny)) {
        statusRef.current = 'OVER';
        setStatus('OVER');
        playGameOverSound();
        onGameOver(scoreRef.current);
        return;
      }

      const nextSnake = [{ x: nx, y: ny }, ...snakeRef.current];
      if (nx === foodRef.current.x && ny === foodRef.current.y) {
        scoreRef.current += 20;
        setScore(scoreRef.current);
        foodRef.current = spawnFood(nextSnake);
        playScoreChime();
      } else {
        nextSnake.pop();
      }
      snakeRef.current = nextSnake;
      draw();
    }, tickMs);

    return () => window.clearInterval(timer);
  }, [onGameOver, spawnFood, status, wrapWalls]);

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex flex-wrap items-center justify-between w-full max-w-md gap-3">
        <div className="text-sm font-semibold text-slate-700 dark:text-slate-200 tabular-nums">
          Score: <span className="font-mono text-blue-600 dark:text-blue-400">{score}</span>
        </div>
        <button
          type="button"
          onClick={() => setWrapWalls((w) => !w)}
          className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          Walls: {wrapWalls ? 'Wrap Around' : 'Solid'}
        </button>
      </div>

      <div
        className="relative rounded-xl overflow-hidden border border-slate-300 dark:border-slate-700 shadow-sm touch-none"
        onTouchStart={(e) => {
          const t = e.touches[0];
          touchStartRef.current = { x: t.clientX, y: t.clientY };
        }}
        onTouchEnd={(e) => {
          if (!touchStartRef.current || status !== 'PLAYING') return;
          const t = e.changedTouches[0];
          const dx = t.clientX - touchStartRef.current.x;
          const dy = t.clientY - touchStartRef.current.y;
          if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 20) {
            setDirection(dx > 0 ? 1 : -1, 0);
          } else if (Math.abs(dy) > 20) {
            setDirection(0, dy > 0 ? 1 : -1);
          }
          touchStartRef.current = null;
        }}
      >
        <canvas ref={canvasRef} width={360} height={360} className="w-[320px] sm:w-[360px] h-[320px] sm:h-[360px] block" />
        {status !== 'PLAYING' && (
          <div className="absolute inset-0 bg-slate-950/75 flex flex-col items-center justify-center p-6 text-center">
            <h4 className="text-xl font-bold text-white">
              {status === 'OVER' ? `Final Score: ${score}` : 'Neon Snake'}
            </h4>
            <p className="mt-1 text-xs text-slate-300">
              Eat amber orbs to grow. Avoid collisions.
            </p>
            <button
              type="button"
              onClick={startGame}
              className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors"
            >
              {status === 'OVER' ? <RotateCcw className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {status === 'OVER' ? 'Play Again' : 'Start Game'}
            </button>
          </div>
        )}
      </div>

      {/* Touch D-Pad */}
      <div className="grid grid-cols-3 gap-2 sm:hidden" aria-label="Directional controls">
        <div />
        <button
          type="button"
          onClick={() => setDirection(0, -1)}
          className="w-12 h-12 rounded-lg bg-slate-200 dark:bg-slate-800 flex items-center justify-center text-slate-800 dark:text-slate-100 active:bg-blue-600 active:text-white"
        >
          <ArrowUp className="w-5 h-5" />
        </button>
        <div />
        <button
          type="button"
          onClick={() => setDirection(-1, 0)}
          className="w-12 h-12 rounded-lg bg-slate-200 dark:bg-slate-800 flex items-center justify-center text-slate-800 dark:text-slate-100 active:bg-blue-600 active:text-white"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={() => setDirection(0, 1)}
          className="w-12 h-12 rounded-lg bg-slate-200 dark:bg-slate-800 flex items-center justify-center text-slate-800 dark:text-slate-100 active:bg-blue-600 active:text-white"
        >
          <ArrowDown className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={() => setDirection(1, 0)}
          className="w-12 h-12 rounded-lg bg-slate-200 dark:bg-slate-800 flex items-center justify-center text-slate-800 dark:text-slate-100 active:bg-blue-600 active:text-white"
        >
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

// 2. BRICK BREAKER
export const BrickBreakerGame: React.FC<GameComponentProps> = ({ onGameOver }) => {
  const [status, setStatus] = useState<'IDLE' | 'PLAYING' | 'OVER'>('IDLE');
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const keysRef = useRef<{ left: boolean; right: boolean }>({ left: false, right: false });
  const paddleXRef = useRef(155);

  const startGame = () => {
    setScore(0);
    setLives(3);
    setStatus('PLAYING');
  };

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') keysRef.current.left = true;
      if (e.key === 'ArrowRight' || e.key === 'd') keysRef.current.right = true;
    };
    const up = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') keysRef.current.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd') keysRef.current.right = false;
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    const paddleW = 78;
    const paddleH = 11;
    let ballX = W / 2;
    let ballY = H - 50;
    let dx = 3.1;
    let dy = -3.4;
    let curScore = 0;
    let curLives = 3;
    let level = 1;

    const buildBricks = () => {
      const rows = 5;
      const cols = 7;
      const arr: { x: number; y: number; w: number; h: number; hp: number }[] = [];
      const bw = 46;
      const bh = 16;
      const gap = 6;
      const offsetX = (W - (cols * bw + (cols - 1) * gap)) / 2;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          arr.push({
            x: offsetX + c * (bw + gap),
            y: 36 + r * (bh + gap),
            w: bw,
            h: bh,
            hp: r < 2 && level > 1 ? 2 : 1,
          });
        }
      }
      return arr;
    };

    let bricks = buildBricks();

    const drawStatic = () => {
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(0, 0, W, H);
      bricks.forEach((b, idx) => {
        if (b.hp <= 0) return;
        ctx.fillStyle = b.hp > 1 ? '#D97706' : idx % 2 === 0 ? '#2563EB' : '#0EA5E9';
        ctx.fillRect(b.x, b.y, b.w, b.h);
      });
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(paddleXRef.current, H - 24, paddleW, paddleH);
      ctx.beginPath();
      ctx.arc(ballX, ballY, 6.5, 0, Math.PI * 2);
      ctx.fillStyle = '#F59E0B';
      ctx.fill();
    };

    drawStatic();
    if (status !== 'PLAYING') return;

    let rafId = 0;
    const loop = () => {
      if (keysRef.current.left) paddleXRef.current = Math.max(6, paddleXRef.current - 5.5);
      if (keysRef.current.right) paddleXRef.current = Math.min(W - paddleW - 6, paddleXRef.current + 5.5);

      ballX += dx;
      ballY += dy;

      if (ballX < 7 || ballX > W - 7) {
        dx = -dx;
        playMoveTick();
      }
      if (ballY < 7) {
        dy = -dy;
        playMoveTick();
      }

      // Paddle bounce
      if (
        ballY >= H - 30 &&
        ballY <= H - 18 &&
        ballX >= paddleXRef.current - 4 &&
        ballX <= paddleXRef.current + paddleW + 4 &&
        dy > 0
      ) {
        const hit = (ballX - (paddleXRef.current + paddleW / 2)) / (paddleW / 2);
        dx = hit * 4.4;
        dy = -Math.abs(dy);
        playMoveTick();
      }

      // Bricks collision
      for (const b of bricks) {
        if (b.hp <= 0) continue;
        if (ballX > b.x - 5 && ballX < b.x + b.w + 5 && ballY > b.y - 5 && ballY < b.y + b.h + 5) {
          b.hp -= 1;
          dy = -dy;
          curScore += 25;
          setScore(curScore);
          playScoreChime();
          break;
        }
      }

      if (bricks.every((b) => b.hp <= 0)) {
        level += 1;
        curScore += 150;
        setScore(curScore);
        bricks = buildBricks();
        ballX = W / 2;
        ballY = H - 55;
        dy = -Math.min(5.2, 3.4 + level * 0.3);
      }

      if (ballY > H + 10) {
        curLives -= 1;
        setLives(curLives);
        if (curLives <= 0) {
          playGameOverSound();
          setStatus('OVER');
          onGameOver(curScore);
          return;
        }
        ballX = W / 2;
        ballY = H - 50;
        dx = 3.0;
        dy = -3.4;
      }

      drawStatic();
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [onGameOver, status]);

  const movePaddlePointer = (clientX: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    paddleXRef.current = Math.max(6, Math.min(canvas.width - 84, x - 39));
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex items-center justify-between w-full max-w-md text-sm font-semibold tabular-nums">
        <span className="text-slate-700 dark:text-slate-200">
          Score: <span className="font-mono text-blue-600 dark:text-blue-400">{score}</span>
        </span>
        <span className="text-slate-700 dark:text-slate-200">
          Lives: <span className="font-mono text-amber-600 dark:text-amber-400">{lives}</span>
        </span>
      </div>
      <div className="relative rounded-xl overflow-hidden border border-slate-300 dark:border-slate-700 touch-none">
        <canvas
          ref={canvasRef}
          width={390}
          height={340}
          onMouseMove={(e) => movePaddlePointer(e.clientX)}
          onTouchMove={(e) => movePaddlePointer(e.touches[0].clientX)}
          className="w-[320px] sm:w-[390px] h-[280px] sm:h-[340px] block cursor-ew-resize"
        />
        {status !== 'PLAYING' && (
          <div className="absolute inset-0 bg-slate-950/75 flex flex-col items-center justify-center p-6 text-center">
            <h4 className="text-xl font-bold text-white">
              {status === 'OVER' ? `Final Score: ${score}` : 'Brick Breaker'}
            </h4>
            <p className="mt-1 text-xs text-slate-300">Slide mouse, touch, or Arrow keys to steer paddle.</p>
            <button
              type="button"
              onClick={startGame}
              className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700"
            >
              {status === 'OVER' ? <RotateCcw className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {status === 'OVER' ? 'Play Again' : 'Start Game'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

// 3. STARFIELD INVADERS
export const StarfieldInvadersGame: React.FC<GameComponentProps> = ({ onGameOver }) => {
  const [status, setStatus] = useState<'IDLE' | 'PLAYING' | 'OVER'>('IDLE');
  const [score, setScore] = useState(0);
  const [wave, setWave] = useState(1);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const inputRef = useRef({ left: false, right: false, fire: false });

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') inputRef.current.left = true;
      if (e.key === 'ArrowRight' || e.key === 'd') inputRef.current.right = true;
      if (e.key === ' ') {
        e.preventDefault();
        inputRef.current.fire = true;
      }
    };
    const up = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') inputRef.current.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd') inputRef.current.right = false;
      if (e.key === ' ') inputRef.current.fire = false;
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    let shipX = W / 2;
    let bullets: { x: number; y: number }[] = [];
    let enemyBullets: { x: number; y: number }[] = [];
    let curScore = 0;
    let curWave = 1;
    let enemyDir = 1;
    let fireCooldown = 0;

    const spawnFleet = () => {
      const fleet: { x: number; y: number; alive: boolean }[] = [];
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 7; c++) {
          fleet.push({ x: 48 + c * 42, y: 36 + r * 28, alive: true });
        }
      }
      return fleet;
    };

    let fleet = spawnFleet();

    const draw = () => {
      ctx.fillStyle = '#0B1120';
      ctx.fillRect(0, 0, W, H);
      fleet.forEach((e, idx) => {
        if (!e.alive) return;
        ctx.fillStyle = idx < 7 ? '#D97706' : '#3B82F6';
        ctx.fillRect(e.x - 11, e.y - 8, 22, 14);
      });
      ctx.fillStyle = '#F8FAFC';
      ctx.beginPath();
      ctx.moveTo(shipX, H - 30);
      ctx.lineTo(shipX - 14, H - 12);
      ctx.lineTo(shipX + 14, H - 12);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#60A5FA';
      bullets.forEach((b) => ctx.fillRect(b.x - 2, b.y - 6, 4, 10));

      ctx.fillStyle = '#F59E0B';
      enemyBullets.forEach((b) => ctx.fillRect(b.x - 2, b.y, 4, 8));
    };

    draw();
    if (status !== 'PLAYING') return;

    let raf = 0;
    let frame = 0;
    const loop = () => {
      frame += 1;
      if (inputRef.current.left) shipX = Math.max(18, shipX - 4.2);
      if (inputRef.current.right) shipX = Math.min(W - 18, shipX + 4.2);
      if (fireCooldown > 0) fireCooldown -= 1;
      if (inputRef.current.fire && fireCooldown === 0) {
        bullets.push({ x: shipX, y: H - 32 });
        fireCooldown = 14;
        playMoveTick();
      }

      bullets = bullets.map((b) => ({ ...b, y: b.y - 6.5 })).filter((b) => b.y > -10);
      enemyBullets = enemyBullets.map((b) => ({ ...b, y: b.y + 3.4 })).filter((b) => b.y < H + 10);

      // Move fleet
      const speed = 0.65 + curWave * 0.22;
      let hitEdge = false;
      for (const e of fleet) {
        if (!e.alive) continue;
        e.x += enemyDir * speed;
        if (e.x > W - 20 || e.x < 20) hitEdge = true;
      }
      if (hitEdge) {
        enemyDir *= -1;
        fleet.forEach((e) => {
          e.y += 14;
        });
      }

      // Random enemy shot
      if (frame % Math.max(25, 55 - curWave * 5) === 0) {
        const alive = fleet.filter((e) => e.alive);
        if (alive.length > 0) {
          const shooter = alive[Math.floor(Math.random() * alive.length)];
          enemyBullets.push({ x: shooter.x, y: shooter.y + 10 });
        }
      }

      // Hit check
      for (const b of bullets) {
        for (const e of fleet) {
          if (e.alive && Math.abs(b.x - e.x) < 13 && Math.abs(b.y - e.y) < 10) {
            e.alive = false;
            b.y = -999;
            curScore += 30;
            setScore(curScore);
            playScoreChime();
          }
        }
      }

      // Player hit or breach
      const breached = fleet.some((e) => e.alive && e.y >= H - 34);
      const shotPlayer = enemyBullets.some((b) => Math.abs(b.x - shipX) < 13 && b.y >= H - 30 && b.y <= H - 12);
      if (breached || shotPlayer) {
        playGameOverSound();
        setStatus('OVER');
        onGameOver(curScore);
        return;
      }

      if (fleet.every((e) => !e.alive)) {
        curWave += 1;
        curScore += 150;
        setWave(curWave);
        setScore(curScore);
        fleet = spawnFleet();
      }

      draw();
      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [onGameOver, status]);

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex items-center justify-between w-full max-w-md text-sm font-semibold tabular-nums">
        <span>
          Score: <span className="font-mono text-blue-600 dark:text-blue-400">{score}</span>
        </span>
        <span>
          Wave: <span className="font-mono text-amber-600 dark:text-amber-400">{wave}</span>
        </span>
      </div>
      <div className="relative rounded-xl overflow-hidden border border-slate-300 dark:border-slate-700">
        <canvas ref={canvasRef} width={380} height={340} className="w-[320px] sm:w-[380px] h-[285px] sm:h-[340px] block" />
        {status !== 'PLAYING' && (
          <div className="absolute inset-0 bg-slate-950/75 flex flex-col items-center justify-center p-6 text-center">
            <h4 className="text-xl font-bold text-white">
              {status === 'OVER' ? `Final Score: ${score}` : 'Starfield Invaders'}
            </h4>
            <p className="mt-1 text-xs text-slate-300">Arrow keys to strafe, Spacebar to fire.</p>
            <button
              type="button"
              onClick={() => {
                setScore(0);
                setWave(1);
                setStatus('PLAYING');
              }}
              className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700"
            >
              {status === 'OVER' ? <RotateCcw className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {status === 'OVER' ? 'Play Again' : 'Start Game'}
            </button>
          </div>
        )}
      </div>
      <div className="flex items-center gap-3 sm:hidden">
        <button
          type="button"
          onTouchStart={() => (inputRef.current.left = true)}
          onTouchEnd={() => (inputRef.current.left = false)}
          className="px-5 py-3 rounded-lg bg-slate-200 dark:bg-slate-800 font-semibold text-sm"
        >
          Left
        </button>
        <button
          type="button"
          onTouchStart={() => (inputRef.current.fire = true)}
          onTouchEnd={() => (inputRef.current.fire = false)}
          className="px-6 py-3 rounded-lg bg-blue-600 text-white font-semibold text-sm"
        >
          Fire
        </button>
        <button
          type="button"
          onTouchStart={() => (inputRef.current.right = true)}
          onTouchEnd={() => (inputRef.current.right = false)}
          className="px-5 py-3 rounded-lg bg-slate-200 dark:bg-slate-800 font-semibold text-sm"
        >
          Right
        </button>
      </div>
    </div>
  );
};

// 4. ASTEROID DRIFT
export const AsteroidDriftGame: React.FC<GameComponentProps> = ({ onGameOver }) => {
  const [status, setStatus] = useState<'IDLE' | 'PLAYING' | 'OVER'>('IDLE');
  const [score, setScore] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ctrlRef = useRef({ left: false, right: false, thrust: false, fire: false });

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') ctrlRef.current.left = true;
      if (e.key === 'ArrowRight' || e.key === 'd') ctrlRef.current.right = true;
      if (e.key === 'ArrowUp' || e.key === 'w') ctrlRef.current.thrust = true;
      if (e.key === ' ') {
        e.preventDefault();
        ctrlRef.current.fire = true;
      }
    };
    const up = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') ctrlRef.current.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd') ctrlRef.current.right = false;
      if (e.key === 'ArrowUp' || e.key === 'w') ctrlRef.current.thrust = false;
      if (e.key === ' ') ctrlRef.current.fire = false;
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    let ship = { x: W / 2, y: H / 2, vx: 0, vy: 0, angle: -Math.PI / 2 };
    let bullets: { x: number; y: number; vx: number; vy: number; life: number }[] = [];
    let rocks: { x: number; y: number; vx: number; vy: number; r: number }[] = [];
    let curScore = 0;
    let cooldown = 0;

    const spawnRocks = (count: number) => {
      for (let i = 0; i < count; i++) {
        const edge = Math.random() > 0.5;
        const x = edge ? Math.random() * W : Math.random() > 0.5 ? 10 : W - 10;
        const y = edge ? (Math.random() > 0.5 ? 10 : H - 10) : Math.random() * H;
        rocks.push({
          x,
          y,
          vx: (Math.random() - 0.5) * 2.2,
          vy: (Math.random() - 0.5) * 2.2,
          r: 22,
        });
      }
    };

    spawnRocks(5);

    const draw = () => {
      ctx.fillStyle = '#0B1120';
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 2;
      rocks.forEach((rk) => {
        ctx.beginPath();
        ctx.arc(rk.x, rk.y, rk.r, 0, Math.PI * 2);
        ctx.stroke();
      });

      ctx.save();
      ctx.translate(ship.x, ship.y);
      ctx.rotate(ship.angle);
      ctx.strokeStyle = '#60A5FA';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(13, 0);
      ctx.lineTo(-10, -8);
      ctx.lineTo(-6, 0);
      ctx.lineTo(-10, 8);
      ctx.closePath();
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = '#F59E0B';
      bullets.forEach((b) => {
        ctx.beginPath();
        ctx.arc(b.x, b.y, 2.5, 0, Math.PI * 2);
        ctx.fill();
      });
    };

    draw();
    if (status !== 'PLAYING') return;

    let raf = 0;
    const loop = () => {
      if (ctrlRef.current.left) ship.angle -= 0.065;
      if (ctrlRef.current.right) ship.angle += 0.065;
      if (ctrlRef.current.thrust) {
        ship.vx += Math.cos(ship.angle) * 0.14;
        ship.vy += Math.sin(ship.angle) * 0.14;
      }
      ship.vx *= 0.99;
      ship.vy *= 0.99;
      ship.x = (ship.x + ship.vx + W) % W;
      ship.y = (ship.y + ship.vy + H) % H;

      if (cooldown > 0) cooldown -= 1;
      if (ctrlRef.current.fire && cooldown === 0) {
        bullets.push({
          x: ship.x + Math.cos(ship.angle) * 14,
          y: ship.y + Math.sin(ship.angle) * 14,
          vx: Math.cos(ship.angle) * 6.5,
          vy: Math.sin(ship.angle) * 6.5,
          life: 48,
        });
        cooldown = 12;
        playMoveTick();
      }

      bullets = bullets
        .map((b) => ({ ...b, x: (b.x + b.vx + W) % W, y: (b.y + b.vy + H) % H, life: b.life - 1 }))
        .filter((b) => b.life > 0);

      const nextRocks: typeof rocks = [];
      for (const rk of rocks) {
        rk.x = (rk.x + rk.vx + W) % W;
        rk.y = (rk.y + rk.vy + H) % H;

        if (Math.hypot(rk.x - ship.x, rk.y - ship.y) < rk.r + 8) {
          playGameOverSound();
          setStatus('OVER');
          onGameOver(curScore);
          return;
        }

        let hit = false;
        for (const b of bullets) {
          if (Math.hypot(rk.x - b.x, rk.y - b.y) < rk.r) {
            hit = true;
            b.life = 0;
            curScore += rk.r > 15 ? 40 : 70;
            setScore(curScore);
            playScoreChime();
            if (rk.r > 14) {
              nextRocks.push(
                { x: rk.x, y: rk.y, vx: rk.vx + 1, vy: rk.vy - 1, r: 12 },
                { x: rk.x, y: rk.y, vx: rk.vx - 1, vy: rk.vy + 1, r: 12 }
              );
            }
            break;
          }
        }
        if (!hit) nextRocks.push(rk);
      }
      rocks = nextRocks;
      if (rocks.length === 0) spawnRocks(6);

      draw();
      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [onGameOver, status]);

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="text-sm font-semibold tabular-nums">
        Score: <span className="font-mono text-blue-600 dark:text-blue-400">{score}</span>
      </div>
      <div className="relative rounded-xl overflow-hidden border border-slate-300 dark:border-slate-700">
        <canvas ref={canvasRef} width={380} height={340} className="w-[320px] sm:w-[380px] h-[285px] sm:h-[340px] block" />
        {status !== 'PLAYING' && (
          <div className="absolute inset-0 bg-slate-950/75 flex flex-col items-center justify-center p-6 text-center">
            <h4 className="text-xl font-bold text-white">
              {status === 'OVER' ? `Final Score: ${score}` : 'Asteroid Drift'}
            </h4>
            <p className="mt-1 text-xs text-slate-300">Rotate Left/Right, Thrust Up, Fire Space.</p>
            <button
              type="button"
              onClick={() => {
                setScore(0);
                setStatus('PLAYING');
              }}
              className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700"
            >
              {status === 'OVER' ? <RotateCcw className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {status === 'OVER' ? 'Play Again' : 'Start Game'}
            </button>
          </div>
        )}
      </div>
      <div className="flex items-center gap-2 sm:hidden">
        <button type="button" onTouchStart={() => (ctrlRef.current.left = true)} onTouchEnd={() => (ctrlRef.current.left = false)} className="px-4 py-3 rounded-lg bg-slate-200 dark:bg-slate-800 text-xs font-semibold">Left</button>
        <button type="button" onTouchStart={() => (ctrlRef.current.thrust = true)} onTouchEnd={() => (ctrlRef.current.thrust = false)} className="px-4 py-3 rounded-lg bg-amber-600 text-white text-xs font-semibold">Thrust</button>
        <button type="button" onTouchStart={() => (ctrlRef.current.fire = true)} onTouchEnd={() => (ctrlRef.current.fire = false)} className="px-4 py-3 rounded-lg bg-blue-600 text-white text-xs font-semibold">Fire</button>
        <button type="button" onTouchStart={() => (ctrlRef.current.right = true)} onTouchEnd={() => (ctrlRef.current.right = false)} className="px-4 py-3 rounded-lg bg-slate-200 dark:bg-slate-800 text-xs font-semibold">Right</button>
      </div>
    </div>
  );
};

// 5. FLAPPY GLIDE
export const FlappyGlideGame: React.FC<GameComponentProps> = ({ onGameOver }) => {
  const [status, setStatus] = useState<'IDLE' | 'PLAYING' | 'OVER'>('IDLE');
  const [score, setScore] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const flapRef = useRef<() => void>(() => {});

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'ArrowUp') {
        e.preventDefault();
        flapRef.current();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    let birdY = H / 2;
    let vy = 0;
    let pipes: { x: number; gapY: number; passed: boolean }[] = [
      { x: W + 40, gapY: 140, passed: false },
      { x: W + 230, gapY: 190, passed: false },
    ];
    let curScore = 0;

    flapRef.current = () => {
      if (status !== 'PLAYING') return;
      vy = -5.6;
      playMoveTick();
    };

    const draw = () => {
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(0, H - 24, W, 24);

      pipes.forEach((p) => {
        ctx.fillStyle = '#2563EB';
        ctx.fillRect(p.x, 0, 44, p.gapY - 56);
        ctx.fillRect(p.x, p.gapY + 56, 44, H - 24 - (p.gapY + 56));
      });

      ctx.fillStyle = '#F59E0B';
      ctx.beginPath();
      ctx.arc(92, birdY, 11, 0, Math.PI * 2);
      ctx.fill();
    };

    draw();
    if (status !== 'PLAYING') return;

    let raf = 0;
    const loop = () => {
      vy += 0.28;
      birdY += vy;

      for (const p of pipes) {
        p.x -= 2.4;
        if (!p.passed && p.x + 44 < 92) {
          p.passed = true;
          curScore += 25;
          setScore(curScore);
          playScoreChime();
        }
        if (92 + 10 > p.x && 92 - 10 < p.x + 44) {
          if (birdY - 10 < p.gapY - 56 || birdY + 10 > p.gapY + 56) {
            playGameOverSound();
            setStatus('OVER');
            onGameOver(curScore);
            return;
          }
        }
      }

      if (pipes[0].x < -50) {
        pipes.shift();
        pipes.push({
          x: pipes[pipes.length - 1].x + 190,
          gapY: 85 + Math.random() * (H - 195),
          passed: false,
        });
      }

      if (birdY < 10 || birdY > H - 32) {
        playGameOverSound();
        setStatus('OVER');
        onGameOver(curScore);
        return;
      }

      draw();
      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [onGameOver, status]);

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="text-sm font-semibold tabular-nums">
        Score: <span className="font-mono text-blue-600 dark:text-blue-400">{score}</span>
      </div>
      <div className="relative rounded-xl overflow-hidden border border-slate-300 dark:border-slate-700">
        <canvas
          ref={canvasRef}
          width={360}
          height={340}
          onClick={() => flapRef.current()}
          className="w-[320px] sm:w-[360px] h-[300px] sm:h-[340px] block cursor-pointer"
        />
        {status !== 'PLAYING' && (
          <div className="absolute inset-0 bg-slate-950/75 flex flex-col items-center justify-center p-6 text-center">
            <h4 className="text-xl font-bold text-white">
              {status === 'OVER' ? `Final Score: ${score}` : 'Flappy Glide'}
            </h4>
            <p className="mt-1 text-xs text-slate-300">Click, tap, or press Space to boost altitude.</p>
            <button
              type="button"
              onClick={() => {
                setScore(0);
                setStatus('PLAYING');
              }}
              className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700"
            >
              {status === 'OVER' ? <RotateCcw className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {status === 'OVER' ? 'Play Again' : 'Start Game'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

// 6. HORIZON RUNNER
export const HorizonRunnerGame: React.FC<GameComponentProps> = ({ onGameOver }) => {
  const [status, setStatus] = useState<'IDLE' | 'PLAYING' | 'OVER'>('IDLE');
  const [score, setScore] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const actionRef = useRef({ jump: false, duck: false });

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w') {
        e.preventDefault();
        actionRef.current.jump = true;
      }
      if (e.key === 'ArrowDown' || e.key === 's') {
        e.preventDefault();
        actionRef.current.duck = true;
      }
    };
    const up = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w') actionRef.current.jump = false;
      if (e.key === 'ArrowDown' || e.key === 's') actionRef.current.duck = false;
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    const groundY = H - 36;
    let py = groundY;
    let vy = 0;
    let obstacles: { x: number; w: number; h: number; aerial: boolean }[] = [];
    let spawnTimer = 50;
    let curScore = 0;
    let speed = 4.2;

    const draw = () => {
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, groundY);
      ctx.lineTo(W, groundY);
      ctx.stroke();

      const ducking = actionRef.current.duck && py >= groundY - 1;
      const ph = ducking ? 18 : 34;
      ctx.fillStyle = '#3B82F6';
      ctx.fillRect(46, py - ph, 24, ph);

      obstacles.forEach((o) => {
        ctx.fillStyle = o.aerial ? '#EF4444' : '#D97706';
        const oy = o.aerial ? groundY - 42 : groundY - o.h;
        ctx.fillRect(o.x, oy, o.w, o.h);
      });
    };

    draw();
    if (status !== 'PLAYING') return;

    let raf = 0;
    let frame = 0;
    const loop = () => {
      frame += 1;
      if (frame % 12 === 0) {
        curScore += 5;
        setScore(curScore);
      }
      speed = Math.min(8.5, 4.2 + curScore / 220);

      if (actionRef.current.jump && py >= groundY - 1) {
        vy = -9.6;
        playMoveTick();
      }
      vy += 0.48;
      py = Math.min(groundY, py + vy);

      spawnTimer -= 1;
      if (spawnTimer <= 0) {
        const aerial = curScore > 80 && Math.random() > 0.7;
        obstacles.push({
          x: W + 10,
          w: aerial ? 26 : 16 + Math.random() * 12,
          h: aerial ? 16 : 22 + Math.random() * 18,
          aerial,
        });
        spawnTimer = Math.floor(55 + Math.random() * 45);
      }

      obstacles = obstacles.map((o) => ({ ...o, x: o.x - speed })).filter((o) => o.x + o.w > -10);

      const ducking = actionRef.current.duck && py >= groundY - 1;
      const ph = ducking ? 18 : 34;
      const pTop = py - ph;
      const pBottom = py;

      for (const o of obstacles) {
        const oTop = o.aerial ? groundY - 42 : groundY - o.h;
        const oBottom = oTop + o.h;
        if (46 + 22 > o.x && 46 < o.x + o.w && pBottom > oTop && pTop < oBottom) {
          playGameOverSound();
          setStatus('OVER');
          onGameOver(curScore);
          return;
        }
      }

      draw();
      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [onGameOver, status]);

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="text-sm font-semibold tabular-nums">
        Distance Score: <span className="font-mono text-blue-600 dark:text-blue-400">{score}</span>
      </div>
      <div className="relative rounded-xl overflow-hidden border border-slate-300 dark:border-slate-700">
        <canvas ref={canvasRef} width={420} height={220} className="w-[320px] sm:w-[420px] h-[170px] sm:h-[220px] block" />
        {status !== 'PLAYING' && (
          <div className="absolute inset-0 bg-slate-950/75 flex flex-col items-center justify-center p-6 text-center">
            <h4 className="text-xl font-bold text-white">
              {status === 'OVER' ? `Final Score: ${score}` : 'Horizon Runner'}
            </h4>
            <p className="mt-1 text-xs text-slate-300">Space/Up to jump, Down to duck beneath drones.</p>
            <button
              type="button"
              onClick={() => {
                setScore(0);
                setStatus('PLAYING');
              }}
              className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700"
            >
              {status === 'OVER' ? <RotateCcw className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {status === 'OVER' ? 'Play Again' : 'Start Game'}
            </button>
          </div>
        )}
      </div>
      <div className="flex items-center gap-3 sm:hidden">
        <button type="button" onTouchStart={() => (actionRef.current.jump = true)} onTouchEnd={() => (actionRef.current.jump = false)} className="px-6 py-3 rounded-lg bg-blue-600 text-white font-semibold text-sm">Jump</button>
        <button type="button" onTouchStart={() => (actionRef.current.duck = true)} onTouchEnd={() => (actionRef.current.duck = false)} className="px-6 py-3 rounded-lg bg-slate-200 dark:bg-slate-800 font-semibold text-sm">Duck</button>
      </div>
    </div>
  );
};
