import { World, PlayerState, Ghost, TileChar } from './types';
import { LEVELS, WORLD_WIDTH, VIEW_WIDTH, VIEW_HALF } from './constants';

// ─── World construction ───────────────────────────────────────────────────────

/** Parse a raw tile string into a World object. */
export function parseWorld(tiles: string, levelId?: string): World {
  // Ensure exactly WORLD_WIDTH chars
  const normalised = tiles.slice(0, WORLD_WIDTH).padEnd(WORLD_WIDTH, '.');
  return { tiles: normalised, width: WORLD_WIDTH, levelId };
}

/** Return the World for a given run number (cycles through LEVELS). */
export function getLevel(runNumber: number): World {
  const idx = Math.min(
    Math.floor(runNumber / 3), // stay on each level for 3 runs
    LEVELS.length - 1,
  );
  return parseWorld(LEVELS[idx], `level-${idx + 1}`);
}

/** Return the tile character at world position x. */
export function getTileAt(world: World, x: number): TileChar {
  if (x < 0 || x >= world.width) return '#'; // treat out-of-bounds as wall
  const ch = world.tiles[x];
  // Normalise '_' → '.' (both are empty/ground)
  return (ch === '_' ? '.' : ch) as TileChar;
}

// ─── Viewport rendering ───────────────────────────────────────────────────────

/** A single rendered cell: the character + its CSS class for colouring. */
export interface RenderedCell {
  char:      string;
  className: string;
}

/**
 * Build a fixed-width array of RenderedCell for the current frame.
 *
 * Camera keeps the player centred; clamps at world edges.
 *
 * Returns:
 *   - row 0: the single game line
 *   - row 1: a decorative underground/ground line (flat ─ chars)
 */
export function renderViewport(
  world:   World,
  player:  PlayerState,
  ghosts:  Ghost[],
  tick:    number,
): { line: RenderedCell[]; groundLine: string } {
  // ── Camera ────────────────────────────────────────────────────────────────
  let camStart = player.x - VIEW_HALF;
  camStart = Math.max(0, Math.min(world.width - VIEW_WIDTH, camStart));

  // ── Build ghost position set for this tick ────────────────────────────────
  const ghostPositions = new Set<number>();
  for (const ghost of ghosts) {
    const pos = ghostPositionAt(ghost, tick);
    if (pos !== null) ghostPositions.add(pos);
  }

  // ── Build cell array ──────────────────────────────────────────────────────
  const line: RenderedCell[] = [];
  for (let col = 0; col < VIEW_WIDTH; col++) {
    const wx = camStart + col; // world x for this column

    if (wx === player.x) {
      line.push({ char: '@', className: 'echo-player' });
    } else if (ghostPositions.has(wx)) {
      line.push({ char: 'E', className: 'echo-ghost' });
    } else {
      const tile = world.tiles[wx] ?? '.';
      line.push({
        char:      tile === '.' || tile === '_' ? '·' : tile, // faint dot for empty
        className: tileClass(tile as TileChar),
      });
    }
  }

  // ── Ground decoration line ────────────────────────────────────────────────
  const groundLine = '─'.repeat(VIEW_WIDTH);

  return { line, groundLine };
}

/** Given a ghost and the current global tick, return its world-x or null. */
export function ghostPositionAt(ghost: Ghost, globalTick: number): number | null {
  const index = globalTick - ghost.startTick;
  if (index < 0 || index >= ghost.ticks.length) return null;
  return ghost.ticks[index].x;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function tileClass(tile: TileChar): string {
  switch (tile) {
    case '#':  return 'echo-wall';
    case '^':  return 'echo-spike';
    case '$':  return 'echo-goal';
    case '_':
    case '.':  return 'echo-empty';
    default:   return 'echo-empty';
  }
}
