import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Play, Shield, Crosshair, Zap, Trophy, ChevronDown, ArrowRight, Flame, Sparkles } from 'lucide-react';
import { BIOMES, HERO_CLASSES, WEAPONS, FAQS, getRankInfo } from '../lib/gameData';
import { loadCareer } from '../lib/career';
import { AdSlot } from '../components/AdSlot';

export function HomePage() {
  const [openFaq, setOpenFaq] = useState(0);
  const career = loadCareer();
  const rank = getRankInfo(career.xp);

  return (
    <div className="space-y-20 pb-8">
      {/* HERO */}
      <section className="relative overflow-hidden border-b border-edge">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_40%,rgba(34,211,238,0.18),transparent_48%),radial-gradient(circle_at_20%_25%,rgba(245,158,11,0.14),transparent_45%)] pointer-events-none" />
        <div className="mx-auto max-w-7xl px-4 py-16 sm:py-24 relative grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <span className="inline-flex items-center gap-2 rounded-full border border-cyanfx/35 bg-cyanfx/10 px-4 py-1.5 text-xs font-semibold text-cyan-200">
              <Sparkles className="w-3.5 h-3.5 text-cyanfx" /> Instant Browser Play • Zero Login • 60 FPS
            </span>
            <h1 className="az-title text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-[1.08] tracking-wide az-gradient-text">
              Drop. Loot. Outlast All 20.
            </h1>
            <p className="max-w-xl mx-auto lg:mx-0 text-sm sm:text-base text-slate-300 leading-relaxed">
              Enter <strong className="text-white">Asterion Zone</strong> — a fast, high-craft 2D tactical battle royale right in your browser.
              Master 3 atmospheric biomes, chase golden airdrop crates for the Legendary <em>Solaris Plasma</em>, and climb from Bronze to Grandmaster.
            </p>
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-2">
              <Link to="/play" className="az-btn-primary px-8 py-3.5 text-base">
                <Play className="w-5 h-5 fill-current" /> Play Free Now
              </Link>
              <Link to="/guide" className="az-btn-ghost px-6 py-3.5 text-base">
                Pro Strategy Guide
              </Link>
            </div>
            <div className="grid grid-cols-3 gap-4 max-w-md mx-auto lg:mx-0 pt-5 border-t border-edge">
              <div>
                <div className="az-title text-lg font-bold text-cyan-300">3 Biomes</div>
                <div className="text-[11px] text-slate-400">Dynamic weather</div>
              </div>
              <div>
                <div className="az-title text-lg font-bold text-amber-300">5 Tiers</div>
                <div className="text-[11px] text-slate-400">Up to Legendary</div>
              </div>
              <div>
                <div className="az-title text-lg font-bold text-emerald-300">20 Heroes</div>
                <div className="text-[11px] text-slate-400">Fast survival</div>
              </div>
            </div>
          </div>

          {/* Live Career Card + Stylized Preview */}
          <div className="lg:col-span-5 space-y-4">
            <div className="az-card p-6 border-cyanfx/35 space-y-5 relative overflow-hidden">
              <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-cyanfx/15 blur-2xl pointer-events-none" />
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-[11px] uppercase tracking-widest text-slate-400">Your Career Rank</div>
                  <div className="az-title text-2xl font-extrabold mt-0.5" style={{ color: rank.current.color }}>
                    {rank.current.name}
                  </div>
                </div>
                <Trophy className="w-10 h-10 text-amber-400" />
              </div>
              <div className="grid grid-cols-3 gap-2.5 text-center">
                <div className="rounded-xl bg-void/70 border border-edge p-3">
                  <div className="az-title text-lg font-bold text-white">{career.wins}</div>
                  <div className="text-[10px] text-slate-400">Wins</div>
                </div>
                <div className="rounded-xl bg-void/70 border border-edge p-3">
                  <div className="az-title text-lg font-bold text-cyan-300">{career.kills}</div>
                  <div className="text-[10px] text-slate-400">Eliminations</div>
                </div>
                <div className="rounded-xl bg-void/70 border border-edge p-3">
                  <div className="az-title text-lg font-bold text-amber-300">{career.matches}</div>
                  <div className="text-[10px] text-slate-400">Matches</div>
                </div>
              </div>
              <div className="text-[11px] text-slate-400 flex items-center justify-between">
                <span>XP: {career.xp.toLocaleString()}</span>
                <span>{rank.next ? `Next: ${rank.next.name} (${rank.next.min} XP)` : 'Max Rank Achieved!'}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4">
        <AdSlot label="Header Display Banner" />
      </section>

      {/* BIOMES */}
      <section className="mx-auto max-w-7xl px-4 space-y-8">
        <div className="text-center space-y-2">
          <div className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-300">Dynamic Arenas</div>
          <h2 className="az-title text-3xl font-bold text-white">Choose Your Biome</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {BIOMES.map((b) => (
            <Link
              key={b.id}
              to={`/play?biome=${b.id}`}
              className={`group rounded-2xl border border-edge bg-gradient-to-b ${b.accent} p-6 space-y-4 transition hover:-translate-y-1 hover:border-cyanfx`}
            >
              <div
                className="h-32 rounded-xl border border-white/10 relative overflow-hidden"
                style={{ background: `radial-gradient(circle at 35% 40%, ${b.groundA}, ${b.groundB})` }}
              >
                <div className="absolute inset-4 border-2 rounded-lg opacity-60" style={{ borderColor: b.wallBorder }} />
                <div className="absolute bottom-3 right-3 h-4 w-4 rounded-full blur-[2px]" style={{ background: b.stormRim }} />
              </div>
              <div>
                <h3 className="az-title text-lg font-bold text-white group-hover:text-cyan-200">{b.name}</h3>
                <p className="text-xs text-slate-300 mt-1">{b.tagline}</p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300">
                Drop Here <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* CLASSES */}
      <section className="mx-auto max-w-7xl px-4 space-y-8">
        <div className="text-center space-y-2">
          <div className="text-xs font-bold uppercase tracking-[0.2em] text-amber-300">Operator Loadouts</div>
          <h2 className="az-title text-3xl font-bold text-white">3 Tactical Classes</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {HERO_CLASSES.map((cl, i) => {
            const Icon = i === 0 ? Shield : i === 1 ? Zap : Crosshair;
            return (
              <div key={cl.id} className="az-card p-6 space-y-3 border-edge hover:border-cyanfx/40 transition">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-void" style={{ color: cl.color }}>
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="az-title text-lg font-bold text-white">{cl.name}</h3>
                <div className="text-xs font-semibold" style={{ color: cl.color }}>{cl.perk}</div>
                <p className="text-xs text-slate-400 leading-relaxed">{cl.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ARSENAL PREVIEW */}
      <section className="mx-auto max-w-7xl px-4 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-300">Loot & Airdrops</div>
            <h2 className="az-title text-3xl font-bold text-white">5 Rarity Weapon Tiers</h2>
          </div>
          <Link to="/arsenal" className="az-btn-ghost text-xs py-2">
            Full Arsenal <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {Object.values(WEAPONS).map((w) => (
            <div key={w.id} className="az-card p-4 space-y-2 border-edge">
              <div className="text-[10px] font-bold uppercase tracking-wider" style={{ color: w.rarityColor }}>
                {w.rarity}
              </div>
              <div className="font-semibold text-sm text-white flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5" style={{ color: w.color }} /> {w.name}
              </div>
              <div className="text-[11px] text-amber-300 font-bold">{w.dpsLabel}</div>
              <p className="text-[11px] text-slate-400">{w.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-3xl px-4 space-y-5">
        <h2 className="az-title text-2xl sm:text-3xl font-bold text-white text-center">Frequently Asked Questions</h2>
        <div className="space-y-3">
          {FAQS.map((f, idx) => (
            <div key={f.q} className="az-card overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-white"
              >
                <span>{f.q}</span>
                <ChevronDown className={`w-4 h-4 text-cyan-300 shrink-0 transition-transform ${openFaq === idx ? 'rotate-180' : ''}`} />
              </button>
              {openFaq === idx && (
                <div className="px-5 pb-4 pt-2 border-t border-edge text-xs text-slate-300 leading-relaxed">
                  {f.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
