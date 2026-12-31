import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Chess, Square, Move } from 'chess.js';
import type { ChessColor, BoardConfig, GameResult } from '@/types/chess';
import { createGame, getGameState, makeMove, undoMove, detectOpening } from '@/lib/chess';
import { playSound } from '@/lib/sound';
import type { OpponentId } from '@/lib/opponents/cast';
import { clearSavedGame, loadSavedGame, saveGame } from '@/lib/saved-game';
import { LIVE_INDEX, indexForPly, viewedPly } from '@/lib/history-nav';

/**
 * Main game state store using Zustand
 * Handles chess game logic, move history, and board configuration
 */

// Game mode types
export type GameMode = 'free' | 'vsComputer' | 'puzzle' | 'lesson' | 'analysis' | 'study';

interface GameState {
  // Chess.js instance (not persisted)
  game: Chess;

  // Game configuration
  mode: GameMode;
  playerColor: ChessColor;
  computerElo: number;
  /** Who the computer plays as. Changes only with a new game. */
  opponent: OpponentId;

  // Board state
  fen: string;
  turn: ChessColor;
  isGameOver: boolean;
  isCheck: boolean;
  isCheckmate: boolean;
  isStalemate: boolean;
  isDraw: boolean;
  result: GameResult | null;
  /** Whether this finished game already counts in the player's stats. */
  resultRecorded: boolean;

  // Move history
  history: Move[];
  historyIndex: number; // Last move shown; see lib/history-nav

  // UI state
  selectedSquare: Square | null;
  legalMoves: Square[];
  lastMove: { from: Square; to: Square } | null;
  premove: { from: Square; to: Square } | null;

  // Analysis state
  showAnalysis: boolean;
  evaluation: number | null;
  bestMove: string | null;

  // Opening detection
  openingName: string | null;
  openingEco: string | null;

  // Board configuration
  config: BoardConfig;
}

interface GameActions {
  // Game setup
  newGame: (fen?: string) => void;
  /** Pick up the unfinished game this browser saved. False if there is none. */
  resumeSavedGame: () => boolean;
  markResultRecorded: () => void;
  setMode: (mode: GameMode) => void;
  setPlayerColor: (color: ChessColor) => void;
  setComputerElo: (elo: number) => void;
  setOpponent: (opponent: OpponentId) => void;
  loadPgn: (pgn: string) => void;
  loadFen: (fen: string) => void;

  // Moves
  selectSquare: (square: Square | null) => void;
  movePiece: (from: Square, to: Square, promotion?: string, isEngineMove?: boolean) => boolean;
  undo: () => void;
  redo: () => void;
  goToMove: (index: number) => void;
  stepBack: () => void;
  stepForward: () => void;

  // Board config
  flipBoard: () => void;
  setOrientation: (color: ChessColor) => void;
  toggleCoordinates: () => void;
  toggleHighlightMoves: () => void;

  // Analysis
  setEvaluation: (evaluation: number | null) => void;
  setBestMove: (move: string | null) => void;
  toggleAnalysis: () => void;

  // Utility
  getPgn: () => string;
  getFen: () => string;
  reset: () => void;
}

const initialConfig: BoardConfig = {
  orientation: 'w',
  showCoordinates: true,
  highlightMoves: true,
  animationDuration: 200,
};

const createInitialState = (): Omit<GameState, 'game'> => ({
  mode: 'free',
  playerColor: 'w',
  // New players start against the gentlest opponent ("Beginner", 800) so a first
  // game isn't a blowout; the difficulty selector is one click away. Returning
  // users keep their own choice (computerElo is persisted).
  computerElo: 800,
  opponent: 'classic',
  fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
  turn: 'w',
  isGameOver: false,
  isCheck: false,
  isCheckmate: false,
  isStalemate: false,
  isDraw: false,
  result: null,
  resultRecorded: false,
  history: [],
  historyIndex: -1,
  selectedSquare: null,
  legalMoves: [],
  lastMove: null,
  premove: null,
  showAnalysis: false,
  evaluation: null,
  bestMove: null,
  openingName: null,
  openingEco: null,
  config: initialConfig,
});

