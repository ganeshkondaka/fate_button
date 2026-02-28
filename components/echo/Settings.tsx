'use client';
import { useEchoGame } from '@/lib/echo/state';

/**
 * Settings bar: clear ghosts button + auto-move toggle.
 */
export default function Settings() {
  const { state, dispatch } = useEchoGame();

  return (
    <div className="echo-settings">
      <button
        className="echo-btn"
        onClick={() => dispatch({ type: 'CLEAR_GHOSTS' })}
      >
        [CLEAR ECHOES]
      </button>

      <label className="echo-toggle">
        <input
          type="checkbox"
          checked={state.autoMoveRight}
          onChange={(e) =>
            dispatch({ type: 'SET_AUTO_MOVE', payload: e.target.checked })
          }
        />
        <span>AUTO-MOVE RIGHT</span>
      </label>
    </div>
  );
}
