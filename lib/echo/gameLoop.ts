import {
  PlayerState, World, Ghost, InputState,
  CollisionResult, RunTick, GameState,
} from './types';
import { JUMP_DURATION_TICKS } from './constants';
import { getTileAt, ghostPositionAt } from './worldGen';

// ─── Input → player movement ──────────────────────────────────────────────────

/**
 * Apply one tick of input to the player, returning the next PlayerState.
 * Collision with walls is handled here (blocks movement).
 * Jump lets the player pass over obstacles for JUMP_DURATION_TICKS.
 */
export function applyInput(
  player:       PlayerState,
  input:        InputState,
  world:        World,
  autoMoveRight: boolean,
): PlayerState {
  let { x, isJumping, jumpRemaining } = player;

  // ── Start a jump ─────────────────────────────────────────────────────────
  if (input.jump && !isJumping) {
    isJumping      = true;
    jumpRemaining  = JUMP_DURATION_TICKS;
  }

  // ── Determine intended movement ───────────────────────────────────────────
  let dx = 0;
  if (input.left)        dx = -1;
  else if (input.right)  dx =  1;
  else if (autoMoveRight) dx =  1; // auto-drift right

  // ── Apply movement with wall collision ────────────────────────────────────
  if (dx !== 0) {
    const targetX = x + dx;
    const tile    = getTileAt(world, targetX);

    if (tile === '#' && !isJumping) {
      // Blocked — stay in place
    } else {
      x = Math.max(0, Math.min(world.width - 1, targetX));
    }
  }

  return { x, isJumping, jumpRemaining };
}

/** Decrement jump timer; clear isJumping when it expires. */
export function updateJump(player: PlayerState): PlayerState {
  if (!player.isJumping) return player;
  const jumpRemaining = player.jumpRemaining - 1;
  return {
    ...player,
    jumpRemaining,
    isJumping: jumpRemaining > 0,
  };
}

// ─── Collision detection ──────────────────────────────────────────────────────

/**
 * Check collisions at the player's *current* (already moved) position.
 * Order: spike → ghost overlap → goal → wall (wall is already handled in applyInput).
 */
export function checkCollisions(
  player: PlayerState,
  world:  World,
  ghosts: Ghost[],
  tick:   number,
): CollisionResult {
  const tile = getTileAt(world, player.x);

  // Spikes kill even during jump (configurable — here always deadly)
  if (tile === '^') {
    return { blocked: false, died: true, won: false };
  }

  // Goal
  if (tile === '$') {
    return { blocked: false, died: false, won: true };
  }

  // Ghost overlap — any ghost at same x this tick kills player
  for (const ghost of ghosts) {
    const gx = ghostPositionAt(ghost, tick);
    if (gx === player.x) {
      return { blocked: false, died: true, won: false };
    }
  }

  // Wall while not jumping — we already blocked movement, so this is safe
  if (tile === '#' && !player.isJumping) {
    return { blocked: true, died: false, won: false };
  }

  return { blocked: false, died: false, won: false };
}

// ─── Tick recorder ────────────────────────────────────────────────────────────

/** Determine the action label for this tick based on raw input. */
export function detectAction(input: InputState): RunTick['action'] {
  if (input.jump)  return 'jump';
  if (input.left)  return 'left';
  if (input.right) return 'right';
  return 'none';
}

// ─── Master tick ─────────────────────────────────────────────────────────────

/**
 * Produce the next GameState from the current state + buffered input.
 * Does NOT mutate. Does NOT trigger ghost-saving (caller handles persistence).
 *
 * Returns the next state. If `died` or `won` are true, the caller should
 * call `onDeath()` / `onWin()` to create a ghost and reset for the next run.
 */
export function advanceTick(state: GameState, input: InputState): GameState {
  if (!state.running || state.gameOver || state.won) return state;

  const { world, ghosts, tick, currentRun, autoMoveRight } = state;

  // 1. Apply input
  let player = applyInput(state.player, input, world, autoMoveRight);

  // 2. Advance jump state
  player = updateJump(player);

  // 3. Record this tick
  const action = detectAction(input);
  const newRun: RunTick[] = [...currentRun, { x: player.x, action }];

  // 4. Check collisions
  const col = checkCollisions(player, world, ghosts, tick + 1);

  return {
    ...state,
    player,
    tick:        tick + 1,
    currentRun:  newRun,
    gameOver:    col.died,
    won:         col.won,
    running:     !col.died && !col.won,
  };
}
