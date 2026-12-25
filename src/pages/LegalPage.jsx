import React from 'react';

export function LegalPage({ type }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <div className="az-card p-7 sm:p-9 space-y-4 text-sm text-slate-300 leading-relaxed">
        {type === 'privacy' && (
          <>
            <h1 className="az-title text-2xl sm:text-3xl font-bold az-gradient-text">Privacy Policy</h1>
            <p className="text-xs text-slate-400">Effective: December 2026</p>
            <p>
              Asterion Zone is a free-to-play browser game that requires no account, login, or personal registration.
              Career stats (matches, wins, eliminations, XP) are stored locally inside your own browser using <code>localStorage</code> and never leave your device.
            </p>
            <p>
              We use third-party advertising services (Google AdSense), which may use cookies to serve relevant ads in accordance with Google&apos;s advertising policies. You can manage ad personalization anytime in your Google Ad Settings.
            </p>
          </>
        )}
        {type === 'terms' && (
          <>
            <h1 className="az-title text-2xl sm:text-3xl font-bold az-gradient-text">Terms of Service</h1>
            <p className="text-xs text-slate-400">Effective: December 2026</p>
            <p>
              Asterion Zone is provided free for personal entertainment. There are no real-money transactions, betting, gambling, or monetary prizes anywhere on this website.
            </p>
            <p>
              All game graphics, code, names, and guides are owned by Asterion Zone. Automated scraping, redistribution, or malicious disruption of the site is prohibited.
            </p>
          </>
        )}
        {type === 'contact' && (
          <>
            <h1 className="az-title text-2xl sm:text-3xl font-bold az-gradient-text">Contact</h1>
            <p>
              Questions, bug reports, or feedback about Asterion Zone? Reach out anytime and we&apos;ll be happy to help improve the arena!
            </p>
            <div className="rounded-xl border border-edge bg-void/70 p-4 text-xs space-y-1">
              <div><strong className="text-cyan-300">Website:</strong> https://asterion-zone.vercel.app</div>
              <div><strong className="text-cyan-300">Category:</strong> Free-to-Play Browser Games</div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