export const useGameStore = create<GameState & GameActions>()(
  persist(
    (set, get) => ({
      ...createInitialState(),
      game: new Chess(),

      // === Game Setup ===

      newGame: (fen?: string) => {
        const game = createGame(fen);
        const state = getGameState(game);

        set({
          game,
          fen: state.fen,
          turn: state.turn,
          isGameOver: false,
          isCheck: false,
          isCheckmate: false,
          isStalemate: false,
          isDraw: false,
          result: null,
          resultRecorded: false,
          history: [],
          historyIndex: -1,
          selectedSquare: null,
          legalMoves: [],
          lastMove: null,
          premove: null,
          evaluation: null,
          bestMove: null,
          openingName: null,
          openingEco: null,
        });
      },

      resumeSavedGame: () => {
        const saved = loadSavedGame();
        if (!saved) return false;

        const { game, playerColor } = saved;
        const state = getGameState(game);
        const last = state.history[state.history.length - 1];
        const opening = detectOpening(game);
        set({
          game,
          mode: 'vsComputer',
          playerColor,
          fen: state.fen,
          turn: state.turn,
          history: state.history,
          historyIndex: LIVE_INDEX,
          isGameOver: false,
          isCheck: state.isCheck,
          isCheckmate: false,
          isStalemate: false,
          isDraw: false,
          result: null,
          resultRecorded: false,
          selectedSquare: null,
          legalMoves: [],
          lastMove: { from: last.from, to: last.to },
          premove: null,
          evaluation: null,
          bestMove: null,
          openingName: opening?.name ?? null,
          openingEco: opening?.eco ?? null,
        });
        return true;
      },

      markResultRecorded: () => set({ resultRecorded: true }),

      setMode: (mode) => set({ mode }),

      setPlayerColor: (color) => {
        set({
          playerColor: color,
          config: { ...get().config, orientation: color },
        });
      },

      setComputerElo: (elo) => set({ computerElo: elo }),

      setOpponent: (opponent) => set({ opponent }),

      loadPgn: (pgn) => {
        const game = new Chess();
        try {
          game.loadPgn(pgn);
          const state = getGameState(game);
          const opening = detectOpening(game);

          set({
            game,
            fen: state.fen,
            turn: state.turn,
            history: state.history,
            historyIndex: -1,
            isGameOver: state.isGameOver,
            isCheck: state.isCheck,
            isCheckmate: state.isCheckmate,
            isStalemate: state.isStalemate,
            isDraw: state.isDraw,
            result: state.result || null,
            lastMove:
              state.history.length > 0
                ? {
                    from: state.history[state.history.length - 1].from,
                    to: state.history[state.history.length - 1].to,
                  }
                : null,
            openingName: opening?.name || null,
            openingEco: opening?.eco || null,
          });
        } catch (e) {
          console.error('Failed to load PGN:', e);
        }
      },

      loadFen: (fen) => {
        try {
          const game = new Chess(fen);
          const state = getGameState(game);

          set({
            game,
            fen: state.fen,
            turn: state.turn,
            history: [],
            historyIndex: -1,
            isGameOver: state.isGameOver,
            isCheck: state.isCheck,
            isCheckmate: state.isCheckmate,
            isStalemate: state.isStalemate,
            isDraw: state.isDraw,
            result: state.result || null,
            lastMove: null,
            selectedSquare: null,
            legalMoves: [],
          });
        } catch (e) {
          console.error('Failed to load FEN:', e);
        }
      },

      // === Moves ===

      selectSquare: (square) => {
        const { game, turn, playerColor, mode, selectedSquare } = get();

        if (!square) {
          set({ selectedSquare: null, legalMoves: [] });
          return;
        }

        // If there's already a selected square, try to move
        if (selectedSquare) {
          const success = get().movePiece(selectedSquare, square);
          if (success) return;
        }

        // Select the square if it has a piece of the correct color
        const piece = game.get(square);
        if (piece && piece.color === turn) {
          // In vsComputer mode, only allow selecting player's pieces
          if (mode === 'vsComputer' && piece.color !== playerColor) {
            return;
          }

          const moves = game.moves({ square, verbose: true });
          set({
            selectedSquare: square,
            legalMoves: moves.map((m) => m.to),
          });
        } else {
          set({ selectedSquare: null, legalMoves: [] });
        }
      },

      movePiece: (from, to, promotion = 'q', isEngineMove = false) => {
        const { game, mode, playerColor, turn } = get();

        // In vsComputer mode, reject the human's input on the computer's turn —
        // but let engine-issued moves through (they're the computer's move).
        if (!isEngineMove && mode === 'vsComputer' && turn !== playerColor) {
          return false;
        }

        const move = makeMove(game, from, to, promotion as any);
        if (!move) return false;

        const state = getGameState(game);
        const opening = detectOpening(game);

        playSound(
          state.isGameOver
            ? 'gameEnd'
            : state.isCheck
            ? 'check'
            : move.captured
            ? 'capture'
            : 'move'
        );

        set({
          fen: state.fen,
          turn: state.turn,
          history: state.history,
          historyIndex: -1,
          isGameOver: state.isGameOver,
          isCheck: state.isCheck,
          isCheckmate: state.isCheckmate,
          isStalemate: state.isStalemate,
          isDraw: state.isDraw,
          result: state.result || null,
          selectedSquare: null,
          legalMoves: [],
          lastMove: { from, to },
          openingName: opening?.name || get().openingName,
          openingEco: opening?.eco || get().openingEco,
          // Keep the previous evaluation until fresh analysis arrives — nulling
          // it here made the eval bar snap to 0.0 on every single move.
          bestMove: null,
        });

        return true;
      },

      undo: () => {
        const { game, historyIndex, mode, playerColor } = get();

        // If we're viewing history, go back one move
        if (historyIndex !== LIVE_INDEX) {
          get().stepBack();
          return;
        }

        // Undo the last move
        const move = undoMove(game);
        if (!move) return;

        // In vsComputer mode, take back the whole move pair so it's the
        // player's turn again — undoing a single ply would leave the engine
        // to move, and it would immediately replay a reply, making undo a
        // no-op from the player's perspective.
        if (mode === 'vsComputer' && game.turn() !== playerColor) {
          undoMove(game);
        }

        const state = getGameState(game);

        set({
          fen: state.fen,
          turn: state.turn,
          history: state.history,
          isGameOver: state.isGameOver,
          isCheck: state.isCheck,
          isCheckmate: state.isCheckmate,
          isStalemate: state.isStalemate,
          isDraw: state.isDraw,
          result: state.result || null,
          resultRecorded: false,
          lastMove:
            state.history.length > 0
              ? {
                  from: state.history[state.history.length - 1].from,
                  to: state.history[state.history.length - 1].to,
                }
              : null,
          selectedSquare: null,
          legalMoves: [],
        });
      },

      redo: () => {
        get().stepForward();
      },

      stepBack: () => {
        const { historyIndex, history, goToMove } = get();
        const ply = viewedPly(historyIndex, history.length);
        if (ply > 0) goToMove(indexForPly(ply - 1, history.length));
      },

      stepForward: () => {
        const { historyIndex, history, goToMove } = get();
        if (historyIndex === LIVE_INDEX) return;
        const ply = viewedPly(historyIndex, history.length);
        goToMove(indexForPly(ply + 1, history.length));
      },

      goToMove: (index) => {
        const { history } = get();

        // Replay up to the requested ply, from wherever this game started.
        const game = new Chess(history[0]?.before);
        const movesToReplay = history.slice(0, viewedPly(index, history.length));

        for (const move of movesToReplay) {
          game.move(move);
        }

        const state = getGameState(game);

        set({
          game,
          fen: state.fen,
          turn: state.turn,
          historyIndex: index,
          isCheck: state.isCheck,
          lastMove:
            movesToReplay.length > 0
              ? {
                  from: movesToReplay[movesToReplay.length - 1].from,
                  to: movesToReplay[movesToReplay.length - 1].to,
                }
              : null,
          selectedSquare: null,
          legalMoves: [],
        });
      },

      // === Board Config ===

      flipBoard: () => {
        set((state) => ({
          config: {
            ...state.config,
            orientation: state.config.orientation === 'w' ? 'b' : 'w',
          },
        }));
      },

      setOrientation: (color) => {
        set((state) => ({
          config: { ...state.config, orientation: color },
        }));
      },

      toggleCoordinates: () => {
        set((state) => ({
          config: { ...state.config, showCoordinates: !state.config.showCoordinates },
        }));
      },

      toggleHighlightMoves: () => {
        set((state) => ({
          config: { ...state.config, highlightMoves: !state.config.highlightMoves },
        }));
      },

      // === Analysis ===

      setEvaluation: (evaluation) => set({ evaluation }),

      setBestMove: (move) => set({ bestMove: move }),

      toggleAnalysis: () => set((state) => ({ showAnalysis: !state.showAnalysis })),

      // === Utility ===

      getPgn: () => {
        const { game, history, historyIndex } = get();
        if (historyIndex === LIVE_INDEX) return game.pgn();
        // The board holds an earlier position while browsing; export it all.
        const full = new Chess(history[0]?.before);
        for (const move of history) full.move(move);
        return full.pgn();
      },

      getFen: () => get().game.fen(),

      reset: () => {
        set({
          ...createInitialState(),
          game: new Chess(),
        });
      },
    }),
    {
      name: 'chess-game-storage',
      partialize: (state) => ({
        // Only persist configuration, not game state
        config: state.config,
        computerElo: state.computerElo,
        opponent: state.opponent,
        playerColor: state.playerColor,
      }),
    }
  )
);

// Keep the unfinished game in localStorage. It has its own key, written only when
// the moves change, so another tab changing a setting can't overwrite it.
useGameStore.subscribe((state, previous) => {
  if (state.history === previous.history || state.mode !== 'vsComputer') return;
  if (state.history.length === 0 || state.isGameOver) clearSavedGame();
  else saveGame(state.history, state.playerColor);
});
