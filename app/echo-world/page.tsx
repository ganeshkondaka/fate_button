import EchoGame from '@/components/echo/EchoGame';

export const metadata = {
  title: 'Echo World',
  description: 'A 1D ASCII runner. Every death becomes an echo. Every echo becomes your enemy.',
};

export default function EchoWorldPage() {
  return (
    <main className="min-h-screen bg-black text-green-400 font-mono flex flex-col items-center justify-start py-8 px-4">

      {/* ── Title ──────────────────────────────────────────────────────── */}
      <div className="text-center mb-6">
        <h1 className="text-3xl font-bold tracking-[0.3em] text-green-300 uppercase">
          ECHO WORLD
        </h1>
        <p className="mt-1 text-xs text-green-700 tracking-widest uppercase">
          every death becomes an enemy
        </p>
      </div>

      {/* ── Game ───────────────────────────────────────────────────────── */}
      <EchoGame />

      {/* ── Back link ──────────────────────────────────────────────────── */}
      <a
        href="/"
        className="mt-8 text-xs text-green-800 hover:text-green-600 tracking-widest uppercase transition-colors"
      >
        ← back to hub
      </a>
    </main>
  );
}
