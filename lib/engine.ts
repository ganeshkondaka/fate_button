import {
  CANVAS_WIDTH, CANVAS_HEIGHT, GROUND_Y, GROUND_HEIGHT,
  BASE_SPEED, GOAL_X,
} from './constants';
import { EngineCallbackData } from '../types/game';
import { Player } from './player';
import { PhysicsEngine } from './physics';
import { LevelManager } from './level';
import { FateSystem } from './fate';

// ─── GameEngine ───────────────────────────────────────────────────────────────

export class GameEngine {
  // Core deps
  private canvas:  HTMLCanvasElement;
  private ctx:     CanvasRenderingContext2D;
  private onStateChange: (data: EngineCallbackData) => void;

  // Sub-systems (exposed for FateSystem to mutate)
  player:       Player;
  levelManager: LevelManager;
  fateSystem:   FateSystem;
  private physics: PhysicsEngine;

  // Camera
  cameraX = 0;

  // ── Effect properties (mutated by FateSystem) ────────────────────────────
  timeScale          = 1.0;   // global time multiplier (slow-mo / freeze)
  gravityMultiplier  = 1.0;   // scales gravity constant
  scrollSpeedMult    = 1.0;   // extra speed multiplier
  shakeIntensity     = 0;     // pixels of shake per frame
  isFlipped          = false; // world upside-down
  isColorGlitch      = false; // random colours per frame
  controlsReversed   = false; // jump is disabled when reversed

  // Game state
  private running  = false;
  private gameOver = false;
  private won      = false;
  private score    = 0;
  private distance = 0;

  // rAF bookkeeping
  private rafId: number | null = null;
  private lastTimestamp        = 0;

  constructor(
    canvas: HTMLCanvasElement,
    onStateChange: (data: EngineCallbackData) => void,
  ) {
    this.canvas         = canvas;
    this.ctx            = canvas.getContext('2d')!;
    this.onStateChange  = onStateChange;

    this.player       = new Player();
    this.physics      = new PhysicsEngine();
    this.levelManager = new LevelManager();
    this.fateSystem   = new FateSystem();
  }

  // ── Public API ────────────────────────────────────────────────────────────

  start() {
    if (this.running) return;
    this.running       = true;
    this.lastTimestamp = 0;
    this.rafId = requestAnimationFrame(this.loop);
  }

  /** Stop the loop cleanly without resetting state (used on unmount). */
  destroy() {
    this.running = false;
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    this.rafId = null;
  }

  /** Full game reset + restart. */
  reset() {
    this.destroy();
    this.fateSystem.reset(this);
    this.player.reset();
    this.levelManager = new LevelManager();
    this.cameraX           = 0;
    this.timeScale         = 1.0;
    this.gravityMultiplier = 1.0;
    this.scrollSpeedMult   = 1.0;
    this.shakeIntensity    = 0;
    this.isFlipped         = false;
    this.isColorGlitch     = false;
    this.controlsReversed  = false;
    this.running   = false;
    this.gameOver  = false;
    this.won       = false;
    this.score     = 0;
    this.distance  = 0;
    this.start();
  }

  triggerJump() {
    if (this.gameOver || this.won) return;
    if (this.controlsReversed) return;  // reversed: space does nothing
    this.player.jump();
  }

  triggerFate() {
    if (this.gameOver || this.won) return;
    this.fateSystem.trigger(this);
    this.pushState();
  }

  // ── Main loop ─────────────────────────────────────────────────────────────

  private loop = (timestamp: number) => {
    if (!this.running) return;

    if (this.lastTimestamp === 0) this.lastTimestamp = timestamp;
    const rawDt = Math.min((timestamp - this.lastTimestamp) / 1000, 0.05);
    this.lastTimestamp = timestamp;

    // FateSystem uses real time (not scaled) for its own timers
    this.fateSystem.update(this, rawDt);

    if (!this.gameOver && !this.won) {
      const dt = rawDt * this.timeScale;
      this.update(dt, rawDt);
    }

    this.render();
    this.pushState();

    if (this.running) {
      this.rafId = requestAnimationFrame(this.loop);
    }
  };

  // ── Update ────────────────────────────────────────────────────────────────

