import {
  GROUND_Y, PLAYER_SCREEN_X,
  PLAYER_W, PLAYER_H, JUMP_FORCE,
} from './constants';

/**
 * Player – owns position, size, velocity, and all per-player flags.
 * All coordinates are in canvas-y / world-x space.
 */
export class Player {
  // World position (x scrolls with the camera)
  worldX:  number;
  y:       number;

  // Size (can be shrunk by a fate effect)
  width:   number;
  height:  number;
  baseWidth:  number;
  baseHeight: number;

  // Physics
  velocityY: number;
  isOnGround: boolean;

  // Status
  isAlive:        boolean;
  hasShield:      boolean;
  canDoubleJump:  boolean;
  hasDoubleJumped: boolean;
  isShrunken:     boolean;

  // The player is always drawn at this fixed screen-x
  readonly screenX: number;

  constructor() {
    this.baseWidth  = PLAYER_W;
    this.baseHeight = PLAYER_H;
    this.width  = this.baseWidth;
    this.height = this.baseHeight;
    this.screenX = PLAYER_SCREEN_X;
    this.worldX  = PLAYER_SCREEN_X;          // camera starts aligned
    this.y       = GROUND_Y - this.height;
    this.velocityY   = 0;
    this.isOnGround  = true;
    this.isAlive     = true;
    this.hasShield   = false;
    this.canDoubleJump   = false;
    this.hasDoubleJumped = false;
    this.isShrunken = false;
  }

  // ── Convenience getters ───────────────────────────────────────────────────
  get left():   number { return this.worldX; }
  get right():  number { return this.worldX + this.width; }
  get top():    number { return this.y; }
  get bottom(): number { return this.y + this.height; }

  // ── Actions ───────────────────────────────────────────────────────────────

  /** Attempt a jump (or double-jump). `customForce` overrides the default. */
  jump(customForce?: number) {
    const force = customForce ?? JUMP_FORCE;
    if (this.isOnGround) {
      this.velocityY   = force;
      this.isOnGround  = false;
      this.hasDoubleJumped = false;
    } else if (this.canDoubleJump && !this.hasDoubleJumped) {
      this.velocityY       = force * 0.85;
      this.hasDoubleJumped = true;
    }
  }

  /** Shrink the player to ~55 % size. Keeps the bottom edge fixed. */
  shrink() {
    if (this.isShrunken) return;
    this.isShrunken = true;
    const newH = Math.round(this.baseHeight * 0.55);
    const newW = Math.round(this.baseWidth  * 0.55);
    // shift y so the bottom stays at the same position
    this.y += this.height - newH;
    this.width  = newW;
    this.height = newH;
  }

  /** Restore normal size. */
  unshrink() {
    if (!this.isShrunken) return;
    const oldH = this.height;
    this.width  = this.baseWidth;
    this.height = this.baseHeight;
    this.y -= this.height - oldH;   // shift y back up so bottom stays put
    this.isShrunken = false;
  }

  /** Kill the player (ignored when shield is active). */
  die() {
    if (!this.hasShield) {
      this.isAlive = false;
    }
  }

  /** Reset to start-of-game state. */
  reset() {
    this.width  = this.baseWidth;
    this.height = this.baseHeight;
    this.worldX = PLAYER_SCREEN_X;
    this.y      = GROUND_Y - this.height;
    this.velocityY      = 0;
    this.isOnGround     = true;
    this.isAlive        = true;
    this.hasShield      = false;
    this.canDoubleJump  = false;
    this.hasDoubleJumped = false;
    this.isShrunken     = false;
  }

  // ── Rendering ─────────────────────────────────────────────────────────────
  draw(ctx: CanvasRenderingContext2D, isColorGlitch: boolean, isFlipped: boolean) {
    const sx = this.screenX;
    const sy = isFlipped ? (GROUND_Y - this.height - (this.y - (GROUND_Y - this.height))) : this.y;

    // Body fill
    const bodyColor = isColorGlitch
      ? `hsl(${Math.floor(Math.random() * 360)},90%,60%)`
      : '#4ade80';

    ctx.fillStyle = bodyColor;
    ctx.fillRect(sx, this.y, this.width, this.height);

    // Shield glow
    if (this.hasShield) {
      ctx.save();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3;
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 12;
      ctx.strokeRect(sx - 4, this.y - 4, this.width + 8, this.height + 8);
      ctx.restore();
    }

    // Eye (right side, upper quarter)
    if (!isColorGlitch) {
      ctx.fillStyle = '#0f172a';
      const eyeX = sx + this.width - 8;
      const eyeY = this.y + Math.floor(this.height * 0.22);
      ctx.fillRect(eyeX, eyeY, 5, 5);
    }

    void sy; // sy was computed but not used after flip; keep for future
  }
}
