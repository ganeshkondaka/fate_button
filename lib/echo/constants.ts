// ─── Timing ───────────────────────────────────────────────────────────────────
/** Fixed logic tick duration in ms (12 ticks/sec) */
export const TICK_RATE_MS = 1000 / 12;

// ─── World ────────────────────────────────────────────────────────────────────
/** How many characters wide each level string is */
export const WORLD_WIDTH = 120;
/** How many columns are shown in the viewport at once */
export const VIEW_WIDTH = 60;
/** Half of VIEW_WIDTH — player is kept centred */
export const VIEW_HALF = VIEW_WIDTH / 2;

// ─── Player ───────────────────────────────────────────────────────────────────
/** How many ticks a single jump lasts (passes over obstacles) */
export const JUMP_DURATION_TICKS = 5;
/** Whether the player auto-drifts right each tick when no input given */
export const AUTO_MOVE_RIGHT_DEFAULT = true;

// ─── Ghosts ───────────────────────────────────────────────────────────────────
/** Maximum number of ghosts stored; oldest are pruned beyond this */
export const GHOST_CAP = 20;

// ─── Storage ─────────────────────────────────────────────────────────────────
export const STORAGE_KEY = 'echoWorld:ghostsV1';

// ─── Levels (5 predefined, increasing difficulty) ────────────────────────────
// Width must equal WORLD_WIDTH (120 chars each).
// Tiles:  . empty   # wall   ^ spike   $ goal   _ (ground — same as .)
// Player starts at x = 2 by convention.
export const LEVELS: string[] = [
  // Level 1 — gentle intro
  '....................#....^......#.......^.....#..............^..........#.....^............$...............!.......',

  // Level 2 — tighter clusters
  '................##...^.....#.^.....##......^.....#....^.^.......##....^.....#.........^.....##...^.......$......!.',

  // Level 3 — longer walls, triple spikes
  '.............###.....^^.....##.......^.^.....###....^^.......#.....^.^.^.....##.....^^^.......#...^......$......!!',

  // Level 4 — maze-like   
  '........#.#.....^^.###.....^.^....#.##....^^^....#.#.^.....##.....^.^.^...###.....^^^..#.^.....#....^....$.......',

  // Level 5 — gauntlet
  '.......##.^.##.^.^.##.^^^.###.^.^.###.^^^.##.^.^.#.^^^.##.#.^.^.###.^^^.##.^.^.#.^^^.##.^..^.#..^^..#...$......',
];

// Trim / pad all levels to exact WORLD_WIDTH (safety)
for (let i = 0; i < LEVELS.length; i++) {
  const lvl = LEVELS[i].replace(/!/g, '.'); // strip any accidental extras
  LEVELS[i] = lvl.slice(0, WORLD_WIDTH).padEnd(WORLD_WIDTH, '.');
}
