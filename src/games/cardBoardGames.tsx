import React, { useCallback, useEffect, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { playGameOverSound, playMoveTick, playScoreChime, playWinFanfare } from '../lib/sound';
import { GameComponentProps } from './types';

type Suit = '♠' | '♥' | '♦' | '♣';
interface Card {
  suit: Suit;
  rank: number; // 1..13
  faceUp: boolean;
}

const SUITS: Suit[] = ['♠', '♥', '♦', '♣'];
const isRed = (s: Suit) => s === '♥' || s === '♦';
const rankLabel = (r: number) =>
  r === 1 ? 'A' : r === 11 ? 'J' : r === 12 ? 'Q' : r === 13 ? 'K' : String(r);

function createDeck(): Card[] {
  const deck: Card[] = [];
  for (const suit of SUITS) {
    for (let rank = 1; rank <= 13; rank++) {
      deck.push({ suit, rank, faceUp: false });
    }
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

// 13. KLONDIKE SOLITAIRE
export const KlondikeSolitaireGame: React.FC<GameComponentProps> = ({ onGameOver }) => {
  const deal = () => {
    const deck = createDeck();
    const tableau: Card[][] = Array.from({ length: 7 }, () => []);
    for (let col = 0; col < 7; col++) {
      for (let row = 0; row <= col; row++) {
        const card = deck.pop()!;
        card.faceUp = row === col;
        tableau[col].push(card);
      }
    }
    return {
      stock: deck,
      waste: [] as Card[],
      foundations: { '♠': [] as Card[], '♥': [] as Card[], '♦': [] as Card[], '♣': [] as Card[] },
      tableau,
    };
  };

  const [game, setGame] = useState(() => deal());
  const [selected, setSelected] = useState<{ source: 'waste' | 'tableau'; col?: number; idx?: number } | null>(null);
  const [score, setScore] = useState(0);
  const [won, setWon] = useState(false);

  const checkWin = (foundations: Record<Suit, Card[]>, nextScore: number) => {
    const total = SUITS.reduce((acc, s) => acc + foundations[s].length, 0);
    if (total === 52) {
      setWon(true);
      playWinFanfare();
      onGameOver(nextScore + 300);
    }
  };

  const drawStock = () => {
    setSelected(null);
    setGame((prev) => {
      if (prev.stock.length > 0) {
        const nextStock = [...prev.stock];
        const card = { ...nextStock.pop()!, faceUp: true };
        playMoveTick();
        return { ...prev, stock: nextStock, waste: [...prev.waste, card] };
      } else if (prev.waste.length > 0) {
        const recycled = [...prev.waste].reverse().map((c) => ({ ...c, faceUp: false }));
        playMoveTick();
        return { ...prev, stock: recycled, waste: [] };
      }
      return prev;
    });
  };

  const moveToFoundation = (suit: Suit) => {
    if (!selected) return;
    let card: Card | undefined;
    if (selected.source === 'waste') {
      card = game.waste[game.waste.length - 1];
    } else if (selected.col !== undefined && selected.idx !== undefined) {
      const colPile = game.tableau[selected.col];
      if (selected.idx === colPile.length - 1) card = colPile[selected.idx];
    }
    if (!card || card.suit !== suit) return;

    const pile = game.foundations[suit];
    const expectedRank = pile.length + 1;
    if (card.rank !== expectedRank) return;

    const nextFoundations = { ...game.foundations, [suit]: [...pile, card] };
    let nextWaste = game.waste;
    const nextTableau = game.tableau.map((c) => [...c]);

    if (selected.source === 'waste') {
      nextWaste = game.waste.slice(0, -1);
    } else if (selected.col !== undefined) {
      nextTableau[selected.col].pop();
      const top = nextTableau[selected.col][nextTableau[selected.col].length - 1];
      if (top) top.faceUp = true;
    }

    const nextScore = score + 25;
    setScore(nextScore);
    setSelected(null);
    playScoreChime();
    setGame({ ...game, waste: nextWaste, tableau: nextTableau, foundations: nextFoundations });
    checkWin(nextFoundations, nextScore);
  };

  const moveToTableau = (targetCol: number) => {
    if (!selected) return;
    let movingCards: Card[] = [];
    if (selected.source === 'waste') {
      const top = game.waste[game.waste.length - 1];
      if (top) movingCards = [top];
    } else if (selected.col !== undefined && selected.idx !== undefined) {
      if (selected.col === targetCol) {
        setSelected(null);
        return;
      }
      movingCards = game.tableau[selected.col].slice(selected.idx);
    }
    if (movingCards.length === 0) return;

    const lead = movingCards[0];
    const destPile = game.tableau[targetCol];
    const destTop = destPile[destPile.length - 1];

    const valid = destTop
      ? destTop.faceUp && isRed(lead.suit) !== isRed(destTop.suit) && lead.rank === destTop.rank - 1
      : lead.rank === 13;

    if (!valid) {
      setSelected(null);
      return;
    }

    let nextWaste = game.waste;
    const nextTableau = game.tableau.map((c) => [...c]);
    if (selected.source === 'waste') {
      nextWaste = game.waste.slice(0, -1);
    } else if (selected.col !== undefined && selected.idx !== undefined) {
      nextTableau[selected.col] = nextTableau[selected.col].slice(0, selected.idx);
      const revealed = nextTableau[selected.col][nextTableau[selected.col].length - 1];
      if (revealed && !revealed.faceUp) {
        revealed.faceUp = true;
        setScore((s) => s + 10);
      }
    }
    nextTableau[targetCol] = [...nextTableau[targetCol], ...movingCards];
    setSelected(null);
    playMoveTick();
    setGame({ ...game, waste: nextWaste, tableau: nextTableau });
  };

  const autoFoundation = (card: Card, source: 'waste' | 'tableau', col?: number, idx?: number) => {
    const pile = game.foundations[card.suit];
    if (card.rank !== pile.length + 1) return false;
    if (source === 'tableau' && col !== undefined && idx !== undefined && idx !== game.tableau[col].length - 1) {
      return false;
    }
    const nextFoundations = { ...game.foundations, [card.suit]: [...pile, card] };
    let nextWaste = game.waste;
    const nextTableau = game.tableau.map((c) => [...c]);
    if (source === 'waste') nextWaste = game.waste.slice(0, -1);
    else if (col !== undefined) {
      nextTableau[col].pop();
      const top = nextTableau[col][nextTableau[col].length - 1];
      if (top) top.faceUp = true;
    }
    const nextScore = score + 25;
    setScore(nextScore);
    setSelected(null);
    playScoreChime();
    setGame({ ...game, waste: nextWaste, tableau: nextTableau, foundations: nextFoundations });
    checkWin(nextFoundations, nextScore);
    return true;
  };

  return (
    <div className="flex flex-col items-center gap-3 w-full">
      <div className="flex items-center justify-between w-full max-w-2xl text-sm font-semibold tabular-nums">
        <span>Score: <span className="font-mono text-emerald-600 dark:text-emerald-400">{score}</span></span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (score > 0 && !won) onGameOver(score);
              setGame(deal());
              setScore(0);
              setSelected(null);
              setWon(false);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            New Deal
          </button>
        </div>
      </div>

      <div className="w-full max-w-2xl rounded-xl bg-emerald-900 p-3 sm:p-4 border border-emerald-800 text-white">
        {/* Top Row: Stock, Waste & 4 Foundations */}
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={drawStock}
              className="w-12 h-16 sm:w-14 sm:h-20 rounded-lg border-2 border-emerald-600 bg-blue-900 flex items-center justify-center text-xs font-mono font-bold hover:bg-blue-800"
            >
              {game.stock.length > 0 ? `${game.stock.length}` : '↺'}
            </button>
            {game.waste.length > 0 ? (
              <button
                type="button"
                onClick={() => {
                  const top = game.waste[game.waste.length - 1];
                  if (selected?.source === 'waste') {
                    if (!autoFoundation(top, 'waste')) setSelected(null);
                  } else {
                    setSelected({ source: 'waste' });
                  }
                }}
                className={`w-12 h-16 sm:w-14 sm:h-20 rounded-lg bg-white text-sm font-bold flex flex-col items-center justify-center shadow-sm ${
                  selected?.source === 'waste' ? 'ring-2 ring-amber-400' : ''
                } ${isRed(game.waste[game.waste.length - 1].suit) ? 'text-red-600' : 'text-slate-900'}`}
              >
                <span>{rankLabel(game.waste[game.waste.length - 1].rank)}</span>
                <span>{game.waste[game.waste.length - 1].suit}</span>
              </button>
            ) : (
              <div className="w-12 h-16 sm:w-14 sm:h-20 rounded-lg border border-dashed border-emerald-700" />
            )}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {SUITS.map((suit) => {
              const pile = game.foundations[suit];
              const top = pile[pile.length - 1];
              return (
                <button
                  key={suit}
                  type="button"
                  onClick={() => moveToFoundation(suit)}
                  className={`w-12 h-16 sm:w-14 sm:h-20 rounded-lg border border-emerald-600 flex flex-col items-center justify-center text-sm font-bold ${
                    top
                      ? `bg-white ${isRed(suit) ? 'text-red-600' : 'text-slate-900'}`
                      : 'bg-emerald-950/50 text-emerald-300'
                  }`}
                >
                  {top ? (
                    <>
                      <span>{rankLabel(top.rank)}</span>
                      <span>{top.suit}</span>
                    </>
                  ) : (
                    <span>{suit}</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Tableau */}
        <div className="grid grid-cols-7 gap-1.5 sm:gap-2 min-h-[220px]">
          {game.tableau.map((col, colIdx) => (
            <div key={colIdx} className="flex flex-col items-center">
              {col.length === 0 ? (
                <button
                  type="button"
                  onClick={() => moveToTableau(colIdx)}
                  className="w-full h-16 rounded-lg border border-dashed border-emerald-700 text-xs text-emerald-400"
                >
                  K
                </button>
              ) : (
                col.map((card, cardIdx) => {
                  const isSel = selected?.source === 'tableau' && selected.col === colIdx && selected.idx === cardIdx;
                  return (
                    <button
                      key={`${colIdx}-${cardIdx}`}
                      type="button"
                      onClick={() => {
                        if (!card.faceUp) return;
                        if (selected) {
                          if (isSel) {
                            if (!autoFoundation(card, 'tableau', colIdx, cardIdx)) setSelected(null);
                          } else {
                            moveToTableau(colIdx);
                          }
                        } else {
                          setSelected({ source: 'tableau', col: colIdx, idx: cardIdx });
                        }
                      }}
                      style={{ marginTop: cardIdx === 0 ? 0 : -34 }}
                      className={`w-full h-14 sm:h-16 rounded-md border text-xs sm:text-sm font-bold flex items-start justify-between px-1.5 pt-1 shadow-sm ${
                        card.faceUp
                          ? `bg-white border-slate-300 ${isRed(card.suit) ? 'text-red-600' : 'text-slate-900'} ${isSel ? 'ring-2 ring-amber-400' : ''}`
                          : 'bg-blue-900 border-blue-700 text-transparent'
                      }`}
                    >
                      {card.faceUp ? (
                        <>
                          <span>{rankLabel(card.rank)}</span>
                          <span>{card.suit}</span>
                        </>
                      ) : (
                        <span>·</span>
                      )}
                    </button>
                  );
                })
              )}
            </div>
          ))}
        </div>
      </div>

      {won && (
        <p className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
          Solitaire Cleared! Final Score: {score + 300}
        </p>
      )}
    </div>
  );
};

// 14. BLACKJACK 21
export const Blackjack21Game: React.FC<GameComponentProps> = ({ onGameOver }) => {
  const [chips, setChips] = useState(500);
  const [bet, setBet] = useState(50);
  const [deck, setDeck] = useState<Card[]>(() => createDeck());
  const [playerHand, setPlayerHand] = useState<Card[]>([]);
  const [dealerHand, setDealerHand] = useState<Card[]>([]);
  const [phase, setPhase] = useState<'BET' | 'PLAYER' | 'SETTLED'>('BET');
  const [message, setMessage] = useState('Place your bet to deal a hand.');

  const handValue = (hand: Card[]) => {
    let total = 0;
    let aces = 0;
    for (const c of hand) {
      if (c.rank === 1) {
        aces++;
        total += 11;
      } else {
        total += Math.min(10, c.rank);
      }
    }
    while (total > 21 && aces > 0) {
      total -= 10;
      aces--;
    }
    return total;
  };

  const dealHand = (wager: number) => {
    if (wager > chips) return;
    let d = deck.length < 15 ? createDeck() : [...deck];
    const p = [{ ...d.pop()!, faceUp: true }, { ...d.pop()!, faceUp: true }];
    const dl = [{ ...d.pop()!, faceUp: true }, { ...d.pop()!, faceUp: false }];
    setDeck(d);
    setBet(wager);
    setPlayerHand(p);
    setDealerHand(dl);
    playMoveTick();

    if (handValue(p) === 21) {
      const nextChips = chips + Math.round(wager * 1.5);
      setChips(nextChips);
      setDealerHand(dl.map((c) => ({ ...c, faceUp: true })));
      setPhase('SETTLED');
      setMessage('Natural Blackjack! Paid 3:2.');
      playWinFanfare();
      onGameOver(nextChips);
    } else {
      setPhase('PLAYER');
      setMessage('Hit, Stand, or Double Down.');
    }
  };

  const settleDealer = (pHand: Card[], wager: number) => {
    let d = [...deck];
    let dl = dealerHand.map((c) => ({ ...c, faceUp: true }));
    while (handValue(dl) < 17) {
      if (d.length === 0) d = createDeck();
      dl.push({ ...d.pop()!, faceUp: true });
    }
    setDeck(d);
    setDealerHand(dl);
    setPhase('SETTLED');

    const pv = handValue(pHand);
    const dv = handValue(dl);
    let nextChips = chips;
    if (pv > 21) {
      nextChips = Math.max(0, chips - wager);
      setMessage('Bust! Dealer takes the hand.');
      playGameOverSound();
    } else if (dv > 21 || pv > dv) {
      nextChips = chips + wager;
      setMessage(`You win +${wager} chips!`);
      playWinFanfare();
    } else if (pv < dv) {
      nextChips = Math.max(0, chips - wager);
      setMessage('Dealer wins this hand.');
      playGameOverSound();
    } else {
      setMessage('Push — bet returned.');
      playMoveTick();
    }
    setChips(nextChips);
    onGameOver(nextChips);
  };

  const hit = () => {
    if (phase !== 'PLAYER') return;
    const d = deck.length === 0 ? createDeck() : [...deck];
    const nextP = [...playerHand, { ...d.pop()!, faceUp: true }];
    setDeck(d);
    setPlayerHand(nextP);
    playMoveTick();
    if (handValue(nextP) >= 21) {
      settleDealer(nextP, bet);
    }
  };

  const doubleDown = () => {
    if (phase !== 'PLAYER' || chips < bet * 2 || playerHand.length !== 2) return;
    const d = deck.length === 0 ? createDeck() : [...deck];
    const nextP = [...playerHand, { ...d.pop()!, faceUp: true }];
    setDeck(d);
    setPlayerHand(nextP);
    setBet(bet * 2);
    settleDealer(nextP, bet * 2);
  };

  const renderCard = (c: Card, idx: number) => (
    <div
      key={idx}
      className={`w-14 h-20 rounded-lg border shadow-sm flex flex-col items-center justify-center font-bold text-base ${
        c.faceUp
          ? `bg-white border-slate-200 ${isRed(c.suit) ? 'text-red-600' : 'text-slate-900'}`
          : 'bg-blue-900 border-blue-700 text-blue-300'
      }`}
    >
      {c.faceUp ? (
        <>
          <span>{rankLabel(c.rank)}</span>
          <span>{c.suit}</span>
        </>
      ) : (
        <span>?</span>
      )}
    </div>
  );

  return (
    <div className="flex flex-col items-center gap-4 w-full max-w-lg">
      <div className="flex items-center justify-between w-full text-sm font-semibold tabular-nums">
        <span>Bankroll: <span className="font-mono text-emerald-600 dark:text-emerald-400">{chips} chips</span></span>
        {chips === 0 && (
          <button
            type="button"
            onClick={() => {
              setChips(500);
              setPhase('BET');
              setMessage('Bankroll refilled to 500 chips.');
            }}
            className="px-3 py-1 rounded-lg bg-amber-600 text-white text-xs font-semibold"
          >
            Rebuy 500
          </button>
        )}
      </div>

      <div className="w-full rounded-xl bg-emerald-900 border border-emerald-800 p-5 text-white space-y-5">
        <div>
          <div className="text-xs text-emerald-200 mb-2 font-medium">
            Dealer {phase === 'SETTLED' ? `(${handValue(dealerHand)})` : ''}
          </div>
          <div className="flex gap-2 min-h-[80px]">{dealerHand.map(renderCard)}</div>
        </div>

        <p className="text-sm font-semibold text-amber-300">{message}</p>

        <div>
          <div className="text-xs text-emerald-200 mb-2 font-medium">
            Your Hand {playerHand.length > 0 ? `(${handValue(playerHand)})` : ''}
          </div>
          <div className="flex gap-2 min-h-[80px]">{playerHand.map(renderCard)}</div>
        </div>
      </div>

      {phase !== 'PLAYER' ? (
        <div className="flex flex-wrap items-center justify-center gap-2">
          {[25, 50, 100].map((w) => (
            <button
              key={w}
              type="button"
              disabled={chips < w}
              onClick={() => dealHand(w)}
              className="px-4 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-40"
            >
              Deal {w}
            </button>
          ))}
        </div>
      ) : (
        <div className="flex items-center gap-2">
          <button type="button" onClick={hit} className="px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700">Hit</button>
          <button type="button" onClick={() => settleDealer(playerHand, bet)} className="px-5 py-2.5 rounded-lg bg-slate-800 text-white text-sm font-semibold hover:bg-slate-700">Stand</button>
          <button type="button" disabled={chips < bet * 2 || playerHand.length !== 2} onClick={doubleDown} className="px-4 py-2.5 rounded-lg bg-amber-600 text-white text-sm font-semibold disabled:opacity-40">Double</button>
        </div>
      )}
    </div>
  );
};

// 15. CONNECT FOUR
export const ConnectFourGame: React.FC<GameComponentProps> = ({ onGameOver }) => {
  const ROWS = 6;
  const COLS = 7;
  const [board, setBoard] = useState<number[][]>(() => Array.from({ length: ROWS }, () => Array(COLS).fill(0)));
  const [turn, setTurn] = useState<1 | 2>(1);
  const [winner, setWinner] = useState<0 | 1 | 2 | 3>(0); // 3 = draw
  const [moves, setMoves] = useState(0);

  const checkWinBoard = (b: number[][], player: number) => {
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (b[r][c] !== player) continue;
        const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
        for (const [dr, dc] of dirs) {
          let count = 1;
          for (let k = 1; k < 4; k++) {
            const nr = r + dr * k;
            const nc = c + dc * k;
            if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && b[nr][nc] === player) count++;
            else break;
          }
          if (count === 4) return true;
        }
      }
    }
    return false;
  };

  const dropInCol = useCallback((b: number[][], col: number, player: number) => {
    const copy = b.map((r) => [...r]);
    for (let r = ROWS - 1; r >= 0; r--) {
      if (copy[r][col] === 0) {
        copy[r][col] = player;
        return copy;
      }
    }
    return null;
  }, []);

  useEffect(() => {
    if (turn !== 2 || winner !== 0) return;
    const t = window.setTimeout(() => {
      const validCols = Array.from({ length: COLS }, (_, i) => i).filter((c) => board[0][c] === 0);
      if (validCols.length === 0) {
        setWinner(3);
        onGameOver(150);
        return;
      }
      // Heuristic bot: win > block > center
      let chosen = validCols[Math.floor(Math.random() * validCols.length)];
      for (const c of validCols) {
        const sim = dropInCol(board, c, 2);
        if (sim && checkWinBoard(sim, 2)) { chosen = c; break; }
      }
      if (chosen === undefined || !checkWinBoard(dropInCol(board, chosen, 2)!, 2)) {
        for (const c of validCols) {
          const sim = dropInCol(board, c, 1);
          if (sim && checkWinBoard(sim, 1)) { chosen = c; break; }
        }
      }
      const next = dropInCol(board, chosen, 2)!;
      setBoard(next);
      playMoveTick();
      if (checkWinBoard(next, 2)) {
        setWinner(2);
        playGameOverSound();
        onGameOver(100);
      } else if (next[0].every((v) => v !== 0)) {
        setWinner(3);
        onGameOver(200);
      } else {
        setTurn(1);
      }
    }, 520);
    return () => window.clearTimeout(t);
  }, [board, dropInCol, onGameOver, turn, winner]);

  const handlePlayerDrop = (col: number) => {
    if (turn !== 1 || winner !== 0) return;
    const next = dropInCol(board, col, 1);
    if (!next) return;
    const nextMoves = moves + 1;
    setBoard(next);
    setMoves(nextMoves);
    playMoveTick();

    if (checkWinBoard(next, 1)) {
      setWinner(1);
      playWinFanfare();
      onGameOver(Math.max(300, 650 - nextMoves * 12));
    } else if (next[0].every((v) => v !== 0)) {
      setWinner(3);
      onGameOver(200);
    } else {
      setTurn(2);
    }
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-center justify-between w-full max-w-sm text-sm font-semibold">
        <span>
          {winner === 1
            ? 'You Won!'
            : winner === 2
            ? 'Bot Won'
            : winner === 3
            ? 'Draw Game'
            : turn === 1
            ? 'Your Turn (Cobalt)'
            : 'Bot Thinking (Amber)...'}
        </span>
        <button
          type="button"
          onClick={() => {
            setBoard(Array.from({ length: ROWS }, () => Array(COLS).fill(0)));
            setTurn(1);
            setWinner(0);
            setMoves(0);
          }}
          className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold"
        >
          Reset
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1.5 p-3 rounded-xl bg-blue-900 border border-blue-800">
        {board.map((row, r) =>
          row.map((val, c) => (
            <button
              key={`${r}-${c}`}
              type="button"
              onClick={() => handlePlayerDrop(c)}
              className="w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-slate-950/60 flex items-center justify-center p-1 hover:bg-slate-900/80"
              aria-label={`Drop in column ${c + 1}`}
            >
              <span
                className={`w-full h-full rounded-full transition-colors ${
                  val === 1 ? 'bg-blue-400' : val === 2 ? 'bg-amber-400' : 'bg-transparent'
                }`}
              />
            </button>
          ))
        )}
      </div>
    </div>
  );
};

// 16. REVERSI (OTHELLO)
export const ReversiGame: React.FC<GameComponentProps> = ({ onGameOver }) => {
  const initBoard = () => {
    const b = Array.from({ length: 8 }, () => Array(8).fill(0));
    b[3][3] = 2; b[3][4] = 1;
    b[4][3] = 1; b[4][4] = 2;
    return b;
  };

  const [board, setBoard] = useState<number[][]>(() => initBoard());
  const [turn, setTurn] = useState<1 | 2>(1);
  const [over, setOver] = useState(false);

  const getFlips = (b: number[][], r: number, c: number, player: number) => {
    if (b[r][c] !== 0) return [];
    const opp = player === 1 ? 2 : 1;
    const flips: [number, number][] = [];
    const dirs = [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
    for (const [dr, dc] of dirs) {
      const line: [number, number][] = [];
      let nr = r + dr, nc = c + dc;
      while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && b[nr][nc] === opp) {
        line.push([nr, nc]);
        nr += dr; nc += dc;
      }
      if (line.length > 0 && nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && b[nr][nc] === player) {
        flips.push(...line);
      }
    }
    return flips;
  };

  const validMoves = (b: number[][], player: number) => {
    const res: { r: number; c: number; flips: [number, number][] }[] = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const flips = getFlips(b, r, c, player);
        if (flips.length > 0) res.push({ r, c, flips });
      }
    }
    return res;
  };

  const finishGame = useCallback((b: number[][]) => {
    setOver(true);
    const p1 = b.flat().filter((v) => v === 1).length;
    const p2 = b.flat().filter((v) => v === 2).length;
    if (p1 >= p2) playWinFanfare();
    else playGameOverSound();
    onGameOver(p1 * 12 + (p1 > p2 ? 150 : 0));
  }, [onGameOver]);

  useEffect(() => {
    if (turn !== 2 || over) return;
    const t = window.setTimeout(() => {
      const moves = validMoves(board, 2);
      if (moves.length === 0) {
        if (validMoves(board, 1).length === 0) finishGame(board);
        else setTurn(1);
        return;
      }
      // Prefer corners, otherwise max flips
      moves.sort((a, b) => {
        const aCorner = (a.r === 0 || a.r === 7) && (a.c === 0 || a.c === 7) ? 20 : 0;
        const bCorner = (b.r === 0 || b.r === 7) && (b.c === 0 || b.c === 7) ? 20 : 0;
        return b.flips.length + bCorner - (a.flips.length + aCorner);
      });
      const pick = moves[0];
      const next = board.map((row) => [...row]);
      next[pick.r][pick.c] = 2;
      pick.flips.forEach(([fr, fc]) => (next[fr][fc] = 2));
      setBoard(next);
      playMoveTick();
      if (validMoves(next, 1).length > 0) setTurn(1);
      else if (validMoves(next, 2).length === 0) finishGame(next);
    }, 550);
    return () => window.clearTimeout(t);
  }, [board, finishGame, over, turn]);

  const playerMoves = turn === 1 && !over ? validMoves(board, 1) : [];
  const p1Count = board.flat().filter((v) => v === 1).length;
  const p2Count = board.flat().filter((v) => v === 2).length;

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex items-center justify-between w-full max-w-sm text-sm font-semibold tabular-nums">
        <span>You (Dark): <span className="font-mono">{p1Count}</span></span>
        <span>Bot (Light): <span className="font-mono">{p2Count}</span></span>
        <button
          type="button"
          onClick={() => {
            setBoard(initBoard());
            setTurn(1);
            setOver(false);
          }}
          className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold"
        >
          Reset
        </button>
      </div>
      <div className="grid grid-cols-8 gap-1 p-2 rounded-xl bg-emerald-900 border border-emerald-800">
        {board.map((row, r) =>
          row.map((val, c) => {
            const move = playerMoves.find((m) => m.r === r && m.c === c);
            return (
              <button
                key={`${r}-${c}`}
                type="button"
                disabled={!move}
                onClick={() => {
                  if (!move) return;
                  const next = board.map((rw) => [...rw]);
                  next[r][c] = 1;
                  move.flips.forEach(([fr, fc]) => (next[fr][fc] = 1));
                  setBoard(next);
                  playMoveTick();
                  if (validMoves(next, 2).length > 0) setTurn(2);
                  else if (validMoves(next, 1).length === 0) finishGame(next);
                }}
                className="w-8 h-8 sm:w-10 sm:h-10 rounded bg-emerald-800 hover:bg-emerald-700/80 flex items-center justify-center"
              >
                {val !== 0 ? (
                  <span className={`w-6 h-6 sm:w-7 sm:h-7 rounded-full shadow-sm ${val === 1 ? 'bg-slate-950 border border-slate-700' : 'bg-white'}`} />
                ) : move ? (
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400/70" />
                ) : null}
              </button>
            );
          })
        )}
      </div>
      {over && (
        <p className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
          {p1Count > p2Count ? `Victory ${p1Count}-${p2Count}!` : `Match Finished ${p1Count}-${p2Count}`}
        </p>
      )}
    </div>
  );
};

// 17. GRAND CHECKERS
type CheckerPiece = 0 | 1 | 2 | 3 | 4; // 1=player, 3=player king, 2=bot, 4=bot king

export const CheckersGame: React.FC<GameComponentProps> = ({ onGameOver }) => {
  const initBoard = (): CheckerPiece[][] => {
    const b: CheckerPiece[][] = Array.from({ length: 8 }, () => Array(8).fill(0));
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if ((r + c) % 2 === 1) {
          if (r < 3) b[r][c] = 2;
          else if (r > 4) b[r][c] = 1;
        }
      }
    }
    return b;
  };

  const [board, setBoard] = useState<CheckerPiece[][]>(() => initBoard());
  const [selected, setSelected] = useState<[number, number] | null>(null);
  const [turn, setTurn] = useState<1 | 2>(1);
  const [winner, setWinner] = useState<0 | 1 | 2>(0);

  const isPlayerPiece = (p: CheckerPiece, player: 1 | 2) =>
    player === 1 ? p === 1 || p === 3 : p === 2 || p === 4;

  const getMovesForPiece = (b: CheckerPiece[][], r: number, c: number) => {
    const p = b[r][c];
    if (p === 0) return [];
    const owner: 1 | 2 = p === 1 || p === 3 ? 1 : 2;
    const isKing = p === 3 || p === 4;
    const dirs = isKing ? [-1, 1] : owner === 1 ? [-1] : [1];
    const moves: { tr: number; tc: number; cap?: [number, number] }[] = [];

    for (const dr of dirs) {
      for (const dc of [-1, 1]) {
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
          if (b[nr][nc] === 0) moves.push({ tr: nr, tc: nc });
          else if (!isPlayerPiece(b[nr][nc], owner)) {
            const jr = nr + dr, jc = nc + dc;
            if (jr >= 0 && jr < 8 && jc >= 0 && jc < 8 && b[jr][jc] === 0) {
              moves.push({ tr: jr, tc: jc, cap: [nr, nc] });
            }
          }
        }
      }
    }
    return moves;
  };

  const applyMove = (b: CheckerPiece[][], fr: number, fc: number, tr: number, tc: number, cap?: [number, number]) => {
    const next = b.map((row) => [...row]);
    let piece = next[fr][fc];
    next[fr][fc] = 0;
    if (cap) next[cap[0]][cap[1]] = 0;
    if (piece === 1 && tr === 0) piece = 3;
    if (piece === 2 && tr === 7) piece = 4;
    next[tr][tc] = piece;
    return next;
  };

  useEffect(() => {
    if (turn !== 2 || winner !== 0) return;
    const t = window.setTimeout(() => {
      const all: { fr: number; fc: number; tr: number; tc: number; cap?: [number, number] }[] = [];
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          if (isPlayerPiece(board[r][c], 2)) {
            getMovesForPiece(board, r, c).forEach((m) => all.push({ fr: r, fc: c, ...m }));
          }
        }
      }
      if (all.length === 0) {
        setWinner(1);
        playWinFanfare();
        onGameOver(600);
        return;
      }
      const caps = all.filter((m) => m.cap);
      const pool = caps.length > 0 ? caps : all;
      const pick = pool[Math.floor(Math.random() * pool.length)];
      const next = applyMove(board, pick.fr, pick.fc, pick.tr, pick.tc, pick.cap);
      setBoard(next);
      playMoveTick();

      const p1Alive = next.flat().some((p) => p === 1 || p === 3);
      if (!p1Alive) {
        setWinner(2);
        playGameOverSound();
        onGameOver(150);
      } else {
        setTurn(1);
      }
    }, 520);
    return () => window.clearTimeout(t);
  }, [board, onGameOver, turn, winner]);

  const activeMoves = selected ? getMovesForPiece(board, selected[0], selected[1]) : [];

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex items-center justify-between w-full max-w-sm text-sm font-semibold">
        <span>
          {winner === 1 ? 'Victory!' : winner === 2 ? 'Bot Won' : turn === 1 ? 'Your Turn (Cobalt)' : 'Bot Moving...'}
        </span>
        <button
          type="button"
          onClick={() => {
            setBoard(initBoard());
            setSelected(null);
            setTurn(1);
            setWinner(0);
          }}
          className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold"
        >
          Reset
        </button>
      </div>

      <div className="grid grid-cols-8 border-2 border-slate-700 rounded-lg overflow-hidden">
        {board.map((row, r) =>
          row.map((val, c) => {
            const darkSq = (r + c) % 2 === 1;
            const isSel = selected?.[0] === r && selected?.[1] === c;
            const targetMove = activeMoves.find((m) => m.tr === r && m.tc === c);
            return (
              <button
                key={`${r}-${c}`}
                type="button"
                disabled={!darkSq || turn !== 1 || winner !== 0}
                onClick={() => {
                  if (targetMove && selected) {
                    const next = applyMove(board, selected[0], selected[1], r, c, targetMove.cap);
                    setBoard(next);
                    setSelected(null);
                    playScoreChime();
                    const p2Alive = next.flat().some((p) => p === 2 || p === 4);
                    if (!p2Alive) {
                      setWinner(1);
                      playWinFanfare();
                      onGameOver(650);
                    } else {
                      setTurn(2);
                    }
                  } else if (isPlayerPiece(val, 1)) {
                    setSelected([r, c]);
                  }
                }}
                className={`w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center ${
                  darkSq ? 'bg-slate-800' : 'bg-slate-200 dark:bg-slate-600'
                } ${isSel ? 'ring-2 ring-inset ring-blue-400' : ''}`}
              >
                {val !== 0 ? (
                  <span
                    className={`w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center text-[10px] font-bold text-white shadow ${
                      val === 1 || val === 3 ? 'bg-blue-600 border border-blue-400' : 'bg-amber-600 border border-amber-400'
                    }`}
                  >
                    {val === 3 || val === 4 ? 'K' : ''}
                  </span>
                ) : targetMove ? (
                  <span className="w-3 h-3 rounded-full bg-emerald-400" />
                ) : null}
              </button>
            );
          })
        )}
      </div>
    </div>
  );
};
