export const BIOMES = [
  {
    id: 'emerald_ruin',
    name: 'Emerald Ruin',
    tagline: 'Ancient mossy sanctuary with sunlit stone pools & marble cover.',
    groundA: '#0E352B',
    groundB: '#0B2B23',
    gridLine: 'rgba(110, 231, 183, 0.08)',
    wallFill: '#1B282A',
    wallTop: '#2E4648',
    wallBorder: '#34D399',
    propColor: '#1F6B54',
    ambientColor: 'rgba(110, 231, 183, 0.55)',
    stormFill: 'rgba(139, 92, 246, 0.30)',
    stormRim: '#22D3EE',
    accent: 'from-emerald-500/30 to-slatecard',
  },
  {
    id: 'solar_canyon',
    name: 'Solar Canyon',
    tagline: 'Sun-scorched sandstone mesa glowing with amber crystal veins.',
    groundA: '#4A2B1D',
    groundB: '#3B2116',
    gridLine: 'rgba(251, 191, 36, 0.09)',
    wallFill: '#3D221A',
    wallTop: '#6B3E2B',
    wallBorder: '#F59E0B',
    propColor: '#8C4E2C',
    ambientColor: 'rgba(253, 224, 71, 0.55)',
    stormFill: 'rgba(225, 29, 72, 0.28)',
    stormRim: '#FBBF24',
    accent: 'from-amber-500/30 to-slatecard',
  },
  {
    id: 'frost_citadel',
    name: 'Frost Citadel',
    tagline: 'Arctic sapphire glacier illuminated by aurora monoliths.',
    groundA: '#132742',
    groundB: '#0E1E35',
    gridLine: 'rgba(103, 232, 249, 0.1)',
    wallFill: '#1A3452',
    wallTop: '#2E5682',
    wallBorder: '#67E8F9',
    propColor: '#3B82F6',
    ambientColor: 'rgba(224, 242, 254, 0.72)',
    stormFill: 'rgba(56, 189, 248, 0.25)',
    stormRim: '#38BDF8',
    accent: 'from-sky-400/30 to-slatecard',
  },
];

export const WEAPONS = {
  sidearm: {
    id: 'sidearm',
    name: 'Pulse Sidearm',
    rarity: 'Common',
    rarityColor: '#CBD5E1',
    color: '#CBD5E1',
    damage: 19,
    cooldown: 0.29,
    speed: 740,
    pellets: 1,
    spread: 0.04,
    life: 0.9,
    dpsLabel: '66 DPS',
    desc: 'Balanced starter pistol with reliable accuracy at medium range.',
  },
  smg: {
    id: 'smg',
    name: 'Viper SMG',
    rarity: 'Uncommon',
    rarityColor: '#34D399',
    color: '#34D399',
    damage: 15,
    cooldown: 0.11,
    speed: 770,
    pellets: 1,
    spread: 0.085,
    life: 0.85,
    dpsLabel: '136 DPS',
    desc: 'Blistering close-quarters fire rate designed to melt enemy shields.',
  },
  shotgun: {
    id: 'shotgun',
    name: 'Tempest Scatter',
    rarity: 'Rare',
    rarityColor: '#38BDF8',
    color: '#38BDF8',
    damage: 16,
    cooldown: 0.58,
    speed: 640,
    pellets: 5,
    spread: 0.34,
    life: 0.52,
    dpsLabel: '138 DPS',
    desc: 'Devastating 5-bolt spread that dominates tight monument corners.',
  },
  rail: {
    id: 'rail',
    name: 'Rail Lance',
    rarity: 'Epic',
    rarityColor: '#C084FC',
    color: '#C084FC',
    damage: 58,
    cooldown: 0.78,
    speed: 1120,
    pellets: 1,
    spread: 0.01,
    life: 1.25,
    dpsLabel: '74 DPS (Sniper)',
    desc: 'Hyper-velocity precision lance capable of punishing exposed rivals.',
  },
  plasma: {
    id: 'plasma',
    name: 'Solaris Plasma',
    rarity: 'Legendary',
    rarityColor: '#F59E0B',
    color: '#FBBF24',
    damage: 30,
    cooldown: 0.19,
    speed: 880,
    pellets: 2,
    spread: 0.08,
    life: 0.95,
    dpsLabel: '315 DPS',
    desc: 'Twin-core airdrop energy rifle. High damage, fast bolts, total dominance.',
  },
};

