import {
  CANVAS_WIDTH, CANVAS_HEIGHT, GROUND_Y,
  SAFE_START, GOAL_X,
} from './constants';
import { Obstacle, ObstacleType } from '../types/game';

const SPIKE_H   = 32;
const WALL_W    = 22;
const WALL_H    = 90;
const PLAT_H    = 18;
const GOAL_W    = 40;
const GOAL_H    = 80;

// Simple deterministic-ish seeded RNG (mulberry32) so the level is consistent
function makeRng(seed: number) {
  let s = seed;
  return () => {
    s |= 0; s = s + 0x6d2b79f5 | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = t + Math.imul(t ^ (t >>> 7), 61 | t) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * LevelManager – generates the obstacle layout for the whole run,
 * then streams them as the camera moves right.
 */
export class LevelManager {
  obstacles: Obstacle[] = [];
  /** All obstacles (including culled ones, for cloning effect). */
  private allObstacles: Obstacle[] = [];
  private nextId = 0;
  goalX: number;

  constructor(seed = 42) {
    this.goalX = GOAL_X;
    this.generate(seed);
  }

  // ── Generation ─────────────────────────────────────────────────────────────

  private generate(seed: number) {
    const rng = makeRng(seed);
    const list: Obstacle[] = [];
    let x = SAFE_START;

    while (x < GOAL_X - 400) {
      const roll = rng();

      if (roll < 0.28) {
        // ── Spike cluster (1–3 spikes) ───────────────────────────────────────
        const count = 1 + Math.floor(rng() * 3);
        for (let i = 0; i < count; i++) {
          list.push({
            id:     this.nextId++,
            worldX: x + i * 28,
            y:      GROUND_Y - SPIKE_H,
            width:  24,
            height: SPIKE_H,
            type:   'spike',
          });
        }
        x += count * 28 + 180 + rng() * 120;

      } else if (roll < 0.50) {
        // ── Wall ─────────────────────────────────────────────────────────────
        list.push({
          id:     this.nextId++,
          worldX: x,
          y:      GROUND_Y - WALL_H,
          width:  WALL_W,
          height: WALL_H,
          type:   'wall',
        });
        x += WALL_W + 200 + rng() * 160;

      } else if (roll < 0.68) {
        // ── Elevated platform ────────────────────────────────────────────────
        const pw = 80 + Math.floor(rng() * 100);
        const ph = 55 + Math.floor(rng() * 60);  // distance above ground
        list.push({
          id:     this.nextId++,
          worldX: x,
          y:      GROUND_Y - ph - PLAT_H,
          width:  pw,
          height: PLAT_H,
          type:   'platform',
        });
        // Optionally add a spike beneath the platform gap
        if (rng() < 0.4) {
          list.push({
            id:     this.nextId++,
            worldX: x + pw * 0.3,
            y:      GROUND_Y - SPIKE_H,
            width:  24,
            height: SPIKE_H,
            type:   'spike',
          });
        }
        x += pw + 160 + rng() * 140;

      } else if (roll < 0.80) {
        // ── Wall + spike combo ───────────────────────────────────────────────
        list.push({
          id:     this.nextId++,
          worldX: x,
          y:      GROUND_Y - WALL_H,
          width:  WALL_W,
          height: WALL_H,
          type:   'wall',
        });
        list.push({
          id:     this.nextId++,
          worldX: x + WALL_W + 60,
          y:      GROUND_Y - SPIKE_H,
          width:  24,
          height: SPIKE_H,
          type:   'spike',
        });
        x += WALL_W + 110 + rng() * 100;

      } else {
        // ── Gap (free space) ─────────────────────────────────────────────────
        x += 120 + rng() * 100;
      }
    }

    // Goal flag
    list.push({
      id:     this.nextId++,
      worldX: GOAL_X,
      y:      GROUND_Y - GOAL_H,
      width:  GOAL_W,
      height: GOAL_H,
      type:   'goal',
    });

    this.allObstacles = list;
    this.obstacles    = [...list];
  }

  // ── Per-frame ──────────────────────────────────────────────────────────────

  /** Remove obstacles that have scrolled far off the left edge. */
  cull(cameraX: number) {
    this.obstacles = this.obstacles.filter(
      o => o.worldX + o.width > cameraX - 100
    );
  }

  /** Clone N random obstacles near the player (crazy fate effect). */
  cloneNearby(playerWorldX: number, n = 8) {
    const nearby = this.allObstacles.filter(
      o => Math.abs(o.worldX - playerWorldX) < 800 && o.type !== 'goal'
    );
    for (let i = 0; i < n; i++) {
      const src = nearby[Math.floor(Math.random() * nearby.length)];
      if (!src) continue;
      const clone: Obstacle = {
        ...src,
        id:     this.nextId++,
        worldX: src.worldX + 40 + Math.random() * 120,
      };
      this.obstacles.push(clone);
      this.allObstacles.push(clone);
    }
  }

  /** Remove all obstacles within `radius` world-px of `playerWorldX`. */
  clearNearby(playerWorldX: number, radius = 350) {
    this.obstacles = this.obstacles.filter(
      o => o.type === 'goal' || Math.abs(o.worldX - playerWorldX) > radius
    );
  }

  // ── Rendering ──────────────────────────────────────────────────────────────

  draw(ctx: CanvasRenderingContext2D, cameraX: number, isColorGlitch: boolean) {
    for (const obs of this.obstacles) {
      const sx = obs.worldX - cameraX;  // screen x

      // Cull off-screen
      if (sx + obs.width < 0 || sx > CANVAS_WIDTH) continue;

      if (obs.type === 'spike') {
        this.drawSpike(ctx, sx, obs, isColorGlitch);
      } else if (obs.type === 'wall') {
        this.drawWall(ctx, sx, obs, isColorGlitch);
      } else if (obs.type === 'platform') {
        this.drawPlatform(ctx, sx, obs, isColorGlitch);
      } else if (obs.type === 'goal') {
        this.drawGoal(ctx, sx, obs);
      }
    }
  }

  private drawSpike(
    ctx: CanvasRenderingContext2D, sx: number, obs: Obstacle, glitch: boolean
  ) {
    ctx.fillStyle = glitch ? `hsl(${Math.random()*360},80%,55%)` : '#f87171';
    ctx.beginPath();
    ctx.moveTo(sx + obs.width / 2, obs.y);           // tip
    ctx.lineTo(sx + obs.width,    obs.y + obs.height); // bottom-right
    ctx.lineTo(sx,                obs.y + obs.height); // bottom-left
    ctx.closePath();
    ctx.fill();
  }

  private drawWall(
    ctx: CanvasRenderingContext2D, sx: number, obs: Obstacle, glitch: boolean
  ) {
    ctx.fillStyle = glitch ? `hsl(${Math.random()*360},80%,55%)` : '#94a3b8';
    ctx.fillRect(sx, obs.y, obs.width, obs.height);
    // darker top edge
    ctx.fillStyle = glitch ? `hsl(${Math.random()*360},80%,40%)` : '#475569';
    ctx.fillRect(sx, obs.y, obs.width, 5);
  }

  private drawPlatform(
    ctx: CanvasRenderingContext2D, sx: number, obs: Obstacle, glitch: boolean
  ) {
    ctx.fillStyle = glitch ? `hsl(${Math.random()*360},80%,55%)` : '#a78bfa';
    ctx.fillRect(sx, obs.y, obs.width, obs.height);
    ctx.fillStyle = glitch ? `hsl(${Math.random()*360},80%,40%)` : '#7c3aed';
    ctx.fillRect(sx, obs.y, obs.width, 4);
  }

  private drawGoal(ctx: CanvasRenderingContext2D, sx: number, obs: Obstacle) {
    // Pole
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(sx + obs.width / 2 - 3, obs.y, 6, obs.height);

    // Flag
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.moveTo(sx + obs.width / 2 + 3, obs.y);
    ctx.lineTo(sx + obs.width / 2 + 30, obs.y + 15);
    ctx.lineTo(sx + obs.width / 2 + 3,  obs.y + 30);
    ctx.closePath();
    ctx.fill();

    // "FINISH" text
    ctx.fillStyle = '#fbbf24';
    ctx.font      = 'bold 13px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('FINISH', sx + obs.width / 2, obs.y - 8);
    ctx.textAlign = 'left'; // reset
  }
}
