const KEY = 'asterion_career_v1';

const DEFAULT = {
  matches: 0,
  wins: 0,
  kills: 0,
  bestRank: 20,
  xp: 0,
};

export function loadCareer() {
  try {
    return { ...DEFAULT, ...JSON.parse(localStorage.getItem(KEY) || '{}') };
  } catch {
    return DEFAULT;
  }
}

export function saveMatchResult({ won, rank, kills }) {
  const prev = loadCareer();
  const xpGain = won ? 260 + kills * 28 : Math.max(25, (21 - rank) * 10 + kills * 20);
  const next = {
    matches: prev.matches + 1,
    wins: prev.wins + (won ? 1 : 0),
    kills: prev.kills + kills,
    bestRank: Math.min(prev.bestRank || 20, rank),
    xp: prev.xp + xpGain,
  };
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return { ...next, xpGain };
}
