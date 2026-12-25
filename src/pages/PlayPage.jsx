import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  Trophy,
  Crosshair,
  Shield,
  Heart,
  Users,
  Zap,
  Sparkles,
  ArrowLeft,
  Maximize2,
  Minimize2,
} from 'lucide-react';
import { BIOMES, WEAPONS, HERO_CLASSES, getRankInfo } from '../lib/gameData';
import { playSfx } from '../lib/sound';
import { saveMatchResult } from '../lib/career';
import { AdSlot } from '../components/AdSlot';

const VIEW_W = 1040;
const VIEW_H = 585;
const WORLD = 2100;
const TOTAL_HEROES = 20;

const BOT_NAMES = [
  'Vex', 'Kael', 'Nova', 'Orion', 'Lyra', 'Zed', 'Astra', 'Riven',
  'Sora', 'Nyx', 'Talon', 'Echo', 'Cyrus', 'Juno', 'Draco', 'Faye',
  'Maverick', 'Sable', 'Quinn',
];

function createWalls() {
  const walls = [];
  // Central citadel ring
  walls.push({ x: 960, y: 960, w: 180, h: 180 });
  const layout = [
    // Inner tactical pillars
    [640, 620, 150, 38], [1310, 620, 150, 38],
    [640, 1442, 150, 38], [1310, 1442, 150, 38],
    [540, 960, 40, 210], [1520, 960, 40, 210],
    [950, 500, 200, 36], [950, 1564, 200, 36],
    // Outer ruins
    [280, 320, 160, 34], [1660, 320, 160, 34],
    [280, 1746, 160, 34], [1660, 1746, 160, 34],
    [320, 980, 110, 34], [1670, 980, 110, 34],
    [1020, 240, 60, 120], [1020, 1740, 60, 120],
  ];
  for (const [x, y, w, h] of layout) walls.push({ x, y, w, h });
  return walls;
}

function createProps() {
  return Array.from({ length: 34 }, (_, i) => ({
    x: 160 + ((i * 379) % (WORLD - 320)),
    y: 160 + ((i * 547) % (WORLD - 320)),
    r: 22 + (i % 4) * 14,
  }));
}

function hitsWall(x, y, r, walls) {
  for (const w of walls) {
    const cx = Math.max(w.x, Math.min(x, w.x + w.w));
    const cy = Math.max(w.y, Math.min(y, w.y + w.h));
    if (Math.hypot(x - cx, y - cy) < r) return true;
  }
  return false;
}

function spawnLoot(walls) {
  const pool = ['smg', 'smg', 'shotgun', 'shotgun', 'rail', 'medkit', 'medkit', 'shield', 'shield', 'speed'];
  const items = [];
  for (let i = 0; i < 40; i++) {
    let x = 140 + Math.random() * (WORLD - 280);
    let y = 140 + Math.random() * (WORLD - 280);
    let tries = 0;
    while (hitsWall(x, y, 26, walls) && tries < 20) {
      x = 140 + Math.random() * (WORLD - 280);
      y = 140 + Math.random() * (WORLD - 280);
      tries++;
    }
    items.push({ id: `lt_${i}`, x, y, type: pool[i % pool.length], taken: false, isDrop: false });
  }
  return items;
}

function createMatch(heroClass, biome) {
  const walls = createWalls();
  const heroes = [];
  for (let i = 0; i < TOTAL_HEROES; i++) {
    const ang = (Math.PI * 2 * i) / TOTAL_HEROES;
    const rad = 760 + (i % 3) * 60;
    let x = WORLD / 2 + Math.cos(ang) * rad;
    let y = WORLD / 2 + Math.sin(ang) * rad;
    if (hitsWall(x, y, 26, walls)) {
      x = WORLD / 2 + Math.cos(ang) * 620;
      y = WORLD / 2 + Math.sin(ang) * 620;
    }
    const isP = i === 0;
    heroes.push({
      id: isP ? 'player' : `bot_${i}`,
      name: isP ? 'YOU' : BOT_NAMES[i - 1],
      isPlayer: isP,
      x,
      y,
      r: 17,
      angle: ang + Math.PI,
      hp: isP ? 120 : 100,
      maxHp: isP ? 120 : 100,
      shield: isP ? Math.min(100, heroClass.shieldStart + 25) : 15,
      maxShield: 100,
      speedBonus: isP ? heroClass.speedBonus : 0,
      critBonus: isP ? heroClass.critBonus : 0,
      speedBoost: 0,
      ultCd: 0,
      weapon: 'sidearm',
      cooldown: 0,
      recoil: 0,
      muzzle: 0,
      alive: true,
      kills: 0,
      color: isP ? heroClass.color : ['#34D399', '#A78BFA', '#FB7185', '#FBBF24', '#38BDF8'][i % 5],
      aiTimer: Math.random() * 1.4,
      aiStrafe: Math.random() < 0.5 ? 1 : -1,
    });
  }

  return {
    running: false,
    over: false,
    time: 0,
    shake: 0,
    biome,
    walls,
    props: createProps(),
    heroes,
    bullets: [],
    loot: spawnLoot(walls),
    particles: [],
    floaters: [], // floating damage numbers
    ambient: Array.from({ length: 48 }, (_, i) => ({
      x: (i * 173) % VIEW_W,
      y: (i * 127) % VIEW_H,
      vx: 14 + (i % 4) * 7,
      vy: 12 + (i % 3) * 8,
      r: 1.5 + (i % 3) * 1.1,
    })),
    airdropTimer: 18,
    airdropCount: 0,
    killFeed: [],
    zone: {
      cx: WORLD / 2 + (Math.random() - 0.5) * 260,
      cy: WORLD / 2 + (Math.random() - 0.5) * 260,
      radius: 1320,
      targetRadius: 120,
      shrinkRate: 13.5,
    },
    pointer: { x: VIEW_W / 2 + 120, y: VIEW_H / 2, down: false },
    touchMove: { dx: 0, dy: 0 },
    touchFire: false,
  };
}

