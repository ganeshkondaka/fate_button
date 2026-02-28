// ─── Tile characters ──────────────────────────────────────────────────────────
export type TileChar = '.' | '#' | '^' | '$' | '_' | ' ';

// ─── World / Level ────────────────────────────────────────────────────────────
export interface World {
  /** Full tile string, length === width */
  tiles: string;
  width: number;
  levelId?: string;
}

// ─── Player ───────────────────────────────────────────────────────────────────
export interface PlayerState {
  /** World x-position (integer index into world.tiles) */
  x: number;
  isJumping: boolean;
  /** Ticks remaining in current jump */
  jumpRemaining: number;
}

// ─── Per-tick record ──────────────────────────────────────────────────────────
export interface RunTick {
  x: number;
  action: 'none' | 'jump' | 'left' | 'right';
}

// ─── Ghost (replay of a previous run) ────────────────────────────────────────
export interface Ghost {
  /** Unique id (crypto.randomUUID) */
  id: string;
  /** Global tick at which this ghost starts replaying (usually 0) */
  startTick: number;
  ticks: RunTick[];
  runMeta: {
    diedAtTick?: number;
    createdAt: number;
    runNumber: number;
  };
}

// ─── Buffered keyboard input (captured between ticks) ────────────────────────
export interface InputState {
  left:  boolean;
  right: boolean;
  /** True for exactly one tick after Space is pressed */
  jump:  boolean;
}

// ─── Collision result ─────────────────────────────────────────────────────────
export interface CollisionResult {
  blocked: boolean; // movement was blocked by a wall
  died:    boolean; // hit spike or ghost
  won:     boolean; // reached goal
}

// ─── Full game state ──────────────────────────────────────────────────────────
export interface GameState {
  world:      World;
  player:     PlayerState;
  ghosts:     Ghost[];
  tick:       number;        // global tick counter
  running:    boolean;
  gameOver:   boolean;
  won:        boolean;
  runNumber:  number;
  /** Ticks for the run currently in progress (reset on death/win) */
  currentRun: RunTick[];
  autoMoveRight: boolean;
}
