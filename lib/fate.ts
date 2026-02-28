import { FateEffect, ActiveEffect, EngineRef } from '../types/game';
import { EFFECT_COOLDOWN_MS, GOAL_X } from './constants';

// ─── 15 Fate Effects ──────────────────────────────────────────────────────────
const EFFECTS: FateEffect[] = [

  // ── GOOD (green luck) ──────────────────────────────────────────────────────

  {
    id: 'teleport_forward',
    name: '⚡ WARP FORWARD',
    category: 'good',
    duration: 0,   // instant
    apply(e: EngineRef) {
      e.player.worldX = Math.min(e.player.worldX + 900, GOAL_X - 200);
    },
    remove() {},
  },

  {
    id: 'shield',
    name: '🛡️ SHIELD',
    category: 'good',
    duration: 6000,
    apply(e: EngineRef)  { e.player.hasShield = true; },
    remove(e: EngineRef) { e.player.hasShield = false; },
  },

  {
    id: 'slow_motion',
    name: '🐌 SLOW MO',
    category: 'good',
    duration: 4500,
    apply(e: EngineRef)  { e.timeScale = 0.30; },
    remove(e: EngineRef) { e.timeScale = 1.0; },
  },

  {
    id: 'clear_obstacles',
    name: '💨 PATH CLEAR',
    category: 'good',
    duration: 0,   // instant
    apply(e: EngineRef)  { e.levelManager.clearNearby(e.player.worldX, 400); },
    remove() {},
  },

  {
    id: 'double_jump',
    name: '✌️ DOUBLE JUMP',
    category: 'good',
    duration: 9000,
    apply(e: EngineRef)  { e.player.canDoubleJump = true; },
    remove(e: EngineRef) { e.player.canDoubleJump = false; e.player.hasDoubleJumped = false; },
  },

  // ── BAD  (red chaos) ───────────────────────────────────────────────────────

  {
    id: 'reverse_controls',
    name: '🔄 CONTROLS FLIPPED',
    category: 'bad',
    duration: 4000,
    apply(e: EngineRef)  { e.controlsReversed = true; },
    remove(e: EngineRef) { e.controlsReversed = false; },
  },

  {
    id: 'heavy_gravity',
    name: '🪨 HEAVY GRAVITY',
    category: 'bad',
    duration: 4000,
    apply(e: EngineRef)  { e.gravityMultiplier = 3.2; },
    remove(e: EngineRef) { e.gravityMultiplier = 1.0; },
  },

  {
    id: 'shrink',
    name: '🔬 SHRINK',
    category: 'bad',
    duration: 5000,
    apply(e: EngineRef)  { e.player.shrink(); },
    remove(e: EngineRef) { e.player.unshrink(); },
  },

  {
    id: 'screen_shake',
    name: '📳 SHAKE',
    category: 'bad',
    duration: 3000,
    apply(e: EngineRef)  { e.shakeIntensity = 12; },
    remove(e: EngineRef) { e.shakeIntensity = 0; },
  },

  {
    id: 'speed_up',
    name: '💀 SPEED SURGE',
    category: 'bad',
    duration: 4000,
    apply(e: EngineRef)  { e.scrollSpeedMult = 2.6; },
    remove(e: EngineRef) { e.scrollSpeedMult = 1.0; },
  },

  // ── CRAZY (purple madness) ─────────────────────────────────────────────────

  {
    id: 'flip_world',
    name: '🙃 WORLD FLIPPED',
    category: 'crazy',
    duration: 5000,
    apply(e: EngineRef) {
      e.isFlipped = true;
      e.gravityMultiplier = -1.0;
      // Teleport player to ceiling
      e.player.y         = 0;
      e.player.velocityY = 0;
      e.player.isOnGround = false;
    },
    remove(e: EngineRef) {
      e.isFlipped = false;
      e.gravityMultiplier = 1.0;
    },
  },

  {
    id: 'random_teleport',
    name: '🎲 RANDOM WARP',
    category: 'crazy',
    duration: 0,   // instant
    apply(e: EngineRef) {
      // ±20% of total level length from current position
      const range   = GOAL_X * 0.20;
      const delta   = (Math.random() * 2 - 1) * range;
      e.player.worldX = Math.max(
        200,
        Math.min(GOAL_X - 200, e.player.worldX + delta)
      );
    },
    remove() {},
  },

  {
    id: 'clone_obstacles',
    name: '👥 OBSTACLE CLONE',
    category: 'crazy',
    duration: 0,   // instant
    apply(e: EngineRef) { e.levelManager.cloneNearby(e.player.worldX, 10); },
    remove() {},
  },

  {
    id: 'time_freeze',
    name: '❄️ TIME FREEZE',
    category: 'crazy',
    duration: 2500,
    apply(e: EngineRef)  { e.timeScale = 0.02; },
    remove(e: EngineRef) { e.timeScale = 1.0; },
  },

  {
    id: 'color_glitch',
    name: '🌈 GLITCH',
    category: 'crazy',
    duration: 4000,
    apply(e: EngineRef)  { e.isColorGlitch = true; },
    remove(e: EngineRef) { e.isColorGlitch = false; },
  },
];

// ─── FateSystem ───────────────────────────────────────────────────────────────

export class FateSystem {
  activeEffect: ActiveEffect | null = null;
  cooldownRemaining = 0;  // ms
  readonly cooldownMax = EFFECT_COOLDOWN_MS;

  /** Trigger a random effect on the engine. */
  trigger(engine: EngineRef) {
    if (this.cooldownRemaining > 0) return;

    // Remove any currently-active timed effect
    this.forceRemoveCurrent(engine);

    // Pick a random effect
    const effect = EFFECTS[Math.floor(Math.random() * EFFECTS.length)];

    effect.apply(engine);

    if (effect.duration > 0) {
      this.activeEffect = { effect, timeRemaining: effect.duration };
    } else {
      // Instant effect – no active state needed
      this.activeEffect = { effect, timeRemaining: 0 };
    }

    this.cooldownRemaining = this.cooldownMax;
  }

  /** Tick timers. Call every frame with real dt (not scaled). */
  update(engine: EngineRef, realDt: number) {
    const dtMs = realDt * 1000;

    // Tick cooldown
    if (this.cooldownRemaining > 0) {
      this.cooldownRemaining = Math.max(0, this.cooldownRemaining - dtMs);
    }

    // Tick active effect
    if (this.activeEffect && this.activeEffect.effect.duration > 0) {
      this.activeEffect.effect.update?.(engine, realDt);
      this.activeEffect.timeRemaining -= dtMs;

      if (this.activeEffect.timeRemaining <= 0) {
        this.forceRemoveCurrent(engine);
      }
    }
  }

  /** Immediately remove the active effect without waiting for its timer. */
  forceRemoveCurrent(engine: EngineRef) {
    if (this.activeEffect) {
      this.activeEffect.effect.remove(engine);
      this.activeEffect = null;
    }
  }

  /** Used when the player dies / game resets. */
  reset(engine: EngineRef) {
    this.forceRemoveCurrent(engine);
    this.cooldownRemaining = 0;
  }
}
