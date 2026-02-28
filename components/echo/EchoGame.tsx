'use client';
import { useCallback, useEffect, useRef } from 'react';
import { EchoGameProvider, useEchoGame } from '@/lib/echo/state';
import { renderViewport, RenderedCell } from '@/lib/echo/worldGen';
import { InputState } from '@/lib/echo/types';
import { TICK_RATE_MS } from '@/lib/echo/constants';
import HUD from './HUD';
import Settings from './Settings';

// ─── Inner component (needs to be inside EchoGameProvider) ───────────────────

function EchoGameInner() {
  const { state, dispatch } = useEchoGame();

  // ── Buffered keyboard input ───────────────────────────────────────────────
  // We use a ref so the rAF loop always reads the latest value without
  // needing to be re-created every render.
  const inputRef = useRef<InputState>({ left: false, right: false, jump: false });
  // jump is a one-shot: consumed on the next tick then cleared
  const jumpConsumedRef = useRef(false);

  // ── rAF state ─────────────────────────────────────────────────────────────
  const rafId      = useRef<number | null>(null);
  const lastTime   = useRef<number>(0);
  const accumRef   = useRef<number>(0);

  // ── Game loop ─────────────────────────────────────────────────────────────
  const loop = useCallback((now: number) => {
    if (lastTime.current === 0) lastTime.current = now;
    accumRef.current += now - lastTime.current;
    lastTime.current  = now;

    while (accumRef.current >= TICK_RATE_MS) {
      // Consume jump after one tick
      const input: InputState = { ...inputRef.current };
      if (jumpConsumedRef.current) {
        inputRef.current.jump   = false;
        jumpConsumedRef.current = false;
        input.jump              = false;
      }
      if (input.jump) jumpConsumedRef.current = true;

      dispatch({ type: 'TICK', payload: input });
      accumRef.current -= TICK_RATE_MS;
    }

    rafId.current = requestAnimationFrame(loop);
  }, [dispatch]);

  // ── Start/stop loop ───────────────────────────────────────────────────────
  useEffect(() => {
    lastTime.current = 0;
    accumRef.current = 0;
    rafId.current = requestAnimationFrame(loop);
    return () => {
      if (rafId.current !== null) cancelAnimationFrame(rafId.current);
    };
  }, [loop]);

  // ── Keyboard listeners ────────────────────────────────────────────────────
  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      if (['ArrowLeft',  'a', 'A'].includes(e.key)) {
        e.preventDefault();
        inputRef.current.left  = true;
        inputRef.current.right = false;
      }
      if (['ArrowRight', 'd', 'D'].includes(e.key)) {
        e.preventDefault();
        inputRef.current.right = true;
        inputRef.current.left  = false;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        if (!inputRef.current.jump) inputRef.current.jump = true;
      }
      // Quick restart while dead/won
      if ((e.code === 'KeyR' || e.code === 'Enter') && (state.gameOver || state.won)) {
        dispatch({ type: 'RESET' });
      }
    };

    const onUp = (e: KeyboardEvent) => {
      if (['ArrowLeft',  'a', 'A'].includes(e.key)) inputRef.current.left  = false;
      if (['ArrowRight', 'd', 'D'].includes(e.key)) inputRef.current.right = false;
    };

    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup',   onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup',   onUp);
    };
  }, [dispatch, state.gameOver, state.won]);

  // ── Render viewport ────────────────────────────────────────────────────────
  const { line, groundLine } = renderViewport(
    state.world,
    state.player,
    state.ghosts,
    state.tick,
  );

  return (
    <div className="echo-game-wrap">

      {/* ── HUD ─────────────────────────────────────────────────────────── */}
      <HUD state={state} />

      {/* ── ASCII viewport ───────────────────────────────────────────────── */}
      <pre className="echo-viewport" aria-label="game world">
        {/* Game line */}
        <div className="echo-line">
          {line.map((cell: RenderedCell, i: number) => (
            <span key={i} className={cell.className}>{cell.char}</span>
          ))}
        </div>

        {/* Ground decoration */}
        <div className="echo-ground-line">{groundLine}</div>
      </pre>

      {/* ── Controls legend ──────────────────────────────────────────────── */}
      <div className="echo-controls">
        <span>[A/←] left</span>
        <span>[D/→] right</span>
        <span>[SPACE] jump</span>
        <span>[R/↵] restart</span>
      </div>

      {/* ── Settings ─────────────────────────────────────────────────────── */}
      <Settings />

      {/* ── Game over overlay ────────────────────────────────────────────── */}
      {state.gameOver && (
        <div className="echo-overlay">
          <div className="echo-overlay-box">
            <p className="echo-overlay-title text-red-400">── YOU DIED ──</p>
            <p className="echo-overlay-sub">
              Your echo remains. Run #{state.runNumber + 1} begins.
            </p>
            <p className="echo-overlay-sub text-slate-500">
              Echoes: {state.ghosts.length} / Tick: {state.tick}
            </p>
            <button
              className="echo-btn mt-4"
              onClick={() => dispatch({ type: 'RESET' })}
            >
              [CONTINUE — R / ↵]
            </button>
          </div>
        </div>
      )}

      {/* ── Win overlay ──────────────────────────────────────────────────── */}
      {state.won && (
        <div className="echo-overlay">
          <div className="echo-overlay-box">
            <p className="echo-overlay-title text-green-400">── YOU ESCAPED ──</p>
            <p className="echo-overlay-sub">
              The echoes grow. They remember.
            </p>
            <p className="echo-overlay-sub text-slate-500">
              Tick: {state.tick} / Run #{state.runNumber}
            </p>
            <button
              className="echo-btn mt-4"
              onClick={() => dispatch({ type: 'RESET' })}
            >
              [NEXT LEVEL — R / ↵]
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Public export: wraps with provider ──────────────────────────────────────
export default function EchoGame() {
  return (
    <EchoGameProvider>
      <EchoGameInner />
    </EchoGameProvider>
  );
}