export const HERO_CLASSES = [
  {
    id: 'vanguard',
    name: 'Vanguard',
    perk: '+35 Starting Shield',
    color: '#22D3EE',
    speedBonus: 0,
    shieldStart: 60,
    critBonus: 0,
    desc: 'Heavy frontliner built to absorb ambushes and control the center ring.',
  },
  {
    id: 'striker',
    name: 'Striker',
    perk: '+12% Movement Speed',
    color: '#34D399',
    speedBonus: 30,
    shieldStart: 25,
    critBonus: 0.04,
    desc: 'Agile flanker who rotates faster than the storm and hunts loot crates.',
  },
  {
    id: 'sharpshooter',
    name: 'Sharpshooter',
    perk: '+16% Weapon Damage',
    color: '#F59E0B',
    speedBonus: 0,
    shieldStart: 25,
    critBonus: 0.16,
    desc: 'Precision tactician dealing lethal burst damage with every bolt.',
  },
];

export const STRATEGY_SECTIONS = [
  {
    title: '1. Win the First 15 Seconds',
    body: 'Never rush the center monument empty-handed. Immediately sweep nearby outer crates for a Viper SMG, Tempest Scatter, or Shield Cell before taking your first duel.',
  },
  {
    title: '2. Respect the Shrinking Plasma Storm',
    body: 'Late-game storm damage climbs quickly. Rotate inward with 10+ seconds of margin while hugging cover walls to catch hurried rivals out in the open.',
  },
  {
    title: '3. Chase Glowing Supply Airdrops',
    body: 'Twice per match, a golden flare beacon drops a Supply Crate containing the Legendary Solaris Plasma (315 DPS) plus full armor & healing. Watch the radar carefully before looting!',
  },
  {
    title: '4. Peek & Strafe Around Pillars',
    body: 'Stand near stone corners so you can burst-fire and step back behind hard cover while enemies waste cooldowns. Shotguns excel on corners; Rail Lances dominate open lanes.',
  },
  {
    title: '5. Choose the Right Operator Class',
    body: 'Beginners love Vanguard for the extra +35 Shield buffer. Aggressive players crush mid-game with Striker speed, while experienced aimers melt lobbies with Sharpshooter (+16% dmg).',
  },
];

export const FAQS = [
  {
    q: 'Is Asterion Zone free to play?',
    a: 'Yes — Asterion Zone is 100% free with zero signup, zero downloads, and zero pay-to-win items. Every weapon, biome, and class is open to all players.',
  },
  {
    q: 'Does it work on mobile phones and tablets?',
    a: 'Yes! On touch screens, Asterion Zone automatically activates smooth thumb controls (left movement pad + right fire/auto-aim button). On PC, use WASD/Arrows + Mouse.',
  },
  {
    q: 'How are my rank and stats saved?',
    a: 'Your career stats (Matches, Wins, Eliminations, XP, and Rank from Bronze to Grandmaster) save automatically in your browser localStorage — no account needed.',
  },
  {
    q: 'How many biomes and weapons are in the game?',
    a: 'Three distinct biomes (Emerald Ruin, Solar Canyon, Frost Citadel), 5 rarity-tiered weapons up to the Legendary Solaris Plasma, 3 operator classes, and mid-match supply airdrops.',
  },
];

export function getRankInfo(xp = 0) {
  const tiers = [
    { name: 'Bronze', min: 0, color: '#D97706' },
    { name: 'Silver', min: 250, color: '#CBD5E1' },
    { name: 'Gold', min: 700, color: '#FBBF24' },
    { name: 'Platinum', min: 1400, color: '#22D3EE' },
    { name: 'Diamond', min: 2500, color: '#A78BFA' },
    { name: 'Grandmaster', min: 4200, color: '#F43F5E' },
  ];
  let current = tiers[0];
  let next = tiers[1];
  for (let i = 0; i < tiers.length; i++) {
    if (xp >= tiers[i].min) {
      current = tiers[i];
      next = tiers[i + 1] || null;
    }
  }
  return { current, next };
}
