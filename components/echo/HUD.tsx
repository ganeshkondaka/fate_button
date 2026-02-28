import { GameState } from '@/lib/echo/types';

interface HUDProps {
  state: GameState;
}

/**
 * Top status line showing run number, ghost count, tick counter, and deaths.
 * Rendered as plain text; parent must apply monospace font.
 */
export default function HUD({ state }: HUDProps) {
  const deaths = state.runNumber; // each run after 0 means a prior death

  return (
    <div className="echo-hud">
      <span className="echo-hud-label">RUN</span>
      <span className="echo-hud-value">#{state.runNumber}</span>

      <span className="echo-hud-sep">│</span>

      <span className="echo-hud-label">ECHOES</span>
      <span className="echo-hud-value">{state.ghosts.length}</span>

      <span className="echo-hud-sep">│</span>

      <span className="echo-hud-label">TICK</span>
      <span className="echo-hud-value">{state.tick}</span>

      <span className="echo-hud-sep">│</span>

      <span className="echo-hud-label">DEATHS</span>
      <span className="echo-hud-value">{deaths}</span>

      <span className="echo-hud-sep">│</span>

      <span className="echo-hud-label">LVL</span>
      <span className="echo-hud-value">{state.world.levelId ?? '?'}</span>
    </div>
  );
}
