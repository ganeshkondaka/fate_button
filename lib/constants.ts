// ─── Canvas & World ──────────────────────────────────────────────────────────
export const CANVAS_WIDTH   = 800;
export const CANVAS_HEIGHT  = 400;
export const GROUND_Y       = 340;   // y-coordinate of the top of the ground bar
export const GROUND_HEIGHT  = CANVAS_HEIGHT - GROUND_Y; // 60px visible ground

// ─── Player ──────────────────────────────────────────────────────────────────
export const PLAYER_SCREEN_X  = 140;  // fixed screen-x where the player is drawn
export const PLAYER_W         = 28;
export const PLAYER_H         = 36;

// ─── Physics ─────────────────────────────────────────────────────────────────
export const GRAVITY          = 1800;  // px / s²
export const JUMP_FORCE       = -660;  // px / s  (negative = upward)
export const BASE_SPEED       = 260;   // px / s  (auto-run horizontal speed)

// ─── Level ───────────────────────────────────────────────────────────────────
export const GOAL_X           = 8500;  // world-x of the finish flag
export const SAFE_START       = 600;   // no obstacles for first N world-px

// ─── Fate ────────────────────────────────────────────────────────────────────
export const EFFECT_COOLDOWN_MS = 4000; // ms between fate presses
