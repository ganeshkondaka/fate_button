'use client';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { GameEngine } from '@/lib/engine';
import { EngineCallbackData } from '@/types/game';
import { CANVAS_WIDTH, CANVAS_HEIGHT, EFFECT_COOLDOWN_MS } from '@/lib/constants';
import FateButton from './FateButton';

// ── Default / empty game state ────────────────────────────────────────────────
const DEFAULT_STATE: EngineCallbackData = {
  score:             0,
  distance:          0,
  activeEffect:      null,
  effectCooldown:    0,
  effectCooldownMax: EFFECT_COOLDOWN_MS,
  gameOver:          false,
  won:               false,
};

// ─── Component ────────────────────────────────────────────────────────────────
export default function GameCanvas() {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const engineRef = useRef<GameEngine | null>(null);
    const [gameData, setGameData] = useState<EngineCallbackData>(DEFAULT_STATE);

    // ── Build / destroy engine ────────────────────────────────────────────
    const createEngine = useCallback(() => {
      if (!canvasRef.current) return;
      const engine = new GameEngine(canvasRef.current, (data) => {
        setGameData(data);
      });
      engineRef.current = engine;
      engine.start();
    }, []);

    useEffect(() => {
      createEngine();

      const handleKey = (e: KeyboardEvent) => {
        if (e.code === 'Space' || e.code === 'ArrowUp') {
          e.preventDefault();
          engineRef.current?.triggerJump();
        }
      };

      window.addEventListener('keydown', handleKey);
      return () => {
        window.removeEventListener('keydown', handleKey);
        engineRef.current?.destroy();
      };
    }, [createEngine]);

    // ── Restart ───────────────────────────────────────────────────────────
    const handleRestart = useCallback(() => {
      setGameData(DEFAULT_STATE);
      engineRef.current?.reset();
    }, []);

    // ── Effect-label colour ───────────────────────────────────────────────
    const effectColor =
      gameData.activeEffect?.effect.category === 'good'
        ? 'text-green-400'
        : gameData.activeEffect?.effect.category === 'bad'
        ? 'text-red-400'
        : 'text-purple-400';

    return (
      <div className="flex flex-col items-center w-full">

        {/* Canvas + overlays */}
        <div className="relative flex justify-center w-full">
          {/* Canvas */}
          <canvas
            ref={canvasRef}
            width={CANVAS_WIDTH}
            height={CANVAS_HEIGHT}
            className="rounded-lg border border-slate-700 w-full max-w-200"
            style={{ imageRendering: 'pixelated', aspectRatio: `${CANVAS_WIDTH}/${CANVAS_HEIGHT}` }}
          />

        {/* ── HUD overlay (transparent, pointer-events: none) ──────────── */}
        <div className="absolute inset-0 flex flex-col pointer-events-none max-w-200 mx-auto">

          {/* Top bar – score & distance */}
          <div className="flex justify-between items-center px-4 pt-3">
            <div className="bg-slate-900/70 rounded-md px-3 py-1 font-mono text-sm text-white">
              SCORE&nbsp;<span className="text-yellow-400 font-bold">{gameData.score}</span>
            </div>
            <div className="bg-slate-900/70 rounded-md px-3 py-1 font-mono text-sm text-white">
              <span className="text-sky-400 font-bold">{gameData.distance}m</span>
            </div>
          </div>

          {/* Active effect banner */}
          {gameData.activeEffect && gameData.activeEffect.effect.duration > 0 && (
            <div className="flex justify-center mt-1">
              <div
                className={`bg-slate-900/85 rounded-full px-4 py-1 font-mono text-sm font-bold ${effectColor} animate-pulse`}
              >
                {gameData.activeEffect.effect.name}
              </div>
            </div>
          )}

          {/* Instant-effect flash (shown for 1.5 s via CSS) */}
          {gameData.activeEffect && gameData.activeEffect.effect.duration === 0 && (
            <div className="flex justify-center mt-1">
              <div className={`bg-slate-900/85 rounded-full px-4 py-1 font-mono text-sm font-bold ${effectColor}`}>
                {gameData.activeEffect.effect.name}
              </div>
            </div>
          )}
        </div>

        {/* ── Game Over overlay ────────────────────────────────────────── */}
        {(gameData.gameOver || gameData.won) && (
          <div className="absolute inset-0 flex items-center justify-center max-w-200 mx-auto">
            <div className="bg-slate-900/95 rounded-2xl border border-slate-600 p-8 flex flex-col items-center gap-5 shadow-2xl">
              {gameData.won ? (
                <>
                  <div className="text-5xl">🏁</div>
                  <h2 className="text-3xl font-black text-green-400 tracking-wider">YOU MADE IT</h2>
                  <p className="text-slate-300 font-mono">
                    Score&nbsp;
                    <span className="text-yellow-400 font-bold text-xl">{gameData.score}</span>
                    &nbsp;·&nbsp;
                    <span className="text-sky-400 font-bold">{gameData.distance}m</span>
                  </p>
                </>
              ) : (
                <>
                  <div className="text-5xl">💀</div>
                  <h2 className="text-3xl font-black text-red-400 tracking-wider">FATE WINS</h2>
                  <p className="text-slate-300 font-mono">
                    You reached&nbsp;
                    <span className="text-sky-400 font-bold">{gameData.distance}m</span>
                  </p>
                </>
              )}
              <button
                onClick={handleRestart}
                className="mt-2 px-8 py-3 rounded-xl bg-red-600 hover:bg-red-500 active:scale-95 text-white font-black tracking-widest uppercase text-sm transition-all shadow-lg shadow-red-900/50 cursor-pointer"
              >
                Play Again
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ── FATE button below canvas ──────────────────────────────────── */}
      <div className="mt-6 flex justify-center">
        <FateButton
          onClick={() => engineRef.current?.triggerFate()}
          cooldownPct={gameData.effectCooldown / gameData.effectCooldownMax}
          disabled={gameData.gameOver || gameData.won}
        />
      </div>
    </div>
  );
}
