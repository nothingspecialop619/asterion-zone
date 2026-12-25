import React from 'react';

export function AdSlot({ label = 'Sponsored', className = '' }) {
  return (
    <div
      className={`rounded-xl border border-dashed border-cyanfx/25 bg-slatecard/50 px-4 py-3 text-center text-[10px] uppercase tracking-[0.2em] text-slate-400 ${className}`}
    >
      Advertisement • {label}
    </div>
  );
}
