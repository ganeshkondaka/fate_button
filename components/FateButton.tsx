'use client';
import { useCallback } from 'react';

interface FateButtonProps {
  onClick: () => void;
  cooldownPct: number;    // 0–1, where 0 = ready, 1 = full cooldown
  disabled?: boolean;
}

/**
 * The one big red FATE button.
 * A radial "cooldown slice" is drawn purely in CSS using a conic gradient.
 */
export default function FateButton({ onClick, cooldownPct, disabled }: FateButtonProps) {
  const ready = cooldownPct <= 0;

  const handleClick = useCallback(() => {
    if (!disabled && ready) onClick();
  }, [disabled, ready, onClick]);

  // Conic gradient spins from top, covers `cooldownPct` of the circle in grey
  const conicStyle = {
    '--pct': `${Math.round(cooldownPct * 360)}deg`,
  } as React.CSSProperties;

  return (
    <div className="flex flex-col items-center gap-2 select-none">
      {/* Cooldown ring + button */}
      <div
        className="relative rounded-full p-1"
        style={{
          background: ready
            ? 'conic-gradient(#22c55e 0deg, #22c55e 360deg)'
            : `conic-gradient(#334155 0deg, #334155 var(--pct), #ef4444 var(--pct), #ef4444 360deg)`,
          ...conicStyle,
        }}
      >
        <button
          onPointerDown={handleClick}
          disabled={!!disabled || !ready}
          aria-label="Press Fate"
          className={[
            'relative w-28 h-28 rounded-full font-black text-xl tracking-widest uppercase',
            'transition-all duration-150 active:scale-95',
            'shadow-[0_0_30px_rgba(239,68,68,0.5)]',
            ready && !disabled
              ? 'bg-red-600 hover:bg-red-500 text-white cursor-pointer'
              : 'bg-slate-700 text-slate-400 cursor-not-allowed',
          ].join(' ')}
        >
          {ready ? 'FATE' : '…'}
        </button>
      </div>

      {/* Hint text */}
      <p className="text-xs text-slate-500 tracking-widest uppercase font-mono">
        {ready ? 'Press to tempt fate' : 'Cooling down…'}
      </p>

      {/* Keyboard hint */}
      <p className="text-[10px] text-slate-600 font-mono">
        Space / ↑ to jump
      </p>
    </div>
  );
}
