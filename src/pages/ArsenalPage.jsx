import React from 'react';
import { Link } from 'react-router-dom';
import { Flame, Shield, Zap, Crosshair, Play } from 'lucide-react';
import { WEAPONS, HERO_CLASSES, BIOMES } from '../lib/gameData';
import { AdSlot } from '../components/AdSlot';

export function ArsenalPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 space-y-12">
      <div className="space-y-2 text-center">
        <span className="text-xs font-bold uppercase tracking-[0.22em] text-cyan-300">Encyclopedia</span>
        <h1 className="az-title text-3xl sm:text-4xl font-extrabold az-gradient-text">Arsenal, Classes & Biomes</h1>
        <p className="text-sm text-slate-300 max-w-2xl mx-auto">
          Master every weapon stat, rarity drop, operator perk, and arena terrain before dropping into Asterion Zone.
        </p>
      </div>

      <section className="space-y-4">
        <h2 className="az-title text-xl font-bold text-white">Weapon Tier List</h2>
        <div className="az-card overflow-x-auto p-4">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-edge text-slate-400 uppercase text-[10px]">
              <tr>
                <th className="py-3 pr-4">Weapon</th>
                <th className="py-3 pr-4">Rarity</th>
                <th className="py-3 pr-4">Damage</th>
                <th className="py-3 pr-4">Pellets</th>
                <th className="py-3 pr-4">Fire Rate</th>
                <th className="py-3">Output</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-edge/60">
              {Object.values(WEAPONS).map((w) => (
                <tr key={w.id}>
                  <td className="py-3 pr-4 font-bold text-white flex items-center gap-2">
                    <Flame className="w-4 h-4" style={{ color: w.color }} /> {w.name}
                  </td>
                  <td className="py-3 pr-4 font-semibold" style={{ color: w.rarityColor }}>{w.rarity}</td>
                  <td className="py-3 pr-4">{w.damage}</td>
                  <td className="py-3 pr-4">{w.pellets}</td>
                  <td className="py-3 pr-4">{(1 / w.cooldown).toFixed(1)}/s</td>
                  <td className="py-3 font-bold text-amber-300">{w.dpsLabel}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <AdSlot label="Arsenal Mid Banner" />

      <section className="space-y-4">
        <h2 className="az-title text-xl font-bold text-white">Operator Classes</h2>
        <div className="grid md:grid-cols-3 gap-5">
          {HERO_CLASSES.map((c, i) => {
            const Icon = i === 0 ? Shield : i === 1 ? Zap : Crosshair;
            return (
              <div key={c.id} className="az-card p-6 space-y-2.5">
                <Icon className="w-6 h-6" style={{ color: c.color }} />
                <div className="az-title text-lg font-bold text-white">{c.name}</div>
                <div className="text-xs font-semibold" style={{ color: c.color }}>{c.perk}</div>
                <p className="text-xs text-slate-400 leading-relaxed">{c.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="az-title text-xl font-bold text-white">Battle Biomes</h2>
        <div className="grid md:grid-cols-3 gap-5">
          {BIOMES.map((b) => (
            <div key={b.id} className="az-card p-5 space-y-3">
              <div className="h-24 rounded-xl border border-white/10" style={{ background: `linear-gradient(135deg, ${b.groundA}, ${b.groundB})` }} />
              <div className="az-title text-base font-bold text-white">{b.name}</div>
              <p className="text-xs text-slate-400">{b.tagline}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="text-center pt-2">
        <Link to="/play" className="az-btn-primary px-8 py-3.5 text-sm">
          <Play className="w-4 h-4 fill-current" /> Drop Into Match Now
        </Link>
      </div>
    </div>
  );
}
