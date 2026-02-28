/**
 * Unit test examples for Echo World core algorithms.
 *
 * These are written in a describe/it style compatible with Jest + ts-jest.
 * To run: add jest + ts-jest to devDependencies, add a jest.config.ts,
 * then: npx jest lib/echo/__tests__
 *
 * No external dependencies are required to read the logic here.
 */

import { parseWorld, ghostPositionAt } from '../worldGen';
import { applyInput, checkCollisions, detectAction, advanceTick } from '../gameLoop';
import { Ghost, PlayerState, InputState, GameState } from '../types';
import { WORLD_WIDTH, JUMP_DURATION_TICKS } from '../constants';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function makeGhost(ticks: Array<{ x: number; action: 'none' | 'left' | 'right' | 'jump' }>): Ghost {
  return {
    id:        'test-ghost-1',
    startTick: 0,
    ticks,
    runMeta:   { createdAt: 0, runNumber: 0 },
  };
}

function makePlayer(x = 0): PlayerState {
  return { x, isJumping: false, jumpRemaining: 0 };
}

function noInput(): InputState {
  return { left: false, right: false, jump: false };
}

// ─── Test: worldParsing ───────────────────────────────────────────────────────

describe('worldParsing', () => {
  it('creates a World with tiles.length === WORLD_WIDTH', () => {
    const raw = '..#..^..$..';
    const world = parseWorld(raw);
    expect(world.tiles.length).toBe(WORLD_WIDTH);
    expect(world.width).toBe(WORLD_WIDTH);
  });

  it('pads short strings with dots', () => {
    const world = parseWorld('...');
    expect(world.tiles.length).toBe(WORLD_WIDTH);
    expect(world.tiles.endsWith('.')).toBe(true);
  });

  it('truncates strings longer than WORLD_WIDTH', () => {
    const long = 'a'.repeat(WORLD_WIDTH + 50);
    const world = parseWorld(long);
    expect(world.tiles.length).toBe(WORLD_WIDTH);
  });
});

// ─── Test: recordRun ──────────────────────────────────────────────────────────

describe('recordRun — advanceTick collects RunTick[]', () => {
  it('records position and action for a simulated 8-tick sequence', () => {
    // Build a simple open world
    const world = parseWorld('.'.repeat(WORLD_WIDTH));
    let state: GameState = {
      world,
      player:        makePlayer(0),
      ghosts:        [],
      tick:          0,
      running:       true,
      gameOver:      false,
      won:           false,
      runNumber:     0,
      currentRun:    [],
      autoMoveRight: false,
    };

    const inputs: InputState[] = [
      { left: false, right: false, jump: false }, // none
      { left: false, right: true,  jump: false }, // right
      { left: false, right: true,  jump: false }, // right
      { left: false, right: false, jump: true  }, // jump
      { left: false, right: true,  jump: false }, // right
      { left: false, right: true,  jump: false }, // right
      { left: false, right: true,  jump: false }, // right
      { left: false, right: false, jump: false }, // none
    ];

    for (const inp of inputs) {
      state = advanceTick(state, inp);
    }

    expect(state.currentRun.length).toBe(8);
    expect(state.currentRun[0].action).toBe('none');
    expect(state.currentRun[1].action).toBe('right');
    expect(state.currentRun[3].action).toBe('jump');
  });
});

// ─── Test: replayGhost ────────────────────────────────────────────────────────

describe('replayGhost — ghostPositionAt', () => {
  it('returns positions matching recorded run at given tick offsets', () => {
    const ticks = [
      { x: 0, action: 'none'  as const },
      { x: 1, action: 'right' as const },
      { x: 2, action: 'right' as const },
      { x: 3, action: 'jump'  as const },
    ];
    const ghost = makeGhost(ticks);

    expect(ghostPositionAt(ghost, 0)).toBe(0);
    expect(ghostPositionAt(ghost, 1)).toBe(1);
    expect(ghostPositionAt(ghost, 3)).toBe(3);
  });

  it('returns null for ticks before startTick', () => {
    const ghost: Ghost = { ...makeGhost([{ x: 5, action: 'none' }]), startTick: 10 };
    expect(ghostPositionAt(ghost, 9)).toBeNull();
  });

  it('returns null for ticks past the end of the run', () => {
    const ghost = makeGhost([{ x: 0, action: 'none' }]);
    expect(ghostPositionAt(ghost, 999)).toBeNull();
  });
});

// ─── Test: collisionDetection ────────────────────────────────────────────────

describe('collisionDetection — checkCollisions', () => {
  const world = parseWorld('...^.#.$.' + '.'.repeat(WORLD_WIDTH));

  it('returns died=true when player stands on a spike (^)', () => {
    const player = makePlayer(3); // x=3 is '^'
    const result = checkCollisions(player, world, [], 0);
    expect(result.died).toBe(true);
  });

  it('returns won=true when player reaches goal ($)', () => {
    const player = makePlayer(7); // x=7 is '$'
    const result = checkCollisions(player, world, [], 0);
    expect(result.won).toBe(true);
  });

  it('returns died=true when player and ghost share the same x', () => {
    const player = makePlayer(2);
    const ghost  = makeGhost([{ x: 2, action: 'none' }]);
    const result = checkCollisions(player, world, [ghost], 0);
    expect(result.died).toBe(true);
  });

  it('returns no collision on empty tiles', () => {
    const player = makePlayer(1);
    const result = checkCollisions(player, world, [], 0);
    expect(result.died).toBe(false);
    expect(result.won).toBe(false);
    expect(result.blocked).toBe(false);
  });
});

// ─── Test: jump mechanics ─────────────────────────────────────────────────────

describe('jump — player can pass over walls during jump', () => {
  it('passes over # while jumping', () => {
    const tiles = '..#..' + '.'.repeat(WORLD_WIDTH - 5);
    const world  = parseWorld(tiles);
    const player: PlayerState = { x: 1, isJumping: true, jumpRemaining: JUMP_DURATION_TICKS };
    const input: InputState   = { left: false, right: true, jump: false };
    const next = applyInput(player, input, world, false);
    // Should move into x=2 (which is '#') without being blocked
    expect(next.x).toBe(2);
  });

  it('is blocked by # when not jumping', () => {
    const tiles = '..#..' + '.'.repeat(WORLD_WIDTH - 5);
    const world  = parseWorld(tiles);
    const player = makePlayer(1);
    const input: InputState = { left: false, right: true, jump: false };
    const next = applyInput(player, input, world, false);
    expect(next.x).toBe(1); // blocked
  });
});