export function PlayPage() {
  const [params] = useSearchParams();
  const initialBiome = BIOMES.find((b) => b.id === params.get('biome'))?.id || BIOMES[0].id;

  const [biomeId, setBiomeId] = useState(initialBiome);
  const [classId, setClassId] = useState(HERO_CLASSES[0].id);
  const [soundOn, setSoundOn] = useState(true);
  const [isFs, setIsFs] = useState(false);
  const [phase, setPhase] = useState('setup'); // 'setup' | 'playing' | 'over'
  const [hud, setHud] = useState({ hp: 100, shield: 60, alive: TOTAL_HEROES, kills: 0, weapon: WEAPONS.sidearm, zoneR: 1320, feed: [], notice: '', ultCd: 0 });
  const [summary, setSummary] = useState(null);

  const canvasRef = useRef(null);
  const shellRef = useRef(null);
  const keysRef = useRef({});
  const stateRef = useRef(createMatch(HERO_CLASSES[0], BIOMES[0]));
  const soundRef = useRef(true);
  const rafRef = useRef(null);
  const lastRef = useRef(0);

  soundRef.current = soundOn;
  const activeBiome = BIOMES.find((b) => b.id === biomeId) || BIOMES[0];
  const activeClass = HERO_CLASSES.find((c) => c.id === classId) || HERO_CLASSES[0];

  const enterFs = useCallback(() => {
    setIsFs(true);
    try {
      const el = shellRef.current;
      if (el && !document.fullscreenElement && el.requestFullscreen) {
        el.requestFullscreen().catch(() => {});
      }
    } catch {}
  }, []);

  const toggleFs = useCallback(() => {
    setIsFs((prev) => {
      const next = !prev;
      try {
        if (next && shellRef.current && !document.fullscreenElement && shellRef.current.requestFullscreen) {
          shellRef.current.requestFullscreen().catch(() => {});
        } else if (!next && document.fullscreenElement) {
          document.exitFullscreen().catch(() => {});
        }
      } catch {}
      return next;
    });
  }, []);

  useEffect(() => {
    document.body.style.overflow = isFs ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isFs]);

  useEffect(() => {
    const fn = () => {
      if (!document.fullscreenElement) {
        // Keep CSS theater fullscreen if user hasn't explicitly exited via Escape/F/button
      } else {
        setIsFs(true);
      }
    };
    const onEsc = (e) => {
      if (e.code === 'Escape') setIsFs(false);
    };
    document.addEventListener('fullscreenchange', fn);
    window.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('fullscreenchange', fn);
      window.removeEventListener('keydown', onEsc);
    };
  }, []);

  useEffect(() => {
    if (phase === 'setup') {
      stateRef.current = createMatch(activeClass, activeBiome);
    }
  }, [activeBiome, activeClass, phase]);

  const startGame = useCallback(() => {
    enterFs();
    const m = createMatch(activeClass, activeBiome);
    m.running = true;
    stateRef.current = m;
    setSummary(null);
    setPhase('playing');
    playSfx('loot', soundRef.current);
  }, [activeClass, activeBiome, enterFs]);

  const endGame = useCallback((won, rank, kills) => {
    const s = stateRef.current;
    if (s.over) return;
    s.running = false;
    s.over = true;
    const career = saveMatchResult({ won, rank, kills });
    playSfx(won ? 'win' : 'lose', soundRef.current);
    setSummary({ won, rank, kills, xpGain: career.xpGain, rankInfo: getRankInfo(career.xp) });
    setPhase('over');
  }, []);

  const triggerUlt = useCallback(() => {
    const s = stateRef.current;
    if (!s.running) return;
    const pl = s.heroes[0];
    if (!pl.alive || (pl.ultCd || 0) > 0) return;
    pl.ultCd = 14;
    pl.shield = Math.min(100, pl.shield + 45);
    pl.hp = Math.min(100, pl.hp + 25);
    pl.speedBoost = 4.5;
    s.shake = 10;
    s.floaters.push({ x: pl.x, y: pl.y - 34, vy: -45, text: 'APEX SURGE!', color: '#FDE047', life: 0.95 });
    s.killFeed.unshift('⚡ You activated APEX SURGE (+HP/+Shield/+Speed)!');
    s.killFeed = s.killFeed.slice(0, 4);
    for (let i = 0; i < 16; i++) {
      const a = (Math.PI * 2 * i) / 16;
      s.particles.push({ x: pl.x, y: pl.y, vx: Math.cos(a) * 210, vy: Math.sin(a) * 210, life: 0.45, maxLife: 0.45, color: '#38BDF8', r: 4 });
    }
    playSfx('loot', soundRef.current);
  }, []);

  useEffect(() => {
    const kd = (e) => {
      keysRef.current[e.code] = true;
      if (e.code === 'KeyF') toggleFs();
      if (e.code === 'KeyE' || e.code === 'KeyH') triggerUlt();
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code) && phase === 'playing') {
        e.preventDefault();
      }
    };
    const ku = (e) => { keysRef.current[e.code] = false; };
    window.addEventListener('keydown', kd, { passive: false });
    window.addEventListener('keyup', ku);
    return () => { window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); };
  }, [phase, toggleFs, triggerUlt]);

  // 60fps Engine
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let hudTick = 0;

    const addBurst = (s, x, y, color, count = 10, spdMax = 190) => {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 45 + Math.random() * spdMax;
        s.particles.push({
          x, y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          life: 0.28 + Math.random() * 0.24,
          maxLife: 0.52,
          color,
          r: 2.5 + Math.random() * 3.5,
        });
      }
    };

    const fire = (s, shooter, angle) => {
      const w = WEAPONS[shooter.weapon] || WEAPONS.sidearm;
      shooter.cooldown = w.cooldown;
      shooter.recoil = 5;
      shooter.muzzle = 0.08;
      for (let i = 0; i < w.pellets; i++) {
        const a = angle + (Math.random() - 0.5) * w.spread;
        const dmg = Math.round(w.damage * (1 + shooter.critBonus));
        s.bullets.push({
          x: shooter.x + Math.cos(a) * (shooter.r + 12),
          y: shooter.y + Math.sin(a) * (shooter.r + 12),
          px: shooter.x + Math.cos(a) * (shooter.r + 4),
          py: shooter.y + Math.sin(a) * (shooter.r + 4),
          vx: Math.cos(a) * w.speed,
          vy: Math.sin(a) * w.speed,
          damage: dmg,
          ownerId: shooter.id,
          color: w.color,
          life: w.life,
          r: shooter.weapon === 'rail' ? 5 : shooter.weapon === 'plasma' ? 5.5 : 4,
        });
      }
      if (shooter.isPlayer) {
        s.shake = Math.max(s.shake, shooter.weapon === 'rail' ? 7 : shooter.weapon === 'shotgun' ? 5 : 2);
        playSfx(shooter.weapon === 'rail' ? 'sniper' : 'shot', soundRef.current);
      }
    };

    const hitHero = (s, victim, dmg, attackerId, showNumber = true) => {
      if (!victim.alive) return;
      let rem = dmg;
      // Progressive difficulty: bots deal gentle damage early, ramping up in late circle!
      if (victim.isPlayer && attackerId && attackerId !== 'storm') {
        const aliveCnt = s.heroes.filter((h) => h.alive).length;
        const earlyFactor = aliveCnt > 14 ? 0.42 : aliveCnt > 8 ? 0.62 : aliveCnt > 4 ? 0.8 : 1.0;
        rem = Math.max(3, Math.round(dmg * earlyFactor));
      }
      let shieldHit = false;
      if (victim.shield > 0) {
        const absorbed = Math.min(victim.shield, rem);
        victim.shield -= absorbed;
        rem -= absorbed;
        shieldHit = absorbed > 0;
      }
      victim.hp -= rem;
      if (showNumber) {
        s.floaters.push({
          x: victim.x + (Math.random() - 0.5) * 14,
          y: victim.y - victim.r - 8,
          vy: -48,
          text: `-${Math.round(dmg)}`,
          color: shieldHit ? '#38BDF8' : dmg >= 40 ? '#FBBF24' : '#FDA4AF',
          life: 0.65,
        });
      }
      if (victim.hp <= 0) {
        victim.hp = 0;
        victim.alive = false;
        addBurst(s, victim.x, victim.y, victim.color, 24, 240);
        const killer = s.heroes.find((h) => h.id === attackerId);
        if (killer) {
          killer.kills += 1;
          if (killer.isPlayer) {
            s.shake = 9;
            playSfx('ko', soundRef.current);
            const streakTxt = killer.kills >= 5 ? 'GODLIKE!' : killer.kills >= 3 ? 'RAMPAGE!' : killer.kills === 2 ? 'DOUBLE KO!' : 'ELIMINATED!';
            s.floaters.push({ x: victim.x, y: victim.y - 36, vy: -52, text: streakTxt, color: '#FDE047', life: 0.95 });
          }
        }
        s.killFeed.unshift(killer ? `${killer.name} eliminated ${victim.name}` : `${victim.name} lost to the Storm`);
        s.killFeed = s.killFeed.slice(0, 4);

        const aliveNow = s.heroes.filter((h) => h.alive);
        if (victim.isPlayer) {
          endGame(false, aliveNow.length + 1, victim.kills);
        } else if (aliveNow.length === 1 && aliveNow[0].isPlayer) {
          endGame(true, 1, aliveNow[0].kills);
        }
      }
    };

    const update = (dt) => {
      const s = stateRef.current;
      s.time += dt;
      if (s.shake > 0) s.shake = Math.max(0, s.shake - dt * 24);

      // Ambient drifting particles (leaves / dust / snow)
      for (const a of s.ambient) {
        a.x = (a.x + a.vx * dt) % VIEW_W;
        a.y = (a.y + a.vy * dt) % VIEW_H;
      }

      if (!s.running) return;

      // Shrink plasma storm
      if (s.zone.radius > s.zone.targetRadius) {
        s.zone.radius = Math.max(s.zone.targetRadius, s.zone.radius - s.zone.shrinkRate * dt);
      }

      // Supply Airdrop event (Legendary Solaris Plasma!)
      if (s.airdropCount < 2) {
        s.airdropTimer -= dt;
        if (s.airdropTimer <= 0) {
          s.airdropCount += 1;
          s.airdropTimer = 26;
          const ang = Math.random() * Math.PI * 2;
          const dist = Math.random() * Math.min(260, s.zone.radius * 0.55);
          const dx = s.zone.cx + Math.cos(ang) * dist;
          const dy = s.zone.cy + Math.sin(ang) * dist;
          s.loot.push({ id: `drop_${s.airdropCount}`, x: dx, y: dy, type: 'plasma', taken: false, isDrop: true });
          s.killFeed.unshift('⚡ Supply Airdrop landed with Solaris Plasma!');
          s.killFeed = s.killFeed.slice(0, 4);
          playSfx('loot', soundRef.current);
        }
      }

      const player = s.heroes[0];
      if (player.alive) {
        let mx = s.touchMove.dx;
        let my = s.touchMove.dy;
        const k = keysRef.current;
        if (k.ArrowUp) my -= 1;
        if (k.ArrowDown) my += 1;
        if (k.ArrowLeft) mx -= 1;
        if (k.ArrowRight) mx += 1;
        const mag = Math.hypot(mx, my);
        if (mag > 0) {
          const spd = (245 + player.speedBonus + (player.speedBoost > 0 ? 75 : 0)) * dt;
          const nx = Math.max(34, Math.min(WORLD - 34, player.x + (mx / mag) * spd));
          const ny = Math.max(34, Math.min(WORLD - 34, player.y + (my / mag) * spd));
          if (!hitsWall(nx, player.y, player.r, s.walls)) player.x = nx;
          if (!hitsWall(player.x, ny, player.r, s.walls)) player.y = ny;
        }
        if (player.speedBoost > 0) player.speedBoost -= dt;
        if (player.ultCd > 0) player.ultCd = Math.max(0, player.ultCd - dt);
        if (player.recoil > 0) player.recoil = Math.max(0, player.recoil - dt * 28);
        if (player.muzzle > 0) player.muzzle = Math.max(0, player.muzzle - dt);
        if (player.cooldown > 0) player.cooldown -= dt;

        // Touch auto-aim at nearest rival, otherwise mouse aim
        if (s.touchFire) {
          let target = null, td = Infinity;
          for (const o of s.heroes) {
            if (!o.alive || o.isPlayer) continue;
            const d = Math.hypot(o.x - player.x, o.y - player.y);
            if (d < td) { td = d; target = o; }
          }
          if (target) player.angle = Math.atan2(target.y - player.y, target.x - player.x);
        } else {
          const camX = Math.max(0, Math.min(WORLD - VIEW_W, player.x - VIEW_W / 2));
          const camY = Math.max(0, Math.min(WORLD - VIEW_H, player.y - VIEW_H / 2));
          player.angle = Math.atan2(camY + s.pointer.y - player.y, camX + s.pointer.x - player.x);
        }

        if ((s.pointer.down || s.touchFire || k.Space || k.KeyW || k.KeyA || k.KeyS || k.KeyD) && player.cooldown <= 0) {
          fire(s, player, player.angle);
        }
      }

      // Tactical AI Bots (gentle early game, sharper in final circle!)
      const aliveTotal = s.heroes.filter((x) => x.alive).length;
      const diffScale = aliveTotal > 14 ? 0.35 : aliveTotal > 8 ? 0.58 : aliveTotal > 4 ? 0.8 : 1.0;
      for (const h of s.heroes) {
        if (!h.alive || h.isPlayer) continue;
        if (h.cooldown > 0) h.cooldown -= dt;
        if (h.recoil > 0) h.recoil = Math.max(0, h.recoil - dt * 26);
        if (h.muzzle > 0) h.muzzle = Math.max(0, h.muzzle - dt);
        if (h.speedBoost > 0) h.speedBoost -= dt;
        h.aiTimer -= dt;
        if (h.aiTimer <= 0) {
          h.aiTimer = 0.8 + Math.random() * 1.4;
          h.aiStrafe = Math.random() < 0.5 ? 1 : -1;
        }
        let nearest = null, nd = Infinity;
        for (const o of s.heroes) {
          if (!o.alive || o.id === h.id) continue;
          const d = Math.hypot(o.x - h.x, o.y - h.y);
          if (d < nd) { nd = d; nearest = o; }
        }
        const dz = Math.hypot(h.x - s.zone.cx, h.y - s.zone.cy);
        let vx = 0, vy = 0;
        if (dz > s.zone.radius - 90) {
          const a = Math.atan2(s.zone.cy - h.y, s.zone.cx - h.x);
          vx = Math.cos(a); vy = Math.sin(a);
        } else if (nearest && nd < 440) {
          const a = Math.atan2(nearest.y - h.y, nearest.x - h.x);
          h.angle = a;
          const st = a + (Math.PI / 2) * h.aiStrafe;
          vx = Math.cos(st) * 0.65 + (nd > 220 ? Math.cos(a) * 0.42 : -Math.cos(a) * 0.35);
          vy = Math.sin(st) * 0.65 + (nd > 220 ? Math.sin(a) * 0.42 : -Math.sin(a) * 0.35);
          const fireChance = 0.14 + diffScale * 0.24;
          const spread = 0.32 - diffScale * 0.16;
          if (h.cooldown <= 0 && Math.random() < fireChance) fire(s, h, a + (Math.random() - 0.5) * spread);
        } else if (nearest) {
          const a = Math.atan2(nearest.y - h.y, nearest.x - h.x);
          vx = Math.cos(a) * 0.68; vy = Math.sin(a) * 0.68;
          h.angle = a;
        }
        const mg = Math.hypot(vx, vy) || 1;
        const spd = (108 + diffScale * 48) * dt;
        const nx = Math.max(34, Math.min(WORLD - 34, h.x + (vx / mg) * spd));
        const ny = Math.max(34, Math.min(WORLD - 34, h.y + (vy / mg) * spd));
        if (!hitsWall(nx, h.y, h.r, s.walls)) h.x = nx;
        if (!hitsWall(h.x, ny, h.r, s.walls)) h.y = ny;
      }

      // Storm tick & Loot pickup
      for (const h of s.heroes) {
        if (!h.alive) continue;
        if (Math.hypot(h.x - s.zone.cx, h.y - s.zone.cy) > s.zone.radius) {
          hitHero(s, h, (3.5 + diffScale * 5.5) * dt, 'storm', false);
        } else if (h.isPlayer && h.shield < h.maxShield && s.time > 2) {
          h.shield = Math.min(h.maxShield, h.shield + 2.2 * dt);
        }
        for (const lt of s.loot) {
          if (lt.taken) continue;
          if (Math.hypot(h.x - lt.x, h.y - lt.y) < h.r + 20) {
            lt.taken = true;
            if (lt.type === 'medkit') h.hp = Math.min(h.maxHp, h.hp + 50);
            else if (lt.type === 'shield') h.shield = Math.min(h.maxShield, h.shield + 50);
            else if (lt.type === 'speed') h.speedBoost = 8;
            else h.weapon = lt.type;
            addBurst(s, lt.x, lt.y, lt.isDrop ? '#FBBF24' : '#67E8F9', lt.isDrop ? 20 : 9, 170);
            if (h.isPlayer) playSfx('loot', soundRef.current);
          }
        }
      }

      // Bullets with tracers
      for (const b of s.bullets) {
        b.px = b.x; b.py = b.y;
        b.x += b.vx * dt; b.y += b.vy * dt;
        b.life -= dt;
        if (b.x < 0 || b.x > WORLD || b.y < 0 || b.y > WORLD || hitsWall(b.x, b.y, b.r, s.walls)) {
          addBurst(s, b.x, b.y, b.color, 5, 110);
          b.life = 0;
          continue;
        }
        for (const h of s.heroes) {
          if (!h.alive || h.id === b.ownerId) continue;
          if (Math.hypot(h.x - b.x, h.y - b.y) < h.r + b.r) {
            addBurst(s, b.x, b.y, b.color, 7, 130);
            hitHero(s, h, b.damage, b.ownerId, true);
            b.life = 0;
            break;
          }
        }
      }
      s.bullets = s.bullets.filter((b) => b.life > 0);

      for (const pt of s.particles) { pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.life -= dt; }
      s.particles = s.particles.filter((pt) => pt.life > 0);
      for (const f of s.floaters) { f.y += f.vy * dt; f.life -= dt; }
      s.floaters = s.floaters.filter((f) => f.life > 0);

      hudTick += dt;
      if (hudTick > 0.1) {
        hudTick = 0;
        setHud({
          hp: Math.ceil(player.hp),
          shield: Math.ceil(player.shield),
          alive: s.heroes.filter((h) => h.alive).length,
          kills: player.kills,
          weapon: WEAPONS[player.weapon] || WEAPONS.sidearm,
          zoneR: Math.round(s.zone.radius),
          feed: [...s.killFeed],
          ultCd: Math.ceil(player.ultCd || 0),
        });
      }
    };

    const draw = () => {
      const s = stateRef.current;
      const b = s.biome;
      const focus = s.heroes[0].alive ? s.heroes[0] : s.heroes.find((h) => h.alive) || s.heroes[0];
      const camX = Math.max(0, Math.min(WORLD - VIEW_W, focus.x - VIEW_W / 2));
      const camY = Math.max(0, Math.min(WORLD - VIEW_H, focus.y - VIEW_H / 2));

      ctx.save();
      if (s.shake > 0) {
        ctx.translate((Math.random() - 0.5) * s.shake, (Math.random() - 0.5) * s.shake);
      }

      // Rich radial biome terrain
      const g = ctx.createRadialGradient(VIEW_W / 2, VIEW_H / 2, 40, VIEW_W / 2, VIEW_H / 2, VIEW_W * 0.72);
      g.addColorStop(0, b.groundA);
      g.addColorStop(1, b.groundB);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);

      ctx.save();
      ctx.translate(-camX, -camY);

      // Flagstone tactical grid
      ctx.strokeStyle = b.gridLine;
      ctx.lineWidth = 1.5;
      const step = 80;
      for (let x = Math.floor(camX / step) * step; x < camX + VIEW_W + step; x += step) {
        ctx.beginPath(); ctx.moveTo(x, camY); ctx.lineTo(x, camY + VIEW_H); ctx.stroke();
      }
      for (let y = Math.floor(camY / step) * step; y < camY + VIEW_H + step; y += step) {
        ctx.beginPath(); ctx.moveTo(camX, y); ctx.lineTo(camX + VIEW_W, y); ctx.stroke();
      }

      // Biome terrain props (decorative pools / dunes / ice rings)
      for (const pr of s.props) {
        if (pr.x + pr.r < camX || pr.x - pr.r > camX + VIEW_W || pr.y + pr.r < camY || pr.y - pr.r > camY + VIEW_H) continue;
        ctx.fillStyle = b.propColor;
        ctx.globalAlpha = 0.28;
        ctx.beginPath();
        ctx.arc(pr.x, pr.y, pr.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 0.14;
        ctx.beginPath();
        ctx.arc(pr.x - 4, pr.y - 4, pr.r * 0.65, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      // Loot Crates & Golden Airdrop Beacons
      for (const lt of s.loot) {
        if (lt.taken) continue;
        const bob = Math.sin(s.time * 4.5 + lt.x * 0.03) * 2.5;
        const col = lt.type === 'medkit' ? '#F43F5E'
          : lt.type === 'shield' ? '#38BDF8'
            : lt.type === 'speed' ? '#FBBF24'
              : (WEAPONS[lt.type]?.color || '#22D3EE');

        ctx.save();
        ctx.translate(lt.x, lt.y + bob);
        // Drop shadow
        ctx.fillStyle = 'rgba(0,0,0,0.38)';
        ctx.beginPath(); ctx.ellipse(0, 14 - bob, 14, 6, 0, 0, Math.PI * 2); ctx.fill();

        if (lt.isDrop) {
          const pulse = 22 + Math.sin(s.time * 8) * 9;
          ctx.strokeStyle = 'rgba(251, 191, 36, 0.7)';
          ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(0, 0, pulse, 0, Math.PI * 2); ctx.stroke();
        }

        ctx.fillStyle = '#0F1724';
        ctx.strokeStyle = col;
        ctx.lineWidth = lt.isDrop ? 3.5 : 2.5;
        ctx.beginPath(); ctx.roundRect(-14, -14, 28, 28, 7); ctx.fill(); ctx.stroke();
        ctx.fillStyle = col;
        ctx.font = 'bold 13px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(lt.type === 'medkit' ? '+' : lt.type === 'shield' ? 'S' : lt.type === 'speed' ? '»' : '★', 0, 1);
        ctx.restore();
      }

      // 3D-Beveled Cover Walls with Drop Shadows
      for (const w of s.walls) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
        ctx.beginPath(); ctx.roundRect(w.x + 8, w.y + 10, w.w, w.h, 8); ctx.fill();
        ctx.fillStyle = b.wallFill;
        ctx.beginPath(); ctx.roundRect(w.x, w.y, w.w, w.h, 7); ctx.fill();
        ctx.fillStyle = b.wallTop;
        ctx.beginPath(); ctx.roundRect(w.x + 4, w.y + 4, w.w - 8, Math.max(8, w.h - 12), 5); ctx.fill();
        ctx.strokeStyle = b.wallBorder;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(w.x, w.y, w.w, w.h, 7); ctx.stroke();
      }

      // Translucent Plasma Storm Ring
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, WORLD, WORLD);
      ctx.arc(s.zone.cx, s.zone.cy, s.zone.radius, 0, Math.PI * 2, true);
      ctx.fillStyle = b.stormFill;
      ctx.fill();
      ctx.shadowColor = b.stormRim;
      ctx.shadowBlur = 18;
      ctx.strokeStyle = b.stormRim;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(s.zone.cx, s.zone.cy, s.zone.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Glowing Bullet Tracer Trails
      for (const bl of s.bullets) {
        ctx.save();
        ctx.strokeStyle = bl.color;
        ctx.shadowColor = bl.color;
        ctx.shadowBlur = 10;
        ctx.lineWidth = bl.r * 1.1;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(bl.px, bl.py);
        ctx.lineTo(bl.x, bl.y);
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.arc(bl.x, bl.y, bl.r * 0.65, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      // Heroes (armored top-down rigs with shadows & muzzle flash!)
      for (const h of s.heroes) {
        if (!h.alive) continue;
        ctx.save();
        ctx.translate(h.x, h.y);
        // Soft shadow
        ctx.fillStyle = 'rgba(0,0,0,0.42)';
        ctx.beginPath(); ctx.ellipse(4, 7, h.r + 1, h.r - 2, 0, 0, Math.PI * 2); ctx.fill();

        // Shield energy ring
        if (h.shield > 0) {
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.72)';
          ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.arc(0, 0, h.r + 6, 0, Math.PI * 2); ctx.stroke();
        }

        // Rotated operator body + gun
        ctx.save();
        ctx.rotate(h.angle);
        // Weapon barrel with recoil kickback
        const rx = 8 - h.recoil;
        ctx.fillStyle = '#1E293B';
        ctx.fillRect(rx, -4.5, 22, 9);
        ctx.fillStyle = WEAPONS[h.weapon]?.color || '#CBD5E1';
        ctx.fillRect(rx + 14, -3, 10, 6);
        if (h.muzzle > 0) {
          ctx.fillStyle = '#FEF08A';
          ctx.beginPath(); ctx.arc(rx + 28, 0, 8, 0, Math.PI * 2); ctx.fill();
        }
        // Shoulders
        ctx.fillStyle = h.color;
        ctx.strokeStyle = h.isPlayer ? '#F8FAFC' : '#0B1220';
        ctx.lineWidth = h.isPlayer ? 2.5 : 1.8;
        ctx.beginPath(); ctx.ellipse(0, 0, 14, 17, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Helmet & visor
        ctx.fillStyle = '#0F1724';
        ctx.beginPath(); ctx.arc(2, 0, 9.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = h.isPlayer ? '#67E8F9' : '#FDA4AF';
        ctx.beginPath(); ctx.arc(7, 0, 4, -Math.PI / 2, Math.PI / 2); ctx.fill();
        ctx.restore();

        // HP bar & tag
        ctx.fillStyle = 'rgba(7, 11, 18, 0.85)';
        ctx.fillRect(-19, -h.r - 13, 38, 5);
        ctx.fillStyle = h.isPlayer ? '#34D399' : '#F43F5E';
        ctx.fillRect(-19, -h.r - 13, 38 * (h.hp / h.maxHp), 5);
        ctx.fillStyle = h.isPlayer ? '#67E8F9' : '#E2E8F0';
        ctx.font = 'bold 10px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(h.name, 0, -h.r - 17);
        ctx.restore();
      }

      // Sparks & bursts
      for (const pt of s.particles) {
        ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
        ctx.fillStyle = pt.color;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Floating damage numbers
      for (const f of s.floaters) {
        ctx.globalAlpha = Math.max(0, f.life / 0.65);
        ctx.font = 'bold 13px Space Grotesk, sans-serif';
        ctx.fillStyle = f.color;
        ctx.textAlign = 'center';
        ctx.fillText(f.text, f.x, f.y);
      }
      ctx.globalAlpha = 1;
      ctx.restore();

      // Atmospheric biome weather particles (screen space)
      ctx.fillStyle = b.ambientColor;
      for (const a of s.ambient) {
        ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2); ctx.fill();
      }

      // Crisp Tactical Radar Minimap
      const mm = 118;
      const mx = VIEW_W - mm - 14;
      const my = 14;
      ctx.save();
      ctx.fillStyle = 'rgba(7, 11, 18, 0.8)';
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(mx, my, mm, mm, 10); ctx.fill(); ctx.stroke();
      const sc = mm / WORLD;
      ctx.strokeStyle = b.stormRim;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(mx + s.zone.cx * sc, my + s.zone.cy * sc, s.zone.radius * sc, 0, Math.PI * 2);
      ctx.stroke();
      // Airdrop pings
      for (const lt of s.loot) {
        if (lt.isDrop && !lt.taken) {
          ctx.fillStyle = '#FBBF24';
          ctx.beginPath(); ctx.arc(mx + lt.x * sc, my + lt.y * sc, 4, 0, Math.PI * 2); ctx.fill();
        }
      }
      for (const h of s.heroes) {
        if (!h.alive) continue;
        ctx.fillStyle = h.isPlayer ? '#67E8F9' : '#F43F5E';
        ctx.beginPath(); ctx.arc(mx + h.x * sc, my + h.y * sc, h.isPlayer ? 3.5 : 2, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      ctx.restore();
    };

    const tick = (now) => {
      if (!lastRef.current) lastRef.current = now;
      const dt = Math.min(0.035, (now - lastRef.current) / 1000);
      lastRef.current = now;
      update(dt);
      draw();
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [endGame]);

  const onMove = (e) => {
    const r = canvasRef.current?.getBoundingClientRect();
    if (!r) return;
    stateRef.current.pointer.x = ((e.clientX - r.left) / r.width) * VIEW_W;
    stateRef.current.pointer.y = ((e.clientY - r.top) / r.height) * VIEW_H;
  };

  return (
    <div
      ref={shellRef}
      className={
        isFs
          ? 'fixed inset-0 z-50 bg-void flex flex-col p-2 sm:p-3 gap-2 overflow-hidden'
          : 'mx-auto max-w-[1360px] px-3 sm:px-4 py-3 space-y-3'
      }
    >
      {/* HUD Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-edge bg-slatecard/90 px-4 py-2 shrink-0">
        <div className="flex items-center gap-3">
          <Link to="/" className="rounded-lg border border-edge bg-void p-1.5 text-cyan-300 hover:border-cyanfx">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="az-title text-sm font-bold az-gradient-text">{activeBiome.name}</div>
            <div className="text-[10px] text-slate-400">Arrows Move • Mouse Aim • WASD/Click Fire • F Fullscreen</div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
          <span className="inline-flex items-center gap-1 rounded-lg border border-rose-400/35 bg-rose-950/60 px-2.5 py-1 text-rose-200">
            <Users className="w-3.5 h-3.5" /> {hud.alive}
          </span>
          <span className="inline-flex items-center gap-1 rounded-lg border border-emerald-400/35 bg-emerald-950/60 px-2.5 py-1 text-emerald-200">
            <Heart className="w-3.5 h-3.5" /> {hud.hp}
          </span>
          <span className="inline-flex items-center gap-1 rounded-lg border border-sky-400/35 bg-sky-950/60 px-2.5 py-1 text-sky-200">
            <Shield className="w-3.5 h-3.5" /> {hud.shield}
          </span>
          <span className="inline-flex items-center gap-1 rounded-lg border border-amber-400/35 bg-amber-950/50 px-2.5 py-1 text-amber-200">
            <Crosshair className="w-3.5 h-3.5" /> {hud.kills} KO
          </span>
          <button type="button" onClick={toggleFs} className="rounded-lg border border-edge bg-void p-1.5 text-cyan-200" aria-label="Fullscreen">
            {isFs ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
          <button type="button" onClick={() => setSoundOn((v) => !v)} className="rounded-lg border border-edge bg-void p-1.5 text-cyan-200">
            {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
          </button>
        </div>
      </div>

      {/* Arena + Side Tactical Panel */}
      <div className={isFs ? 'flex-1 min-h-0 flex flex-col lg:flex-row gap-2' : 'flex flex-col lg:flex-row gap-3 items-stretch'}>
        {/* Arena Canvas */}
        <div className={`relative rounded-2xl border-2 border-cyanfx/45 overflow-hidden shadow-cyan bg-void select-none flex-1 min-w-0 flex items-center justify-center ${isFs ? 'min-h-0' : ''}`}>
          <canvas
            ref={canvasRef}
            width={VIEW_W}
            height={VIEW_H}
            onMouseMove={onMove}
            onMouseDown={() => (stateRef.current.pointer.down = true)}
            onMouseUp={() => (stateRef.current.pointer.down = false)}
            onMouseLeave={() => (stateRef.current.pointer.down = false)}
            className={isFs ? 'max-w-full max-h-full w-auto h-auto object-contain block cursor-crosshair' : 'w-full h-auto block cursor-crosshair'}
          />

          {/* PRE-DROP SETUP OVERLAY */}
          {phase === 'setup' && (
            <div className="absolute inset-0 bg-void/75 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="az-card max-w-2xl w-full p-6 space-y-5 border-cyanfx/45 text-center">
                <div className="space-y-1">
                  <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-cyan-300">Fullscreen 20-Hero Tactical Arena</span>
                  <h1 className="az-title text-2xl sm:text-4xl font-extrabold az-gradient-text">Prepare to Drop</h1>
                </div>

                <div className="space-y-2 text-left">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Select Biome</div>
                  <div className="grid grid-cols-3 gap-2">
                    {BIOMES.map((b) => (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => setBiomeId(b.id)}
                        className={`rounded-xl border p-2.5 text-xs font-bold transition ${
                          biomeId === b.id ? 'border-cyanfx bg-cyanfx/15 text-white' : 'border-edge bg-void/80 text-slate-400'
                        }`}
                      >
                        {b.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2 text-left">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Select Class</div>
                  <div className="grid sm:grid-cols-3 gap-2">
                    {HERO_CLASSES.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setClassId(c.id)}
                        className={`rounded-xl border p-2.5 text-left transition ${
                          classId === c.id ? 'border-amber-400 bg-amber-500/15' : 'border-edge bg-void/80'
                        }`}
                      >
                        <div className="text-xs font-bold text-white">{c.name}</div>
                        <div className="text-[10px]" style={{ color: c.color }}>{c.perk}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <button type="button" onClick={startGame} className="az-btn-primary px-10 py-3.5 text-base">
                  <Play className="w-5 h-5 fill-current" /> Play Fullscreen ({activeBiome.name})
                </button>
              </div>
            </div>
          )}

          {/* RESULT OVERLAY */}
          {phase === 'over' && summary && (
            <div className="absolute inset-0 bg-void/80 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="az-card max-w-md w-full p-6 text-center space-y-4 border-cyanfx/45">
                <Trophy className={`w-12 h-12 mx-auto ${summary.won ? 'text-amber-400' : 'text-slate-400'}`} />
                <div>
                  <h2 className="az-title text-2xl font-extrabold az-gradient-text">
                    {summary.won ? 'APEX VICTORY #1' : `Finished #${summary.rank} / 20`}
                  </h2>
                  <p className="text-xs text-slate-300 mt-1">{summary.kills} Eliminations • Rank: <strong style={{ color: summary.rankInfo.current.color }}>{summary.rankInfo.current.name}</strong></p>
                </div>
                <div className="inline-flex items-center gap-2 rounded-full border border-cyanfx/40 bg-cyanfx/10 px-4 py-1 text-xs font-bold text-cyan-200">
                  <Sparkles className="w-3.5 h-3.5" /> +{summary.xpGain} Career XP
                </div>
                <div className="flex justify-center gap-3 pt-1">
                  <button type="button" onClick={startGame} className="az-btn-primary px-7 py-2.5 text-sm">
                    <RotateCcw className="w-4 h-4" /> Drop Again
                  </button>
                  <button type="button" onClick={() => setPhase('setup')} className="az-btn-ghost px-4 py-2.5 text-sm">
                    Loadout
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

          {/* Side Tactical Info Rail (outside canvas!) */}
        <aside className="rounded-2xl border border-edge bg-slatecard/90 p-3 lg:w-52 shrink-0 flex flex-col justify-between gap-3">
          <div className="space-y-3">
            <button
              type="button"
              onClick={triggerUlt}
              disabled={phase !== 'playing' || (hud.ultCd || 0) > 0}
              className={`w-full rounded-xl border px-3 py-2.5 text-left transition ${
                phase === 'playing' && (hud.ultCd || 0) <= 0
                  ? 'border-amber-400 bg-amber-500/20 text-white shadow-lg animate-pulse'
                  : 'border-edge bg-void text-slate-400'
              }`}
            >
              <div className="flex items-center justify-between text-[10px] font-bold">
                <span className="font-mono text-amber-300">[E / H]</span>
                <Zap className="w-3.5 h-3.5 text-amber-300" />
              </div>
              <div className="text-xs font-bold mt-0.5">
                {(hud.ultCd || 0) <= 0 ? 'APEX SURGE' : `CD ${hud.ultCd}s`}
              </div>
              <div className="text-[9px] text-slate-300">+HP • +Shield • +Speed</div>
            </button>

            <div className="rounded-xl bg-void border border-edge p-3 space-y-1">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Weapon &amp; Storm</div>
              <div className="flex items-center gap-2 text-xs font-bold text-white">
                <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ background: hud.weapon.color }} />
                <span>{hud.weapon.name}</span>
              </div>
              <div className="text-[11px] text-cyan-300">Safe Zone: {hud.zoneR}m</div>
            </div>

            {phase === 'playing' && hud.feed.length > 0 && (
              <div className="space-y-1">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-1">Battle Feed</div>
                {hud.feed.map((msg, i) => (
                  <div key={i} className="rounded-lg bg-void/90 border border-cyanfx/25 px-2.5 py-1 text-[10px] font-semibold text-cyan-100">
                    {msg}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="hidden lg:block border-t border-edge/70 pt-2.5 space-y-1 text-[10px] text-slate-400">
            <div className="font-bold uppercase tracking-widest text-slate-300">Controls</div>
            <div><strong className="text-white">← ↑ → ↓</strong> Move</div>
            <div><strong className="text-white">WASD / Click</strong> Fire</div>
            <div><strong className="text-white">E / H</strong> Apex Surge</div>
            <div><strong className="text-white">F</strong> Fullscreen</div>
          </div>
        </aside>
      </div>

      {/* Mobile Touch Controls */}
      {phase === 'playing' && (
        <div className="flex sm:hidden items-center justify-between px-4 py-2 shrink-0">
          <div className="grid grid-cols-3 gap-1.5 w-32">
            <div />
            <button type="button" onTouchStart={() => (stateRef.current.touchMove.dy = -1)} onTouchEnd={() => (stateRef.current.touchMove.dy = 0)} className="h-10 rounded-lg bg-slatecard border border-edge text-cyan-300">▲</button>
            <div />
            <button type="button" onTouchStart={() => (stateRef.current.touchMove.dx = -1)} onTouchEnd={() => (stateRef.current.touchMove.dx = 0)} className="h-10 rounded-lg bg-slatecard border border-edge text-cyan-300">◀</button>
            <div />
            <button type="button" onTouchStart={() => (stateRef.current.touchMove.dx = 1)} onTouchEnd={() => (stateRef.current.touchMove.dx = 0)} className="h-10 rounded-lg bg-slatecard border border-edge text-cyan-300">▶</button>
            <div />
            <button type="button" onTouchStart={() => (stateRef.current.touchMove.dy = 1)} onTouchEnd={() => (stateRef.current.touchMove.dy = 0)} className="h-10 rounded-lg bg-slatecard border border-edge text-cyan-300">▼</button>
            <div />
          </div>
          <button
            type="button"
            onTouchStart={() => (stateRef.current.touchFire = true)}
            onTouchEnd={() => (stateRef.current.touchFire = false)}
            className="h-20 w-20 rounded-full border-2 border-amber-400 bg-amber-500/25 text-amber-200 font-bold text-xs flex flex-col items-center justify-center active:scale-95"
          >
            <Zap className="w-6 h-6" /> FIRE
          </button>
        </div>
      )}

      {!isFs && <AdSlot label="Post-Match Sponsor Banner" />}
    </div>
  );
}
