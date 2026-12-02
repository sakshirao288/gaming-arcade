import React from 'react';
import {
  AsteroidDriftGame,
  BrickBreakerGame,
  FlappyGlideGame,
  HorizonRunnerGame,
  NeonSnakeGame,
  StarfieldInvadersGame,
} from './arcadeGames';
import {
  Blackjack21Game,
  CheckersGame,
  ConnectFourGame,
  KlondikeSolitaireGame,
  ReversiGame,
} from './cardBoardGames';
import {
  Game2048,
  LightsOutGame,
  MinesweeperGame,
  Sliding15Game,
  SudokuGame,
  TetrisGame,
} from './puzzleGames';
import {
  ReactionTimerGame,
  SpeedMathBlitzGame,
  WhackAMoleGame,
} from './reflexMathGames';
import { GameComponentProps } from './types';
import {
  MemoryPairsGame,
  SimonEchoGame,
  WordGuessGame,
  WordSearchGame,
} from './wordMemoryGames';

export const GAME_COMPONENTS: Record<string, React.FC<GameComponentProps>> = {
  snake: NeonSnakeGame,
  breakout: BrickBreakerGame,
  invaders: StarfieldInvadersGame,
  asteroids: AsteroidDriftGame,
  flappy: FlappyGlideGame,
  runner: HorizonRunnerGame,
  game2048: Game2048,
  minesweeper: MinesweeperGame,
  tetris: TetrisGame,
  sudoku: SudokuGame,
  lightsout: LightsOutGame,
  sliding15: Sliding15Game,
  solitaire: KlondikeSolitaireGame,
  blackjack: Blackjack21Game,
  connect4: ConnectFourGame,
  reversi: ReversiGame,
  checkers: CheckersGame,
  wordguess: WordGuessGame,
  memory: MemoryPairsGame,
  simon: SimonEchoGame,
  wordsearch: WordSearchGame,
  whackamole: WhackAMoleGame,
  reaction: ReactionTimerGame,
  mathblitz: SpeedMathBlitzGame,
};
