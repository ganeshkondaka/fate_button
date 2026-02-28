import { GRAVITY, GROUND_Y, CANVAS_HEIGHT } from './constants';
import { Obstacle } from '../types/game';
import { Player } from './player';

export interface CollisionResult {
  hitSpike:    boolean;
  hitWall:     boolean;
  hitGoal:     boolean;
  landedOnPlatform: boolean;
}

/**
 * PhysicsEngine – stateless utility class.
 * All methods are pure functions over the passed player/obstacle data.
 */
export class PhysicsEngine {
  /**
   * Apply gravity + integrate velocityY into player.y.
   * @param gravityMult  factor applied to GRAVITY (default 1; negative = flipped)
   */
  applyGravity(player: Player, dt: number, gravityMult = 1) {
    player.velocityY += GRAVITY * gravityMult * dt;
    player.y         += player.velocityY * dt;
  }

  /**
   * Resolve player ↔ ground collision.
   * Uses `effectiveGroundY` so that the "flip world" effect can move
   * the ground to the ceiling.
   */
  checkGroundCollision(player: Player, isFlipped: boolean) {
    if (!isFlipped) {
      // Normal: ground is at GROUND_Y
      if (player.bottom >= GROUND_Y) {
        player.y        = GROUND_Y - player.height;
        player.velocityY = 0;
        player.isOnGround = true;
      } else {
        player.isOnGround = false;
      }
      // Kill if fallen below canvas
      if (player.y > CANVAS_HEIGHT + 80) {
        player.die();
      }
    } else {
      // Flipped: ceiling at y=0 acts as ground
      if (player.top <= 0) {
        player.y         = 0;
        player.velocityY = 0;
        player.isOnGround = true;
      } else {
        player.isOnGround = false;
      }
      // Kill if fallen below canvas (now "down" is +y when flipped)
      if (player.y > CANVAS_HEIGHT + 80) {
        player.die();
      }
    }
  }

  /**
   * AABB collision check against all obstacles.
   * Returns a summary of what was hit.
   */
  checkObstacleCollisions(
    player: Player,
    obstacles: Obstacle[],
  ): CollisionResult {
    const result: CollisionResult = {
      hitSpike: false,
      hitWall:  false,
      hitGoal:  false,
      landedOnPlatform: false,
    };

    for (const obs of obstacles) {
      if (!this.overlaps(player, obs)) continue;

      if (obs.type === 'goal') {
        result.hitGoal = true;
        continue;
      }

      if (obs.type === 'spike') {
        result.hitSpike = true;
        player.die();
        continue;
      }

      if (obs.type === 'wall') {
        result.hitWall = true;
        player.die();
        continue;
      }

      if (obs.type === 'platform') {
        // Land on top only: player was above, now overlapping from above
        const prevBottom = player.bottom - player.velocityY * (1 / 60); // approx prev bottom
        if (prevBottom <= obs.y + 4 && player.velocityY >= 0) {
          player.y         = obs.y - player.height;
          player.velocityY = 0;
          player.isOnGround = true;
          result.landedOnPlatform = true;
        }
        // Side/bottom: do nothing (player passes through from below)
      }
    }

    return result;
  }

  /** AABB overlap between player (world-x) and obstacle (world-x). */
  private overlaps(player: Player, obs: Obstacle): boolean {
    return (
      player.right  > obs.worldX &&
      player.left   < obs.worldX + obs.width &&
      player.bottom > obs.y &&
      player.top    < obs.y + obs.height
    );
  }
}
