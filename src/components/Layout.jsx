import React, { useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Crosshair, BookOpen, Shield, Play } from 'lucide-react';
import { GoogleSaveButton } from './GoogleSaveButton';

export function Layout({ children }) {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  const navItems = [
    { to: '/', label: 'Home' },
    { to: '/arsenal', label: 'Arsenal' },
    { to: '/guide', label: 'Strategy Guide' },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-40 border-b border-edge bg-void/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4">
          <Link to="/" className="flex items-center gap-2.5 group">
            <img src="/logo.svg" alt="Asterion Zone" className="h-9 w-9 transition-transform group-hover:scale-105" />
            <div className="leading-none">
              <div className="az-title text-sm sm:text-base font-extrabold tracking-widest az-gradient-text">
                ASTERION ZONE
              </div>
              <div className="text-[10px] tracking-[0.22em] text-slate-400 uppercase mt-0.5">
                Tactical Battle Royale
              </div>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                className={({ isActive }) =>
                  `px-3.5 py-2 rounded-lg text-sm font-medium transition ${
                    isActive
                      ? 'bg-cyanfx/15 text-cyan-200 border border-cyanfx/35'
                      : 'text-slate-300 hover:text-white hover:bg-white/5'
                  }`
                }
              >
                {n.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <GoogleSaveButton />
            <Link to="/play" className="az-btn-primary py-2 px-4 text-xs sm:text-sm">
              <Play className="w-3.5 h-3.5 fill-current" /> Play Free
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="mt-16 border-t border-edge bg-slatecard/60">
        <div className="mx-auto max-w-7xl px-4 py-10">
          <div className="grid sm:grid-cols-3 gap-8 text-xs text-slate-400">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <img src="/logo.svg" alt="Asterion Zone" className="h-7 w-7" />
                <span className="az-title text-sm font-bold az-gradient-text">ASTERION ZONE</span>
              </div>
              <p className="leading-relaxed">
                Free instant-play 2D tactical battle royale built for desktop and mobile browsers.
                No downloads, no accounts, no pay-to-win.
              </p>
            </div>

            <div className="space-y-2">
              <div className="font-semibold text-slate-200 uppercase tracking-wider text-[11px]">Explore</div>
              <div className="flex flex-col gap-1.5">
                <Link to="/play" className="inline-flex items-center gap-1.5 hover:text-cyan-300"><Crosshair className="w-3.5 h-3.5" /> Drop Into Arena</Link>
                <Link to="/arsenal" className="inline-flex items-center gap-1.5 hover:text-cyan-300"><Shield className="w-3.5 h-3.5" /> Weapons & Classes</Link>
                <Link to="/guide" className="inline-flex items-center gap-1.5 hover:text-cyan-300"><BookOpen className="w-3.5 h-3.5" /> Survival Guide</Link>
              </div>
            </div>

            <div className="space-y-2">
              <div className="font-semibold text-slate-200 uppercase tracking-wider text-[11px]">More Free Games</div>
              <div className="flex flex-col gap-1.5">
                <a href="https://dhan-kuber-rummy-live.vercel.app/games" target="_blank" rel="noopener noreferrer" className="hover:text-cyan-300">Dhan Kuber 9-Game Hub ↗</a>
                <a href="https://ember-realm.vercel.app/" target="_blank" rel="noopener noreferrer" className="hover:text-cyan-300">Ember Realm (Fantasy RPG) ↗</a>
                <Link to="/privacy" className="hover:text-cyan-300 pt-1 border-t border-edge/60">Privacy Policy</Link>
                <Link to="/terms" className="hover:text-cyan-300">Terms of Service</Link>
                <Link to="/contact" className="hover:text-cyan-300">Contact</Link>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-edge flex flex-col sm:flex-row justify-between gap-2 text-[11px] text-slate-500">
            <span>© {new Date().getFullYear()} Asterion Zone. All rights reserved.</span>
            <span>100% Free Browser Game • Supported by Google AdSense</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
