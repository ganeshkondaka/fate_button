'use client';
import React, {
  createContext,
  useContext,
  useReducer,
  Dispatch,
  ReactNode,
} from 'react';
import { GameState, InputState, Ghost } from './types';
import { AUTO_MOVE_RIGHT_DEFAULT } from './constants';
import { getLevel } from './worldGen';
import { advanceTick } from './gameLoop';
import { loadGhosts, addAndSaveGhost, clearGhosts as storageClearGhosts } from './ghostStorage';

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Make an initial PlayerState, placed at x=2. */
function makePlayer() {
  return { x: 2, isJumping: false, jumpRemaining: 0 };
}

/** Build the initial GameState for run #N. */
function makeInitialState(runNumber: number, ghosts: Ghost[]): GameState {
  return {
    world:         getLevel(runNumber),
    player:        makePlayer(),
    ghosts,
    tick:          0,
    running:       true,
    gameOver:      false,
    won:           false,
    runNumber,
    currentRun:    [],
    autoMoveRight: AUTO_MOVE_RIGHT_DEFAULT,
  };
}

// ─── Actions ──────────────────────────────────────────────────────────────────

export type EchoAction =
  | { type: 'TICK'; payload: InputState }
  | { type: 'RESET' }
  | { type: 'CLEAR_GHOSTS' }
  | { type: 'SET_AUTO_MOVE'; payload: boolean };

// ─── Reducer ──────────────────────────────────────────────────────────────────

function echoReducer(state: GameState, action: EchoAction): GameState {
  switch (action.type) {

    case 'TICK': {
      if (!state.running) return state;

      const next = advanceTick(state, action.payload);

      // ── On death: convert run to ghost and start fresh ─────────────────
      if (next.gameOver) {
        const ghost: Ghost = {
          id:        crypto.randomUUID(),
          startTick: 0,
          ticks:     next.currentRun,
          runMeta: {
            diedAtTick: next.tick,
            createdAt:  Date.now(),
            runNumber:  state.runNumber,
          },
        };
        const updatedGhosts = addAndSaveGhost(state.ghosts, ghost);
        // Return with gameOver=true so the component shows the death screen
        return { ...next, ghosts: updatedGhosts };
      }

      // ── On win: flag, keep state, wait for RESET ───────────────────────
      if (next.won) return next;

      return next;
    }

    case 'RESET': {
      const nextRun = state.runNumber + 1;
      // Keep existing ghosts
      return makeInitialState(nextRun, state.ghosts);
    }

    case 'CLEAR_GHOSTS': {
      storageClearGhosts();
      return { ...state, ghosts: [] };
    }

    case 'SET_AUTO_MOVE': {
      return { ...state, autoMoveRight: action.payload };
    }

    default:
      return state;
  }
}

// ─── Context ──────────────────────────────────────────────────────────────────

interface EchoContextValue {
  state:    GameState;
  dispatch: Dispatch<EchoAction>;
}

const EchoGameContext = createContext<EchoContextValue | null>(null);

/** Wrap your tree with this to provide game state + dispatch. */
export function EchoGameProvider({ children }: { children: ReactNode }): ReactNode {
  const initialGhosts = loadGhosts();
  const [state, dispatch] = useReducer(
    echoReducer,
    undefined,
    () => makeInitialState(0, initialGhosts),
  );

  // Use createElement so this file stays .ts (no JSX transform needed)
  return React.createElement(
    EchoGameContext.Provider,
    { value: { state, dispatch } },
    children,
  );
}

/** Access game state and dispatch from any child component. */
export function useEchoGame(): EchoContextValue {
  const ctx = useContext(EchoGameContext);
  if (!ctx) throw new Error('useEchoGame must be used inside EchoGameProvider');
  return ctx;
}
