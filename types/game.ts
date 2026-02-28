// ─── Obstacles ───────────────────────────────────────────────────────────────
export type ObstacleType = 'spike' | 'wall' | 'platform' | 'goal';

export interface Obstacle {
  id:      number;
  worldX:  number;  // left edge in world coordinates
  y:       number;  // top edge in canvas coordinates
  width:   number;
  height:  number;
  type:    ObstacleType;
}

// ─── Fate effects ─────────────────────────────────────────────────────────────
export type EffectCategory = 'good' | 'bad' | 'crazy';

// Avoid importing GameEngine here (circular).  We type the argument as `any`.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type EngineRef = any;

export interface FateEffect {
  id:        string;
  name:      string;
  category:  EffectCategory;
  /** How long the effect lasts in ms.  0 = instant (no timer). */
  duration:  number;
  apply:   (engine: EngineRef) => void;
  remove:  (engine: EngineRef) => void;
  update?: (engine: EngineRef, dt: number) => void;
}

export interface ActiveEffect {
  effect:        FateEffect;
  timeRemaining: number;  // ms
}

// ─── Data pushed back to React UI ─────────────────────────────────────────────
export interface EngineCallbackData {
  score:             number;
  distance:          number;
  activeEffect:      ActiveEffect | null;
  effectCooldown:    number;   // ms remaining on cooldown
  effectCooldownMax: number;   // ms total cooldown (for pct calc)
  gameOver:          boolean;
  won:               boolean;
}
