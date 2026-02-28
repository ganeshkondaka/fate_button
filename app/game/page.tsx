'use client';
import GameCanvas from '@/components/GameCanvas';

export default function GamePage() {
  return (
    <main className="min-h-screen bg-slate-950 flex flex-col items-center justify-between py-6 px-4 gap-6">

      {/* ── Title ────────────────────────────────────────────────────── */}
      <div className="text-center">
        <h1 className="text-4xl md:text-5xl font-black tracking-[0.2em] text-white uppercase">
          FATE<span className="text-red-500">BUTTON</span>
        </h1>
        <p className="mt-1 text-xs text-slate-500 tracking-widest uppercase font-mono">
          reach the flag · tempt fate · survive
        </p>
      </div>

      {/* ── Game (canvas + FATE button) ───────────────────────────────── */}
      <div className="w-full max-w-205 flex flex-col items-center">
        <GameCanvas />
      </div>

      {/* ── Footer ───────────────────────────────────────────────────── */}
      <p className="text-[11px] text-slate-700 font-mono tracking-wider">
        ↑ / SPACE to jump
      </p>
    </main>
  );
}