  private update(dt: number, _rawDt: number) {
    const speed = BASE_SPEED * this.scrollSpeedMult;

    // Auto-run
    this.player.worldX += speed * dt;

    // Physics
    this.physics.applyGravity(this.player, dt, this.gravityMultiplier);
    this.physics.checkGroundCollision(this.player, this.isFlipped);

    // Collision with obstacles
    const col = this.physics.checkObstacleCollisions(
      this.player,
      this.levelManager.obstacles,
    );

    // Cull far-behind obstacles
    this.levelManager.cull(this.cameraX);

    // Camera follows player
    this.cameraX = this.player.worldX - this.player.screenX;

    // Score = distance in pixels / 10, rounded
    this.distance = Math.floor(this.player.worldX);
    this.score    = Math.floor(this.distance / 10);

    // Win / lose
    if (col.hitGoal || this.player.worldX >= GOAL_X) {
      this.won     = true;
      this.running = false;
      return;
    }

    if (!this.player.isAlive) {
      this.gameOver = true;
      this.running  = false;
    }
  }

  // ── Render ────────────────────────────────────────────────────────────────

  private render() {
    const ctx = this.ctx;
    const W   = CANVAS_WIDTH;
    const H   = CANVAS_HEIGHT;

    ctx.save();

    // Screen shake
    if (this.shakeIntensity > 0) {
      const dx = (Math.random() * 2 - 1) * this.shakeIntensity;
      const dy = (Math.random() * 2 - 1) * this.shakeIntensity;
      ctx.translate(dx, dy);
    }

    // Flip world (scale around vertical centre)
    if (this.isFlipped) {
      ctx.translate(0, H);
      ctx.scale(1, -1);
    }

    // ── Background ────────────────────────────────────────────────────────
    const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    if (this.isColorGlitch) {
      bgGrad.addColorStop(0, `hsl(${Math.random()*360},60%,15%)`);
      bgGrad.addColorStop(1, `hsl(${Math.random()*360},60%,8%)`);
    } else {
      bgGrad.addColorStop(0, '#0f172a');
      bgGrad.addColorStop(1, '#1e293b');
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // ── Stars (parallax) ─────────────────────────────────────────────────
    this.drawStars(ctx);

    // ── Ground bar ────────────────────────────────────────────────────────
    ctx.fillStyle = this.isColorGlitch
      ? `hsl(${Math.random()*360},60%,35%)`
      : '#334155';
    ctx.fillRect(0, GROUND_Y, W, GROUND_HEIGHT);
    ctx.fillStyle = this.isColorGlitch
      ? `hsl(${Math.random()*360},90%,60%)`
      : '#64748b';
    ctx.fillRect(0, GROUND_Y, W, 3); // top highlight

    // ── Distance ruler (dashes) ───────────────────────────────────────────
    ctx.strokeStyle = '#475569';
    ctx.lineWidth   = 1;
    ctx.setLineDash([6, 14]);
    ctx.beginPath();
    const dashStartX = -(this.cameraX % 20);
    for (let x = dashStartX; x < W; x += 20) {
      ctx.moveTo(x, GROUND_Y - 1);
      ctx.lineTo(x, GROUND_Y - 8);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // ── Obstacles ─────────────────────────────────────────────────────────
    this.levelManager.draw(ctx, this.cameraX, this.isColorGlitch);

    // ── Player ────────────────────────────────────────────────────────────
    this.player.draw(ctx, this.isColorGlitch, this.isFlipped);

    // ── In-canvas HUD ─────────────────────────────────────────────────────
    if (!this.isFlipped) {
      this.drawCanvasHUD(ctx);
    }

    ctx.restore();
  }

  /** Tiny star field that scrolls at half speed (parallax). */
  private drawStars(ctx: CanvasRenderingContext2D) {
    // 40 deterministic stars based on index
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    for (let i = 0; i < 50; i++) {
      const sx = ((i * 197 + 31 - this.cameraX * 0.3) % CANVAS_WIDTH + CANVAS_WIDTH) % CANVAS_WIDTH;
      const sy = (i * 137 + 19) % (GROUND_Y - 20);
      const sz = (i % 3) + 1;
      ctx.fillRect(sx, sy, sz, sz);
    }
  }

  private drawCanvasHUD(ctx: CanvasRenderingContext2D) {
    // Progress bar at very top
    const progress = Math.min(this.player.worldX / GOAL_X, 1);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, CANVAS_WIDTH, 6);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(0, 0, CANVAS_WIDTH * progress, 6);

    // Goal marker
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(CANVAS_WIDTH - 6, 0, 6, 6);
  }

  // ── State push ────────────────────────────────────────────────────────────

  private pushState() {
    this.onStateChange({
      score:             this.score,
      distance:          this.distance,
      activeEffect:      this.fateSystem.activeEffect,
      effectCooldown:    this.fateSystem.cooldownRemaining,
      effectCooldownMax: this.fateSystem.cooldownMax,
      gameOver:          this.gameOver,
      won:               this.won,
    });
  }
}
