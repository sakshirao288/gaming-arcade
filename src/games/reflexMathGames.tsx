import React, { useEffect, useRef, useState } from 'react';
import { Play, RotateCcw } from 'lucide-react';
import { playGameOverSound, playMoveTick, playScoreChime, playWinFanfare } from '../lib/sound';
import { GameComponentProps } from './types';

// 22. TARGET BLITZ (WHACK-A-MOLE)
export const WhackAMoleGame: React.FC<GameComponentProps> = ({ onGameOver }) => {
  const [status, setStatus] = useState<'IDLE' | 'PLAYING' | 'OVER'>('IDLE');
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [activeSlot, setActiveSlot] = useState<{ idx: number; golden: boolean } | null>(null);
  const scoreRef = useRef(0);

  useEffect(() => {
    if (status !== 'PLAYING') return;
    const countdown = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          setStatus('OVER');
          setActiveSlot(null);
          playWinFanfare();
          onGameOver(scoreRef.current);
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    const spawner = window.setInterval(() => {
      setActiveSlot({
        idx: Math.floor(Math.random() * 9),
        golden: Math.random() < 0.22,
      });
    }, 680);

    return () => {
      window.clearInterval(countdown);
      window.clearInterval(spawner);
    };
  }, [onGameOver, status]);

  const hitSlot = (idx: number) => {
    if (status !== 'PLAYING' || !activeSlot || activeSlot.idx !== idx) return;
    const pts = activeSlot.golden ? 45 : 20;
    scoreRef.current += pts;
    setScore(scoreRef.current);
    setActiveSlot(null);
    playScoreChime();
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-center justify-between w-full max-w-xs text-sm font-semibold tabular-nums">
        <span>Score: <span className="font-mono text-blue-600 dark:text-blue-400">{score}</span></span>
        <span>Time: <span className="font-mono text-amber-600 dark:text-amber-400">{timeLeft}s</span></span>
      </div>

      <div className="grid grid-cols-3 gap-3 p-4 rounded-2xl bg-slate-200 dark:bg-slate-900 border border-slate-300 dark:border-slate-700">
        {Array.from({ length: 9 }).map((_, idx) => {
          const isUp = activeSlot?.idx === idx;
          const isGolden = isUp && activeSlot?.golden;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => hitSlot(idx)}
              className={`w-20 h-20 sm:w-24 sm:h-24 rounded-xl font-bold text-sm transition-transform active:scale-95 flex items-center justify-center ${
                isGolden
                  ? 'bg-amber-500 text-white shadow-md'
                  : isUp
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'bg-slate-300 dark:bg-slate-800 text-transparent'
              }`}
            >
              {isGolden ? '+45' : isUp ? '+20' : '·'}
            </button>
          );
        })}
      </div>

      {status !== 'PLAYING' && (
        <button
          type="button"
          onClick={() => {
            scoreRef.current = 0;
            setScore(0);
            setTimeLeft(30);
            setStatus('PLAYING');
          }}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700"
        >
          {status === 'OVER' ? <RotateCcw className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          {status === 'OVER' ? `Play Again (${score} pts)` : 'Start 30s Blitz'}
        </button>
      )}
    </div>
  );
};

