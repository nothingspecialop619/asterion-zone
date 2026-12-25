import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Play, Crosshair } from 'lucide-react';
import { STRATEGY_SECTIONS } from '../lib/gameData';
import { AdSlot } from '../components/AdSlot';

export function GuidePage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 space-y-8">
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-cyan-300">
          <BookOpen className="w-4 h-4" /> Official Tactical Handbook
        </div>
        <h1 className="az-title text-3xl sm:text-4xl font-extrabold az-gradient-text">
          How to Win More Matches in Asterion Zone
        </h1>
        <p className="text-sm text-slate-300">
          Proven rotation, looting, gunplay, and airdrop tactics to reach Grandmaster fast.
        </p>
      </div>

      <div className="space-y-4">
        {STRATEGY_SECTIONS.map((s) => (
          <article key={s.title} className="az-card p-6 space-y-2">
            <h2 className="az-title text-lg font-bold text-white flex items-center gap-2">
              <Crosshair className="w-4 h-4 text-cyan-300 shrink-0" /> {s.title}
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">{s.body}</p>
          </article>
        ))}
      </div>

      <AdSlot label="Guide Inline Banner" />

      <div className="az-card p-6 text-center space-y-4 border-cyanfx/35">
        <h3 className="az-title text-xl font-bold text-white">Controls Quick Reference</h3>
        <div className="grid sm:grid-cols-2 gap-3 text-xs text-slate-300 max-w-lg mx-auto">
          <div className="rounded-xl bg-void border border-edge p-3">
            <strong className="text-cyan-300 block mb-1">PC / Desktop</strong>
            WASD or Arrows to Move • Mouse to Aim • Hold Left Click or Space to Fire
          </div>
          <div className="rounded-xl bg-void border border-edge p-3">
            <strong className="text-amber-300 block mb-1">Mobile / Tablet</strong>
            Left Touch Pad to Move • Tap/Hold Right Fire Button (Smart Auto-Aim!)
          </div>
        </div>
        <Link to="/play" className="az-btn-primary px-8 py-3 text-sm">
          <Play className="w-4 h-4 fill-current" /> Put Tactics Into Action
        </Link>
      </div>
    </div>
  );
}
