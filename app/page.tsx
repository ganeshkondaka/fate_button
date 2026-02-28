import Link from 'next/link';

export const metadata = {
  title: 'Game Hub',
  description: 'Fate Button & Echo World — two 1D browser games.',
};

export default function HubPage() {
  return (
    <main className="min-h-screen bg-slate-950 flex flex-col items-center justify-center gap-10 p-8 font-mono">

      <div className="text-center">
        <h1 className="text-4xl font-black tracking-[0.25em] text-white uppercase">
          GAME HUB
        </h1>
        <p className="mt-2 text-xs text-slate-500 tracking-widest uppercase">
          choose your game
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-6 w-full max-w-xl">

        {/* ── Fate Button ─────────────────────────────────────────────── */}
        <Link
          href="/game"
          className="flex-1 rounded-2xl border border-red-800 bg-slate-900 hover:bg-slate-800 p-8 flex flex-col items-center gap-3 transition-colors group"
        >
          <span className="text-5xl">🔴</span>
          <h2 className="text-xl font-black tracking-widest text-red-400 group-hover:text-red-300 uppercase">
            FATE BUTTON
          </h2>
          <p className="text-xs text-slate-500 text-center leading-relaxed">
            Run right. Jump obstacles.<br />
            Press FATE. Hope for the best.
          </p>
          <span className="mt-2 text-xs text-red-700 tracking-widest uppercase">→ play</span>
        </Link>

        {/* ── Echo World ──────────────────────────────────────────────── */}
        <Link
          href="/echo-world"
          className="flex-1 rounded-2xl border border-green-900 bg-black hover:bg-slate-950 p-8 flex flex-col items-center gap-3 transition-colors group"
        >
          <span className="text-5xl font-mono text-green-400">@</span>
          <h2 className="text-xl font-black tracking-widest text-green-400 group-hover:text-green-300 uppercase">
            ECHO WORLD
          </h2>
          <p className="text-xs text-slate-500 text-center leading-relaxed">
            ASCII runner. Move &amp; jump.<br />
            Every death becomes an enemy.
          </p>
          <span className="mt-2 text-xs text-green-900 tracking-widest uppercase">→ play</span>
        </Link>

      </div>
    </main>
  );
}