// 23. REACTION GAUGE
export const ReactionTimerGame: React.FC<GameComponentProps> = ({ onGameOver }) => {
  const [phase, setPhase] = useState<'IDLE' | 'WAIT' | 'GO' | 'EARLY' | 'DONE'>('IDLE');
  const [times, setTimes] = useState<number[]>([]);
  const goAtRef = useRef(0);
  const timerRef = useRef<number | null>(null);

  const scheduleRound = () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setPhase('WAIT');
    const delay = 1100 + Math.random() * 2100;
    timerRef.current = window.setTimeout(() => {
      goAtRef.current = performance.now();
      setPhase('GO');
      playMoveTick();
    }, delay);
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handlePanelClick = () => {
    if (phase === 'IDLE') {
      setTimes([]);
      scheduleRound();
    } else if (phase === 'WAIT') {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      setPhase('EARLY');
      playGameOverSound();
    } else if (phase === 'EARLY') {
      scheduleRound();
    } else if (phase === 'GO') {
      const ms = Math.round(performance.now() - goAtRef.current);
      const next = [...times, ms];
      setTimes(next);
      playScoreChime();

      if (next.length >= 5) {
        setPhase('DONE');
        const avg = Math.round(next.reduce((a, b) => a + b, 0) / next.length);
        const pts = Math.max(100, Math.round(1150 - avg * 1.8));
        playWinFanfare();
        onGameOver(pts);
      } else {
        scheduleRound();
      }
    }
  };

  const avgMs = times.length > 0 ? Math.round(times.reduce((a, b) => a + b, 0) / times.length) : 0;

  return (
    <div className="flex flex-col items-center gap-4 w-full max-w-md">
      <div className="flex items-center justify-between w-full text-sm font-semibold tabular-nums">
        <span>Round: <span className="font-mono">{Math.min(5, times.length + (phase === 'DONE' ? 0 : 1))}/5</span></span>
        <span>Avg: <span className="font-mono text-emerald-600 dark:text-emerald-400">{avgMs > 0 ? `${avgMs}ms` : '--'}</span></span>
      </div>

      <button
        type="button"
        onClick={handlePanelClick}
        className={`w-full h-56 rounded-2xl flex flex-col items-center justify-center p-6 text-white font-bold transition-colors ${
          phase === 'GO'
            ? 'bg-emerald-600'
            : phase === 'WAIT'
            ? 'bg-amber-600'
            : phase === 'EARLY'
            ? 'bg-red-600'
            : 'bg-blue-600 hover:bg-blue-700'
        }`}
      >
        <span className="text-xl">
          {phase === 'IDLE' && 'Tap to Begin 5-Round Test'}
          {phase === 'WAIT' && 'Wait for Green Signal...'}
          {phase === 'GO' && 'CLICK NOW!'}
          {phase === 'EARLY' && 'Too Soon! Tap to Retry Round'}
          {phase === 'DONE' && `Average: ${avgMs}ms · Score: ${Math.max(100, Math.round(1150 - avgMs * 1.8))}`}
        </span>
      </button>

      {phase === 'DONE' && (
        <button
          type="button"
          onClick={() => {
            setTimes([]);
            scheduleRound();
          }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-semibold"
        >
          <RotateCcw className="w-4 h-4" />
          Run Benchmark Again
        </button>
      )}
    </div>
  );
};

// 24. SPEED MATH BLITZ
function makeMathQuestion() {
  const ops = ['+', '-', '×'] as const;
  const op = ops[Math.floor(Math.random() * ops.length)];
  const a = op === '×' ? 3 + Math.floor(Math.random() * 10) : 8 + Math.floor(Math.random() * 35);
  const b = op === '×' ? 2 + Math.floor(Math.random() * 10) : 4 + Math.floor(Math.random() * 25);
  const answer = op === '+' ? a + b : op === '-' ? a - b : a * b;
  const choices = new Set<number>([answer]);
  while (choices.size < 4) {
    choices.add(answer + (Math.floor(Math.random() * 11) - 5 || 2));
  }
  return {
    prompt: `${a} ${op} ${b}`,
    answer,
    options: Array.from(choices).sort(() => Math.random() - 0.5),
  };
}

export const SpeedMathBlitzGame: React.FC<GameComponentProps> = ({ onGameOver }) => {
  const [status, setStatus] = useState<'IDLE' | 'PLAYING' | 'OVER'>('IDLE');
  const [question, setQuestion] = useState(() => makeMathQuestion());
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [timeLeft, setTimeLeft] = useState(45);
  const scoreRef = useRef(0);

  useEffect(() => {
    if (status !== 'PLAYING') return;
    const t = window.setInterval(() => {
      setTimeLeft((sec) => {
        if (sec <= 1) {
          setStatus('OVER');
          playWinFanfare();
          onGameOver(scoreRef.current);
          return 0;
        }
        return sec - 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [onGameOver, status]);

  const answerChoice = (val: number) => {
    if (status !== 'PLAYING') return;
    if (val === question.answer) {
      const nextStreak = streak + 1;
      const pts = 25 + Math.min(50, nextStreak * 5);
      scoreRef.current += pts;
      setScore(scoreRef.current);
      setStreak(nextStreak);
      playScoreChime();
    } else {
      setStreak(0);
      playGameOverSound();
    }
    setQuestion(makeMathQuestion());
  };

  return (
    <div className="flex flex-col items-center gap-4 w-full max-w-sm">
      <div className="flex items-center justify-between w-full text-sm font-semibold tabular-nums">
        <span>Score: <span className="font-mono text-blue-600 dark:text-blue-400">{score}</span></span>
        <span>Streak: <span className="font-mono text-emerald-600 dark:text-emerald-400">{streak}x</span></span>
        <span>Time: <span className="font-mono text-amber-600 dark:text-amber-400">{timeLeft}s</span></span>
      </div>

      {status === 'PLAYING' ? (
        <>
          <div className="w-full rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 py-8 text-center">
            <div className="text-3xl font-mono font-bold text-slate-900 dark:text-white">
              {question.prompt} = ?
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 w-full">
            {question.options.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => answerChoice(opt)}
                className="py-4 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-blue-600 hover:text-white font-mono text-xl font-bold transition-colors"
              >
                {opt}
              </button>
            ))}
          </div>
        </>
      ) : (
        <div className="w-full rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 text-center">
          <h4 className="text-lg font-bold text-slate-900 dark:text-white">
            {status === 'OVER' ? `Final Score: ${score}` : 'Speed Math Blitz'}
          </h4>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            Solve equations in 45 seconds to build streak multipliers.
          </p>
          <button
            type="button"
            onClick={() => {
              scoreRef.current = 0;
              setScore(0);
              setStreak(0);
              setTimeLeft(45);
              setQuestion(makeMathQuestion());
              setStatus('PLAYING');
            }}
            className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700"
          >
            {status === 'OVER' ? <RotateCcw className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {status === 'OVER' ? 'Play Again' : 'Start 45s Blitz'}
          </button>
        </div>
      )}
    </div>
  );
};
