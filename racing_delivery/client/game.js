// ========================================
// 🏎️ TURBO PODIUM — CODE PRINCIPAL
// ========================================

const LANES = 4;
const TRACK_LENGTH = 3000;
const NUM_RACERS = 10;

// ===== TRADUCTION FR / EN =====
let currentLang = 'fr';
const translations = {
  fr: {
    title: '🏎️ TURBO PODIUM 🏆',
    subtitle: "10 voitures s'élancent. Seules 3 monteront sur le podium.",
    rule_goal: '🏁 <b>But :</b> termine dans le top 3 sur 10 voitures.',
    rule_obstacle: '🚧 <b>Obstacles :</b> un choc te coûte un ❤️ et te renvoie en dernière position.',
    rule_potion: '🧪 <b>Potions :</b> boost de vitesse temporaire.',
    rule_key: '🔑 <b>Clés :</b> à collecter pour les missions journalières.',
    rule_energy: '⚡ <b>Énergie :</b> chaque course coûte de l\'énergie.',
    play: 'COURSE',
    shop: '🛒 Garage', missions: '📋 Missions', spin: '🎡 Roue', leaderboard: '🏆 Classement',
    no_energy: 'Plus assez d\'énergie !',
    next_energy: (s) => `Prochaine énergie dans ${s}`,
    pos_suffix: ['er','e','e','e','e','e','e','e','e','e'],
    race_result_title: (won) => won ? '🏆 PODIUM !' : '🏁 COURSE TERMINÉE',
    race_dnf_title: '💥 ABANDON',
    finish_pos: 'Position finale :',
    rewards_earned: 'Récompenses :',
    retry: '🔄 REJOUER',
    menu: '🏠 Menu',
    locked: 'Verrouillé',
    equip: 'Équiper', equipped: '✔️ Équipé', buy: 'Débloquer',
    close: 'Fermer',
    shop_title: '🛒 GARAGE',
    missions_title: '📋 MISSIONS DU JOUR',
    claim: 'Réclamer', claimed: '✅ Fait',
    spin_title: '🎡 ROUE QUOTIDIENNE',
    spin_btn: '🎰 LANCER',
    spin_already: 'Reviens demain pour un nouveau tour !',
    daily_title: '🎁 RÉCOMPENSE DU JOUR',
    daily_claim: 'RÉCLAMER',
    daily_already: 'Déjà réclamée aujourd\'hui !',
    lb_title: '🏆 CLASSEMENT',
    level_label: 'Niveau',
    universe_locked: (n) => `🌌 Univers Nocturne — ${n} 🎫 pour débloquer`,
    universe_unlocked: '🌌 Univers Nocturne débloqué !',
    universe_toggle: 'Activer/Désactiver'
  },
  en: {
    title: '🏎️ TURBO PODIUM 🏆',
    subtitle: '10 cars race. Only 3 make the podium.',
    rule_goal: '🏁 <b>Goal:</b> finish top 3 out of 10 cars.',
    rule_obstacle: '🚧 <b>Obstacles:</b> a crash costs a ❤️ and sends you to last place.',
    rule_potion: '🧪 <b>Potions:</b> temporary speed boost.',
    rule_key: '🔑 <b>Keys:</b> collect them for daily missions.',
    rule_energy: '⚡ <b>Energy:</b> each race costs energy.',
    play: 'RACE',
    shop: '🛒 Garage', missions: '📋 Missions', spin: '🎡 Spin', leaderboard: '🏆 Leaderboard',
    no_energy: 'Not enough energy!',
    next_energy: (s) => `Next energy in ${s}`,
    pos_suffix: ['st','nd','rd','th','th','th','th','th','th','th'],
    race_result_title: (won) => won ? '🏆 PODIUM!' : '🏁 RACE FINISHED',
    race_dnf_title: '💥 DNF',
    finish_pos: 'Final position:',
    rewards_earned: 'Rewards:',
    retry: '🔄 RETRY',
    menu: '🏠 Menu',
    locked: 'Locked',
    equip: 'Equip', equipped: '✔️ Equipped', buy: 'Unlock',
    close: 'Close',
    shop_title: '🛒 GARAGE',
    missions_title: '📋 DAILY MISSIONS',
    claim: 'Claim', claimed: '✅ Done',
    spin_title: '🎡 DAILY WHEEL',
    spin_btn: '🎰 SPIN',
    spin_already: 'Come back tomorrow for another spin!',
    daily_title: '🎁 DAILY REWARD',
    daily_claim: 'CLAIM',
    daily_already: 'Already claimed today!',
    lb_title: '🏆 LEADERBOARD',
    level_label: 'Level',
    universe_locked: (n) => `🌌 Night Universe — ${n} 🎫 to unlock`,
    universe_unlocked: '🌌 Night Universe unlocked!',
    universe_toggle: 'Toggle on/off'
  }
};
function t(key) { return translations[currentLang][key]; }

// ===== SAUVEGARDE LOCALE =====
const SaveSystem = {
  key: 'turbo_podium_save_v1',
  load() {
    try { const raw = localStorage.getItem(this.key); if (raw) return JSON.parse(raw); } catch(e) {}
    return null;
  },
  save() {
    try {
      localStorage.setItem(this.key, JSON.stringify({
        energy: S.energy, maxEnergy: S.maxEnergy, lastEnergyTs: S.lastEnergyTs,
        coins: S.coins, gems: S.gems, keys: S.keys, tickets: S.tickets,
        xp: S.xp, level: S.level,
        ownedCars: S.ownedCars, selectedCar: S.selectedCar,
        dailyRewardDate: S.dailyRewardDate, spinDate: S.spinDate,
        missionsDate: S.missionsDate, missions: S.missions,
        nightUniverseOwned: S.nightUniverseOwned, nightUniverseActive: S.nightUniverseActive,
        bestPosition: S.bestPosition, racesRun: S.racesRun, podiums: S.podiums
      }));
    } catch(e) {}
  }
};

const LEVEL_XP_STEP = 100; // XP requis par niveau (simple, linéaire)
function xpForLevel(lvl) { return lvl * LEVEL_XP_STEP; }
function maxEnergyForLevel(lvl) {
  // L'énergie maximale augmente à certains paliers de niveau (5, 10, 25, 50...)
  let cap = 10;
  if (lvl >= 5) cap = 15;
  if (lvl >= 10) cap = 20;
  if (lvl >= 25) cap = 30;
  if (lvl >= 50) cap = 45;
  return cap;
}
const RACE_ENERGY_COST = 2;
const ENERGY_REGEN_MS = 3 * 60 * 1000; // +1 énergie toutes les 3 minutes

function defaultMissions(dateStr) {
  return {
    date: dateStr,
    list: [
      { id: 'races', label: currentLang==='fr'?'Termine 3 courses':'Finish 3 races', target: 3, progress: 0, reward: {coins:50}, claimed: false },
      { id: 'keys', label: currentLang==='fr'?'Collecte 5 clés':'Collect 5 keys', target: 5, progress: 0, reward: {gems:3}, claimed: false },
      { id: 'potions', label: currentLang==='fr'?'Utilise 2 potions':'Use 2 potions', target: 2, progress: 0, reward: {coins:30}, claimed: false },
      { id: 'podium', label: currentLang==='fr'?'Termine dans le top 3':'Finish in the top 3', target: 1, progress: 0, reward: {gems:5,tickets:1}, claimed: false }
    ]
  };
}

const __saved = SaveSystem.load() || {};
const todayStr = new Date().toDateString();
const S = {
  level: __saved.level || 1,
  xp: __saved.xp || 0,
  coins: __saved.coins || 0,
  gems: __saved.gems !== undefined ? __saved.gems : 20,
  keys: __saved.keys || 0,
  tickets: __saved.tickets || 0,
  maxEnergy: 10,
  energy: __saved.energy !== undefined ? __saved.energy : 10,
  lastEnergyTs: __saved.lastEnergyTs || Date.now(),
  ownedCars: __saved.ownedCars || [0,1,2],
  selectedCar: __saved.selectedCar || 0,
  dailyRewardDate: __saved.dailyRewardDate || null,
  spinDate: __saved.spinDate || null,
  missionsDate: __saved.missionsDate || null,
  missions: __saved.missions || null,
  nightUniverseOwned: __saved.nightUniverseOwned || false,
  nightUniverseActive: __saved.nightUniverseActive || false,
  bestPosition: __saved.bestPosition || null,
  racesRun: __saved.racesRun || 0,
  podiums: __saved.podiums || 0
};
S.maxEnergy = maxEnergyForLevel(S.level);
if (!S.missions || S.missionsDate !== todayStr) { S.missions = defaultMissions(todayStr); S.missionsDate = todayStr; }

// Régénère l'énergie hors-ligne aussi (calcule le temps écoulé depuis la dernière visite)
(function regenEnergyOffline(){
  const elapsed = Date.now() - S.lastEnergyTs;
  const gained = Math.floor(elapsed / ENERGY_REGEN_MS);
  if (gained > 0 && S.energy < S.maxEnergy) {
    S.energy = Math.min(S.maxEnergy, S.energy + gained);
    S.lastEnergyTs = Date.now() - (elapsed % ENERGY_REGEN_MS);
  } else if (S.energy >= S.maxEnergy) {
    S.lastEnergyTs = Date.now();
  }
})();

function addXP(amount) {
  S.xp += amount;
  while (S.xp >= xpForLevel(S.level)) {
    S.xp -= xpForLevel(S.level);
    S.level++;
    S.maxEnergy = maxEnergyForLevel(S.level);
  }
}

function progressMission(id, amount) {
  const m = S.missions.list.find(x => x.id === id);
  if (m && !m.claimed) m.progress = Math.min(m.target, m.progress + amount);
}

// ===== ROSTER DE VOITURES =====
const CAR_COUNT = Object.keys(carImages).length;
const CAR_NAMES = ['Éclair','Comète','Furie','Tornade','Vipère','Bolide','Fantôme','Titan','Rafale','Foudre','Cyclone','Sabre'];
const CAR_PRICE = (i) => i < 3 ? 0 : (200 + i * 250); // coins

// ===== SON (Web Audio API synthétisé) =====
const SoundManager = {
  ctx: null, muted: false,
  init() { if (!this.ctx) { const A = window.AudioContext || window.webkitAudioContext; this.ctx = new A(); } if (this.ctx.state==='suspended') this.ctx.resume(); },
  tone(freq, dur, type, vol, glide) {
    if (this.muted || !this.ctx) return;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, this.ctx.currentTime);
    if (glide) o.frequency.exponentialRampToValueAtTime(glide, this.ctx.currentTime + dur);
    g.gain.setValueAtTime(vol, this.ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + dur);
    o.connect(g); g.connect(this.ctx.destination);
    o.start(); o.stop(this.ctx.currentTime + dur);
  },
  pickup() { this.tone(700, 0.08, 'square', 0.1, 1100); },
  crash() { this.tone(140, 0.25, 'sawtooth', 0.18, 60); },
  boost() { this.tone(300, 0.15, 'sawtooth', 0.1, 800); },
  finish() { this.tone(523,0.15,'square',0.15); setTimeout(()=>this.tone(659,0.15,'square',0.15),120); setTimeout(()=>this.tone(784,0.25,'square',0.15),240); },
  fail() { this.tone(300,0.2,'sawtooth',0.15,100); setTimeout(()=>this.tone(150,0.4,'sawtooth',0.15,60),180); },
  spin() { this.tone(400, 0.08, 'square', 0.08, 600); },
  levelup() { this.tone(600,0.1,'sine',0.12,1200); setTimeout(()=>this.tone(900,0.2,'sine',0.12,1500),100); }
};

// ===== ÉTAT DE COURSE =====
const RACE = {
  active: false,
  finished: false,
  cars: [],       // {idx, isPlayer, lane, progress, speed, name, carImg, hearts, boostT, finishedAt}
  obstacles: [],
  pickups: [],
  finishOrder: [],
  keysCollected: 0,
  potionsUsed: 0,
  camProgress: 0
};

function laneX(lane, roadLeft, roadWidth) {
  const laneW = roadWidth / LANES;
  return roadLeft + laneW * (lane + 0.5);
}

// ===== SCÈNE PHASER : LA COURSE =====
let raceScene = null;
let phaserGame = null;

const TurboScene = {
  preload: function() {
    for (let i = 0; i < CAR_COUNT; i++) this.load.image('car'+i, carImages[i]);
    this.load.image('iconPotion', iconPotion);
    this.load.image('iconKey', iconKey);
  },
  create: function() {
    raceScene = this;
    this.roadLeft = this.game.config.width * 0.12;
    this.roadWidth = this.game.config.width * 0.76;
    this.laneW = this.roadWidth / LANES;

    this.bg = this.add.rectangle(0,0,this.game.config.width,this.game.config.height, 0x1a2340).setOrigin(0,0);
    this.roadGfx = this.add.graphics();
    this.stripesGfx = this.add.graphics();
    this.stripeOffset = 0;

    this.carSprites = {};
    this.obstacleSprites = {};
    this.pickupSprites = {};
  },
  update: function(time, delta) {
    if (!RACE.active) return;
    raceTick(delta / 1000);
  }
};

function initPhaser() {
  const container = document.getElementById('game-container');
  const w = Math.min(container.clientWidth, 480);
  const h = container.clientHeight;
  phaserGame = new Phaser.Game({
    type: Phaser.CANVAS,
    width: w,
    height: h,
    parent: 'game-container',
    backgroundColor: '#1a2340',
    scene: TurboScene
  });
}

function laneChange(dir) {
  if (!RACE.active) return;
  const player = RACE.cars.find(c => c.isPlayer);
  if (!player || player.finishedAt) return;
  player.lane = Math.max(0, Math.min(LANES - 1, player.lane + dir));
}

// ===== GÉNÉRATION DE LA PISTE =====
function generateTrack() {
  RACE.obstacles = [];
  RACE.pickups = [];
  let p = 250;
  while (p < TRACK_LENGTH - 150) {
    const lane = Math.floor(Math.random() * LANES);
    RACE.obstacles.push({ lane, progress: p, hit: false });
    // Laisse toujours au moins une voie libre à cette distance
    if (Math.random() < 0.5) {
      let lane2 = Math.floor(Math.random() * LANES);
      if (lane2 !== lane) RACE.obstacles.push({ lane: lane2, progress: p + 20, hit: false });
    }
    p += 140 + Math.random() * 120;
  }
  p = 180;
  while (p < TRACK_LENGTH - 100) {
    const lane = Math.floor(Math.random() * LANES);
    const type = Math.random() < 0.35 ? 'potion' : 'key';
    RACE.pickups.push({ lane, progress: p, type, collected: false });
    p += 160 + Math.random() * 180;
  }
}

// ===== DÉMARRAGE D'UNE COURSE =====
function startRace() {
  if (S.energy < RACE_ENERGY_COST) { showToast(t('no_energy')); return; }
  S.energy -= RACE_ENERGY_COST;
  if (S.energy === S.maxEnergy - RACE_ENERGY_COST) S.lastEnergyTs = Date.now();
  SaveSystem.save();

  document.getElementById('start-screen').style.display = 'none';
  document.getElementById('hud').style.display = 'flex';
  document.getElementById('lane-controls').style.display = 'flex';

  RACE.active = true;
  RACE.nightMode = S.nightUniverseOwned && S.nightUniverseActive;
  RACE.finished = false;
  RACE.finishOrder = [];
  RACE.keysCollected = 0;
  RACE.potionsUsed = 0;
  generateTrack();

  RACE.cars = [];
  const usedSkins = new Set([S.selectedCar]);
  RACE.cars.push({
    isPlayer: true, carIdx: S.selectedCar, lane: 1, progress: 0,
    speed: 1.0, boostT: 0, hearts: 3, finishedAt: null, name: 'TOI',
    laneChangeCooldown: 0
  });
  for (let i = 0; i < NUM_RACERS - 1; i++) {
    let skin;
    do { skin = Math.floor(Math.random() * CAR_COUNT); } while (usedSkins.has(skin) && usedSkins.size < CAR_COUNT);
    usedSkins.add(skin);
    RACE.cars.push({
      isPlayer: false, carIdx: skin, lane: Math.floor(Math.random()*LANES), progress: Math.random()*40,
      speed: 0.82 + Math.random() * 0.32, boostT: 0, hearts: 99, finishedAt: null,
      name: CAR_NAMES[i % CAR_NAMES.length], laneChangeCooldown: Math.random()*2
    });
  }

  if (!phaserGame) initPhaser();
  updateRaceHUD();
}

// ===== IA DES BOTS =====
function updateBotAI(car, dt) {
  car.laneChangeCooldown -= dt;
  if (car.laneChangeCooldown <= 0) {
    const obstacleAhead = RACE.obstacles.find(o => o.lane === car.lane && o.progress > car.progress && o.progress - car.progress < 90 && !o.hit);
    if (obstacleAhead) {
      const options = [car.lane - 1, car.lane + 1].filter(l => l >= 0 && l < LANES);
      if (options.length) car.lane = options[Math.floor(Math.random() * options.length)];
    } else if (Math.random() < 0.25) {
      car.lane = Math.max(0, Math.min(LANES - 1, car.lane + (Math.random() < 0.5 ? -1 : 1)));
    }
    car.laneChangeCooldown = 1.2 + Math.random() * 1.8;
  }
}

// ===== COLLISIONS DU JOUEUR =====
function checkPlayerCollisions() {
  const player = RACE.cars.find(c => c.isPlayer);
  if (player.finishedAt) return;
  RACE.obstacles.forEach(o => {
    if (o.hit) return;
    if (o.lane === player.lane && Math.abs(o.progress - player.progress) < 15) {
      o.hit = true;
      player.hearts--;
      SoundManager.crash();
      if (navigator.vibrate) navigator.vibrate(120);
      if (player.hearts <= 0) {
        player.crashedOut = true;
      } else {
        const active = RACE.cars.filter(c => !c.finishedAt);
        const minProgress = Math.min.apply(null, active.map(c => c.progress));
        player.progress = Math.max(0, minProgress - 60);
        showBoostToast('💥 -1 ❤️');
      }
    }
  });
  RACE.pickups.forEach(p => {
    if (p.collected) return;
    if (p.lane === player.lane && Math.abs(p.progress - player.progress) < 15) {
      p.collected = true;
      if (p.type === 'key') {
        RACE.keysCollected++; S.keys++; progressMission('keys', 1); SoundManager.pickup();
        showBoostToast('🔑 +1');
      } else {
        RACE.potionsUsed++; player.boostT = 2.5; progressMission('potions', 1); SoundManager.boost();
        showBoostToast('🧪 BOOST !');
        document.getElementById('boost-indicator').style.display = 'block';
      }
    }
  });
}

function showBoostToast(msg) {
  const el = document.getElementById('boost-indicator');
  el.textContent = msg;
  el.style.display = 'block';
  clearTimeout(el._to);
  el._to = setTimeout(() => { el.style.display = 'none'; }, 1200);
}

// ===== BOUCLE DE COURSE =====
function raceTick(dt) {
  RACE.cars.forEach(car => {
    if (car.finishedAt) return;
    if (!car.isPlayer) updateBotAI(car, dt);
    const spd = car.speed * (car.boostT > 0 ? 1.8 : 1);
    car.progress += spd * dt * 60;
    if (car.boostT > 0) { car.boostT -= dt; if (car.boostT <= 0) document.getElementById('boost-indicator').style.display='none'; }
  });

  checkPlayerCollisions();

  const player = RACE.cars.find(c => c.isPlayer);
  if (player.crashedOut) { failRace(); return; }

  const newlyFinished = RACE.cars.filter(c => !c.finishedAt && c.progress >= TRACK_LENGTH);
  newlyFinished.sort((a, b) => b.progress - a.progress);
  newlyFinished.forEach(c => { c.finishedAt = Date.now(); RACE.finishOrder.push(c); });

  if (player.finishedAt) { finishRace(); return; }

  renderRace();
  updateRaceHUD();
}

// ===== RENDU (Phaser) =====
function renderRace() {
  const scene = raceScene;
  if (!scene) return;
  const player = RACE.cars.find(c => c.isPlayer);
  const H = scene.game.config.height;
  const W = scene.game.config.width;
  const baseY = H * 0.72;
  const scale = 0.42;

  // Route + bandes de voie (défilement simulé)
  scene.roadGfx.clear();
  const musicBoost = Math.floor((scene._musicLevel || 0) * 40);
  const baseColor = RACE.nightMode ? [0x0a,0x0e,0x2a] : [0x33,0x3c,0x55];
  const roadColor = ((Math.min(255,baseColor[0]+musicBoost))<<16) | ((Math.min(255,baseColor[1]+musicBoost))<<8) | Math.min(255,baseColor[2]+musicBoost);
  scene.roadGfx.fillStyle(roadColor, 1);
  scene.roadGfx.fillRect(scene.roadLeft, 0, scene.roadWidth, H);
  scene.roadGfx.lineStyle(2, 0xffffff, 0.25);
  for (let i = 1; i < LANES; i++) {
    const x = scene.roadLeft + scene.laneW * i;
    scene.roadGfx.lineBetween(x, 0, x, H);
  }

  function screenY(progress) { return baseY - (progress - player.progress) * scale; }

  // Voitures
  const seen = new Set();
  RACE.cars.forEach((car, idx) => {
    const sy = screenY(car.progress);
    seen.add('car'+idx);
    if (sy < -60 || sy > H + 60) { if (scene.carSprites['car'+idx]) scene.carSprites['car'+idx].setVisible(false); return; }
    const sx = laneX(car.lane, scene.roadLeft, scene.roadWidth);
    let spr = scene.carSprites['car'+idx];
    if (!spr) { spr = scene.add.image(sx, sy, 'car'+car.carIdx).setDisplaySize(40, 40); scene.carSprites['car'+idx] = spr; }
    spr.setVisible(true);
    spr.setPosition(sx, sy);
    spr.setTexture('car'+car.carIdx);
    spr.setTint(car.isPlayer ? 0xffffff : 0xffffff);
    spr.setDepth(car.isPlayer ? 50 : 20);
    if (car.isPlayer) spr.setDisplaySize(44,44); else spr.setDisplaySize(36,36);
  });
  Object.keys(scene.carSprites).forEach(k => { if (!seen.has(k)) scene.carSprites[k].setVisible(false); });

  // Obstacles
  const seenO = new Set();
  RACE.obstacles.forEach((o, i) => {
    const key = 'obs'+i;
    if (o.hit) { if (scene.obstacleSprites[key]) scene.obstacleSprites[key].setVisible(false); return; }
    const sy = screenY(o.progress);
    seenO.add(key);
    if (sy < -60 || sy > H + 60) { if (scene.obstacleSprites[key]) scene.obstacleSprites[key].setVisible(false); return; }
    const sx = laneX(o.lane, scene.roadLeft, scene.roadWidth);
    let spr = scene.obstacleSprites[key];
    if (!spr) {
      spr = scene.add.rectangle(sx, sy, 30, 20, 0xff3333).setStrokeStyle(2, 0xffffff);
      scene.obstacleSprites[key] = spr;
    }
    spr.setVisible(true);
    spr.setPosition(sx, sy);
  });
  Object.keys(scene.obstacleSprites).forEach(k => { if (!seenO.has(k)) scene.obstacleSprites[k].setVisible(false); });

  // Pickups
  const seenP = new Set();
  RACE.pickups.forEach((p, i) => {
    const key = 'pk'+i;
    if (p.collected) { if (scene.pickupSprites[key]) scene.pickupSprites[key].setVisible(false); return; }
    const sy = screenY(p.progress);
    seenP.add(key);
    if (sy < -60 || sy > H + 60) { if (scene.pickupSprites[key]) scene.pickupSprites[key].setVisible(false); return; }
    const sx = laneX(p.lane, scene.roadLeft, scene.roadWidth);
    let spr = scene.pickupSprites[key];
    if (!spr) {
      spr = scene.add.image(sx, sy, p.type === 'key' ? 'iconKey' : 'iconPotion').setDisplaySize(26, 26);
      scene.pickupSprites[key] = spr;
    }
    spr.setVisible(true);
    spr.setPosition(sx, sy);
  });
  Object.keys(scene.pickupSprites).forEach(k => { if (!seenP.has(k)) scene.pickupSprites[k].setVisible(false); });
}

// ===== HUD EN COURSE =====
function updateRaceHUD() {
  const player = RACE.cars.find(c => c.isPlayer);
  if (!player) return;

  const heartsEl = document.getElementById('hearts-display');
  heartsEl.innerHTML = '';
  for (let i = 0; i < 3; i++) {
    const img = document.createElement('img');
    img.src = iconHeart;
    if (i >= player.hearts) img.className = 'lost';
    heartsEl.appendChild(img);
  }

  const rank = 1 + RACE.cars.filter(c => c.progress > player.progress).length;
  document.getElementById('position-display').innerHTML = rank + '<sup>' + t('pos_suffix')[Math.min(rank-1,9)] + '</sup> / ' + NUM_RACERS;

  const pct = Math.max(0, Math.min(100, (player.progress / TRACK_LENGTH) * 100));
  document.getElementById('race-progress-fill').style.width = pct + '%';

  document.getElementById('hud-keys').textContent = RACE.keysCollected;
  document.getElementById('hud-potions').textContent = RACE.potionsUsed;
}

// ===== FIN DE COURSE =====
function endRaceCommon() {
  RACE.active = false;
  document.getElementById('hud').style.display = 'none';
  document.getElementById('lane-controls').style.display = 'none';
  document.getElementById('boost-indicator').style.display = 'none';
  S.racesRun++;
  progressMission('races', 1);
}

function finishRace() {
  endRaceCommon();
  const player = RACE.cars.find(c => c.isPlayer);
  const rank = RACE.finishOrder.indexOf(player) + 1;
  const podium = rank <= 3;
  if (podium) { S.podiums++; progressMission('podium', 1); }
  if (!S.bestPosition || rank < S.bestPosition) S.bestPosition = rank;

  const coinsEarned = Math.max(10, Math.round((NUM_RACERS - rank + 1) * 18));
  const gemsEarned = rank === 1 ? 8 : rank === 2 ? 5 : rank === 3 ? 3 : 0;
  const xpEarned = Math.max(15, (NUM_RACERS - rank + 1) * 12);
  S.coins += coinsEarned; S.gems += gemsEarned;
  const lvlBefore = S.level;
  addXP(xpEarned);
  SaveSystem.save();

  SoundManager.finish();
  showResultsModal({ rank, podium, coinsEarned, gemsEarned, xpEarned, leveledUp: S.level > lvlBefore, dnf: false });
}

function failRace() {
  endRaceCommon();
  const coinsEarned = 5;
  S.coins += coinsEarned;
  SaveSystem.save();
  SoundManager.fail();
  showResultsModal({ rank: null, podium: false, coinsEarned, gemsEarned: 0, xpEarned: 0, leveledUp: false, dnf: true });
}

function showResultsModal(res) {
  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  const box = document.createElement('div');
  box.className = 'modal-box';
  const medal = res.rank === 1 ? '🥇' : res.rank === 2 ? '🥈' : res.rank === 3 ? '🥉' : '';
  const top3 = RACE.finishOrder.slice(0, 3);

  let podiumHtml = '';
  top3.forEach((c, i) => {
    const m = ['🥇','🥈','🥉'][i];
    podiumHtml += `<div class="podium-row ${c.isPlayer?'me':''}"><span class="medal">${m}</span><img src="${carImages[c.carIdx]}"><span>${c.name}</span></div>`;
  });

  box.innerHTML = `
    <button class="modal-close" id="res-close">✕</button>
    <h2 style="font-size:26px; margin-bottom:8px;">${res.dnf ? t('race_dnf_title') : t('race_result_title')(res.podium)}</h2>
    ${medal ? `<div style="font-size:48px; margin:8px 0;">${medal}</div>` : ''}
    ${!res.dnf ? `<div style="font-size:16px; margin-bottom:10px;">${t('finish_pos')} <b>${res.rank}/${NUM_RACERS}</b></div>` : `<div style="font-size:14px; margin-bottom:10px; opacity:0.85;">${currentLang==='fr'?'Plus de cœurs restants...':'No hearts left...'}</div>`}
    <div style="margin:10px 0;">${podiumHtml}</div>
    <div style="font-size:15px; margin:10px 0;">${t('rewards_earned')}<br>
      💰+${res.coinsEarned} ${res.gemsEarned?` &nbsp; 💎+${res.gemsEarned}`:''} ${res.xpEarned?` &nbsp; ⭐+${res.xpEarned}XP`:''}
    </div>
    ${res.leveledUp ? `<div style="color:#FFD700; font-weight:bold;">🎉 ${t('level_label')} ${S.level} !</div>` : ''}
    <button class="modal-btn primary" id="res-retry">${t('retry')}</button>
    <button class="modal-btn secondary" id="res-menu">${t('menu')}</button>
  `;
  backdrop.appendChild(box);
  document.body.appendChild(backdrop);

  document.getElementById('res-close').addEventListener('click', () => { backdrop.remove(); backToMenu(); });
  document.getElementById('res-menu').addEventListener('click', () => { backdrop.remove(); backToMenu(); });
  document.getElementById('res-retry').addEventListener('click', () => { backdrop.remove(); startRace(); });
}

function backToMenu() {
  document.getElementById('start-screen').style.display = 'flex';
  refreshMenu();
}

// ===== TOAST =====
function showToast(msg) {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.style.cssText = 'position:fixed; bottom:110px; left:50%; transform:translateX(-50%); background:rgba(0,0,0,0.85); color:white; padding:10px 20px; border-radius:20px; font-size:13px; font-weight:bold; z-index:6000; transition:opacity 0.3s; pointer-events:none;';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.style.opacity = '1';
  clearTimeout(toast._to);
  toast._to = setTimeout(() => { toast.style.opacity = '0'; }, 1800);
}

// ===== RAFRAÎCHIT LE MENU (monnaies, énergie, sélecteur de voitures) =====
function refreshMenu() {
  document.getElementById('menu-energy').textContent = S.energy;
  document.getElementById('menu-energy-max').textContent = S.maxEnergy;
  document.getElementById('menu-coins').textContent = S.coins;
  document.getElementById('menu-gems').textContent = S.gems;
  document.getElementById('menu-keys').textContent = S.keys;
  document.getElementById('menu-tickets').textContent = S.tickets;
  document.getElementById('play-btn').disabled = S.energy < RACE_ENERGY_COST;

  if (S.energy < S.maxEnergy) {
    const remain = ENERGY_REGEN_MS - ((Date.now() - S.lastEnergyTs) % ENERGY_REGEN_MS);
    const s = Math.ceil(remain / 1000);
    const mm = Math.floor(s / 60), ss = s % 60;
    document.getElementById('energy-timer').textContent = t('next_energy')(mm + ':' + (ss < 10 ? '0' : '') + ss);
  } else {
    document.getElementById('energy-timer').textContent = '';
  }

  renderCarPicker();
}

function renderCarPicker() {
  const picker = document.getElementById('car-picker');
  picker.innerHTML = '';
  for (let i = 0; i < CAR_COUNT; i++) {
    const owned = S.ownedCars.includes(i);
    const div = document.createElement('div');
    div.className = 'car-choice' + (S.selectedCar === i ? ' selected' : '') + (!owned ? ' locked' : '');
    div.innerHTML = `<img src="${carImages[i]}"><div class="lock-label">${owned ? '' : '💰'+CAR_PRICE(i)}</div>`;
    div.addEventListener('click', () => {
      if (owned) { S.selectedCar = i; SaveSystem.save(); renderCarPicker(); }
      else openShop();
    });
    picker.appendChild(div);
  }
}

// Régénère l'énergie toutes les secondes (affichage) et périodiquement (valeur réelle)
setInterval(() => {
  if (S.energy < S.maxEnergy && Date.now() - S.lastEnergyTs >= ENERGY_REGEN_MS) {
    S.energy = Math.min(S.maxEnergy, S.energy + 1);
    S.lastEnergyTs = Date.now();
    SaveSystem.save();
  }
  if (document.getElementById('start-screen').style.display !== 'none') refreshMenu();
}, 1000);

// ===== BOUTIQUE (GARAGE) =====
function openShop() {
  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  const box = document.createElement('div');
  box.className = 'modal-box';
  let itemsHtml = '';
  for (let i = 0; i < CAR_COUNT; i++) {
    const owned = S.ownedCars.includes(i);
    const equipped = S.selectedCar === i;
    itemsHtml += `
      <div style="display:inline-block; width:30%; margin:1.5%; text-align:center; background:rgba(255,255,255,0.06); border-radius:10px; padding:8px;">
        <img src="${carImages[i]}" style="width:100%; height:44px; object-fit:contain; margin-bottom:6px;">
        ${owned
          ? `<button class="modal-btn ${equipped?'secondary':'primary'}" style="margin:0; padding:6px; font-size:11px;" data-equip="${i}">${equipped?t('equipped'):t('equip')}</button>`
          : `<button class="modal-btn primary" style="margin:0; padding:6px; font-size:11px;" data-buy="${i}">💰${CAR_PRICE(i)}</button>`}
      </div>`;
  }

  const universeHtml = S.nightUniverseOwned
    ? `<button class="modal-btn secondary" id="universe-toggle">🌌 ${t('universe_toggle')} (${S.nightUniverseActive?'ON':'OFF'})</button>`
    : `<button class="modal-btn primary" id="universe-buy">${t('universe_locked')(15)}</button>`;

  box.innerHTML = `
    <button class="modal-close" id="shop-close">✕</button>
    <h2 style="font-size:22px; margin-bottom:6px;">${t('shop_title')}</h2>
    <div style="margin-bottom:10px; font-size:13px;">💰 ${S.coins} &nbsp; 💎 ${S.gems} &nbsp; 🎫 ${S.tickets}</div>
    <div>${itemsHtml}</div>
    <div style="margin-top:14px; border-top:1px solid rgba(255,255,255,0.15); padding-top:12px;">${universeHtml}</div>
  `;
  backdrop.appendChild(box);
  document.body.appendChild(backdrop);

  box.querySelectorAll('[data-buy]').forEach(btn => {
    btn.addEventListener('click', () => {
      const i = parseInt(btn.getAttribute('data-buy'));
      const cost = CAR_PRICE(i);
      if (S.coins < cost) { showToast('❌ '+ (currentLang==='fr'?'Pas assez de pièces!':'Not enough coins!')); return; }
      S.coins -= cost; S.ownedCars.push(i); S.selectedCar = i;
      SaveSystem.save(); backdrop.remove(); openShop(); renderCarPicker();
    });
  });
  box.querySelectorAll('[data-equip]').forEach(btn => {
    btn.addEventListener('click', () => {
      S.selectedCar = parseInt(btn.getAttribute('data-equip'));
      SaveSystem.save(); backdrop.remove(); openShop(); renderCarPicker();
    });
  });
  const uBuy = document.getElementById('universe-buy');
  if (uBuy) uBuy.addEventListener('click', () => {
    if (S.tickets < 15) { showToast('❌ 🎫 '+(currentLang==='fr'?'insuffisants':'not enough')); return; }
    S.tickets -= 15; S.nightUniverseOwned = true; S.nightUniverseActive = true;
    SaveSystem.save(); showToast(t('universe_unlocked')); backdrop.remove(); openShop();
  });
  const uToggle = document.getElementById('universe-toggle');
  if (uToggle) uToggle.addEventListener('click', () => {
    S.nightUniverseActive = !S.nightUniverseActive; SaveSystem.save();
    backdrop.remove(); openShop();
  });

  document.getElementById('shop-close').addEventListener('click', () => backdrop.remove());
}

// ===== MISSIONS =====
function openMissions() {
  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  const box = document.createElement('div');
  box.className = 'modal-box';
  let rows = '';
  S.missions.list.forEach(m => {
    const done = m.progress >= m.target;
    const rewardLabel = Object.entries(m.reward).map(([k,v]) => {
      const icon = k==='coins'?'💰':k==='gems'?'💎':k==='tickets'?'🎫':'🔑';
      return icon+v;
    }).join(' ');
    rows += `
      <div class="mission-row ${m.claimed?'done':''}">
        <div>
          <div>${m.label}</div>
          <div class="mission-progress">${Math.min(m.progress,m.target)}/${m.target} — ${rewardLabel}</div>
        </div>
        <button class="mission-claim" data-claim="${m.id}" ${(!done||m.claimed)?'disabled':''}>${m.claimed?t('claimed'):t('claim')}</button>
      </div>`;
  });
  box.innerHTML = `
    <button class="modal-close" id="miss-close">✕</button>
    <h2 style="font-size:20px; margin-bottom:10px;">${t('missions_title')}</h2>
    ${rows}
  `;
  backdrop.appendChild(box);
  document.body.appendChild(backdrop);
  box.querySelectorAll('[data-claim]').forEach(btn => {
    btn.addEventListener('click', () => {
      const m = S.missions.list.find(x => x.id === btn.getAttribute('data-claim'));
      if (!m || m.claimed || m.progress < m.target) return;
      if (m.reward.coins) S.coins += m.reward.coins;
      if (m.reward.gems) S.gems += m.reward.gems;
      if (m.reward.tickets) S.tickets += m.reward.tickets;
      m.claimed = true;
      SaveSystem.save();
      showToast('🎉 '+t('claim')+'!');
      backdrop.remove(); openMissions();
    });
  });
  document.getElementById('miss-close').addEventListener('click', () => backdrop.remove());
}

// ===== RÉCOMPENSE QUOTIDIENNE (via bouton dédié dans le classement/menu) =====
function canClaimDaily() { return S.dailyRewardDate !== todayStr; }
function claimDaily() {
  if (!canClaimDaily()) { showToast(t('daily_already')); return; }
  S.dailyRewardDate = todayStr;
  S.coins += 40; S.gems += 2;
  SaveSystem.save();
  showToast('🎁 +40💰 +2💎');
  refreshMenu();
}

// ===== ROUE QUOTIDIENNE =====
const SPIN_REWARDS = [
  { label: '100 💰', coins: 100 }, { label: '5 💎', gems: 5 }, { label: '50 💰', coins: 50 },
  { label: '2 🎫', tickets: 2 }, { label: '200 💰', coins: 200 }, { label: '10 💎', gems: 10 }
];
function canSpinToday() { return S.spinDate !== todayStr; }
function openSpinWheel() {
  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  const box = document.createElement('div');
  box.className = 'modal-box';
  const canSpin = canSpinToday();
  box.innerHTML = `
    <button class="modal-close" id="spin-close">✕</button>
    <h2 style="font-size:22px; margin-bottom:10px;">${t('spin_title')}</h2>
    <div id="spin-wheel-wrap"><div style="position:relative;">
      <div id="spin-pointer"></div>
      <div id="spin-wheel">${SPIN_REWARDS.map((r,i)=>`<div class="spin-label" style="transform: rotate(${i*60+30}deg) translate(0, -80px) rotate(${-(i*60+30)}deg); margin-left:-30px; margin-top:-10px;">${r.label}</div>`).join('')}</div>
    </div></div>
    ${canSpin ? `<button class="modal-btn primary" id="spin-go-btn">${t('spin_btn')}</button>` : `<div style="margin-top:10px; opacity:0.85;">${t('spin_already')}</div>`}
    <div id="spin-result" style="margin-top:10px; font-weight:bold; min-height:20px;"></div>
  `;
  backdrop.appendChild(box);
  document.body.appendChild(backdrop);
  document.getElementById('spin-close').addEventListener('click', () => backdrop.remove());
  const goBtn = document.getElementById('spin-go-btn');
  if (goBtn) goBtn.addEventListener('click', () => {
    goBtn.disabled = true;
    SoundManager.spin();
    const idx = Math.floor(Math.random() * SPIN_REWARDS.length);
    const wheel = document.getElementById('spin-wheel');
    wheel.style.transform = `rotate(${360*4 + (360 - (idx*60+30))}deg)`;
    setTimeout(() => {
      const r = SPIN_REWARDS[idx];
      if (r.coins) S.coins += r.coins; if (r.gems) S.gems += r.gems; if (r.tickets) S.tickets += r.tickets;
      S.spinDate = todayStr; SaveSystem.save();
      SoundManager.finish();
      document.getElementById('spin-result').textContent = (currentLang==='fr'?'Gagné: ':'Won: ')+r.label;
      refreshMenu();
    }, 4100);
  });
}

// ===== CLASSEMENT (simulé localement) =====
const LB_NAMES = ['Zoomtail','Ivy','Twingle','TwineRush','Trailix','DriftGlow','Marta','TwinkWorm','BuzzGlow','Nectra'];
function openLeaderboard() {
  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  const box = document.createElement('div');
  box.className = 'modal-box';
  const fake = LB_NAMES.map((n,i) => ({ name: n, score: 2800 - i*180 - Math.floor(Math.random()*80) }));
  const myScore = S.podiums * 300 + S.racesRun * 40;
  const all = [...fake, { name: 'TOI', score: myScore, me: true }].sort((a,b)=>b.score-a.score);
  let rows = all.map((r,i) => `<div class="lb-row ${r.me?'me':''}">${i+1}. ${r.name}<span>${r.score}</span></div>`).join('');
  box.innerHTML = `
    <button class="modal-close" id="lb-close">✕</button>
    <h2 style="font-size:20px; margin-bottom:10px;">${t('lb_title')}</h2>
    <div>${rows}</div>
    <div style="margin-top:14px; border-top:1px solid rgba(255,255,255,0.15); padding-top:12px; font-size:13px;">
      ${t('level_label')} ${S.level} — 🏆 ${S.podiums} ${currentLang==='fr'?'podiums':'podiums'}
    </div>
    <button class="modal-btn primary" id="daily-claim-btn" ${!canClaimDaily()?'disabled':''}>${canClaimDaily()?t('daily_claim')+' 🎁':t('daily_already')}</button>
  `;
  backdrop.appendChild(box);
  document.body.appendChild(backdrop);
  document.getElementById('lb-close').addEventListener('click', () => backdrop.remove());
  document.getElementById('daily-claim-btn').addEventListener('click', () => { claimDaily(); backdrop.remove(); openLeaderboard(); });
}

// ===== TRADUCTIONS STATIQUES =====
function applyStaticTranslations() {
  document.querySelector('#start-screen h1').textContent = t('title');
  document.querySelector('#start-screen .subtitle').textContent = t('subtitle');
  document.getElementById('rule-goal') && (document.getElementById('rule-goal').innerHTML = t('rule_goal'));
  document.getElementById('lang-toggle').textContent = currentLang === 'fr' ? '🇬🇧 EN' : '🇫🇷 FR';
  document.getElementById('shop-btn').innerHTML = t('shop');
  document.getElementById('missions-btn').innerHTML = t('missions');
  document.getElementById('spin-btn').innerHTML = t('spin');
  document.getElementById('lb-btn').innerHTML = t('leaderboard');
  document.getElementById('play-btn').innerHTML = '🎮 ' + t('play') + ' (<span id="energy-cost-label">'+RACE_ENERGY_COST+'</span>⚡)';
}

// ===== ICONES DANS LE HUD/MENU =====
function wireIcons() {
  document.getElementById('cur-energy-icon').src = iconEnergy;
  document.getElementById('cur-coin-icon').src = iconCoin;
  document.getElementById('cur-gem-icon').src = iconGem;
  document.getElementById('cur-key-icon').src = iconKey;
  document.getElementById('cur-ticket-icon').src = iconTicket;
  document.getElementById('hud-key-icon').src = iconKey;
  document.getElementById('hud-potion-icon').src = iconPotion;
}

// ===== ÉVÉNEMENTS UI =====
document.getElementById('play-btn').addEventListener('click', () => { SoundManager.init(); startRace(); });
document.getElementById('shop-btn').addEventListener('click', () => { SoundManager.init(); openShop(); });
document.getElementById('missions-btn').addEventListener('click', () => { SoundManager.init(); openMissions(); });
document.getElementById('spin-btn').addEventListener('click', () => { SoundManager.init(); openSpinWheel(); });
document.getElementById('lb-btn').addEventListener('click', () => { SoundManager.init(); openLeaderboard(); });
document.getElementById('lang-toggle').addEventListener('click', () => {
  currentLang = currentLang === 'fr' ? 'en' : 'fr';
  S.missions.list.forEach((m,i) => { m.label = defaultMissions(todayStr).list[i].label; });
  applyStaticTranslations(); refreshMenu();
});
document.getElementById('lane-left').addEventListener('click', () => laneChange(-1));
document.getElementById('lane-right').addEventListener('click', () => laneChange(1));
document.getElementById('lane-left').addEventListener('touchstart', (e) => { e.preventDefault(); laneChange(-1); }, {passive:false});
document.getElementById('lane-right').addEventListener('touchstart', (e) => { e.preventDefault(); laneChange(1); }, {passive:false});

// Contrôle clavier (pratique pour tester sur ordinateur)
window.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') laneChange(-1);
  if (e.key === 'ArrowRight') laneChange(1);
});

window.addEventListener('resize', () => {
  if (phaserGame) {
    const container = document.getElementById('game-container');
    phaserGame.scale.resize(Math.min(container.clientWidth,480), container.clientHeight);
  }
});

// ===== INITIALISATION =====
document.getElementById('hud').style.display = 'none';
document.getElementById('lane-controls').style.display = 'none';
wireIcons();
applyStaticTranslations();
refreshMenu();

// ========================================
// 🎵 MUSIQUE RÉACTIVE (fichiers audio locaux du joueur)
// ========================================
// Aucune connexion à Spotify/Apple Music etc. n'est possible depuis un
// simple fichier HTML (ça demanderait un serveur + OAuth). À la place :
// le joueur importe UN DE SES PROPRES FICHIERS AUDIO (glisser-déposer ou
// sélection), et on analyse le son en direct (Web Audio API) pour faire
// réagir le jeu au rythme — ça marche avec n'importe quel genre musical.
const MusicManager = {
  ctx: null,
  analyser: null,
  source: null,
  dataArray: null,
  audioEl: null,
  loaded: false,
  playing: false,
  fileName: '',
  // Détection de rythme (beat) par énergie dans les basses fréquences
  bassHistory: [],
  lastBeatTs: 0,

  init() {
    if (this.ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AC();
    this.audioEl = document.getElementById('music-audio');
    this.source = this.ctx.createMediaElementSource(this.audioEl);
    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 256;
    this.source.connect(this.analyser);
    this.analyser.connect(this.ctx.destination);
    this.dataArray = new Uint8Array(this.analyser.frequencyBinCount);
    this.loopFrame();
  },

  loadFile(file) {
    if (!file || !file.type.startsWith('audio/')) { showToast(currentLang==='fr' ? '❌ Fichier audio non reconnu' : '❌ Not a recognized audio file'); return; }
    this.init();
    const url = URL.createObjectURL(file);
    this.audioEl.src = url;
    this.fileName = file.name;
    this.loaded = true;
    this.play();
    updateMusicPanelUI();
  },

  play() {
    if (!this.loaded) return;
    if (this.ctx.state === 'suspended') this.ctx.resume();
    this.audioEl.play().catch(() => {});
    this.playing = true;
    document.getElementById('music-mini-toggle').classList.add('show');
    updateMusicPanelUI();
  },
  pause() {
    this.audioEl && this.audioEl.pause();
    this.playing = false;
    updateMusicPanelUI();
  },
  toggle() { this.playing ? this.pause() : this.play(); },
  remove() {
    this.pause();
    this.loaded = false;
    this.fileName = '';
    if (this.audioEl) this.audioEl.src = '';
    document.getElementById('music-mini-toggle').classList.remove('show');
    updateMusicPanelUI();
  },

  // Boucle d'analyse continue (indépendante du jeu, tourne même dans le menu)
  loopFrame() {
    requestAnimationFrame(() => this.loopFrame());
    if (!this.analyser || !this.playing) return;
    this.analyser.getByteFrequencyData(this.dataArray);

    // Énergie moyenne des basses fréquences (grosse caisse / basse rythmique)
    const bassBins = this.dataArray.slice(0, 8);
    const bassEnergy = bassBins.reduce((a, b) => a + b, 0) / bassBins.length;

    this.bassHistory.push(bassEnergy);
    if (this.bassHistory.length > 40) this.bassHistory.shift();
    const avg = this.bassHistory.reduce((a, b) => a + b, 0) / this.bassHistory.length;

    const now = performance.now();
    // Un "beat" = pic nettement au-dessus de la moyenne récente, avec un
    // minimum de temps entre deux détections (évite les triggers en rafale)
    if (bassEnergy > avg * 135 / 100 * 1.0 && bassEnergy > 60 && now - this.lastBeatTs > 220) {
      this.lastBeatTs = now;
      onMusicBeat(bassEnergy / 255);
    }

    // Réactivité continue (pas juste sur les pics) : intensité globale
    const overall = this.dataArray.reduce((a, b) => a + b, 0) / this.dataArray.length;
    onMusicLevel(overall / 255);
  }
};

// ===== RÉACTIONS DU JEU AU RYTHME =====
function onMusicBeat(intensity) {
  const flash = document.getElementById('beat-flash');
  flash.classList.add('pulse');
  setTimeout(() => flash.classList.remove('pulse'), 90);

  // Sur l'écran de menu : le titre pulse
  const h1 = document.querySelector('#start-screen h1');
  if (h1 && document.getElementById('start-screen').style.display !== 'none') {
    h1.style.transform = 'scale(' + (1 + intensity * 0.08) + ')';
    clearTimeout(h1._bt);
    h1._bt = setTimeout(() => { h1.style.transform = 'scale(1)'; }, 120);
  }

  // En course : la voiture du joueur fait un petit bond, la route s'illumine
  if (RACE.active && raceScene) {
    const player = RACE.cars.find(c => c.isPlayer);
    const spr = player && raceScene.carSprites['car0'];
    if (spr) {
      spr.setScale(1.12);
      clearTimeout(spr._bt);
      spr._bt = setTimeout(() => spr.setScale(1), 100);
    }
  }
}

function onMusicLevel(level) {
  if (RACE.active && raceScene && raceScene.roadGfx) {
    raceScene._musicLevel = level;
  }
}

// ===== PANNEAU MUSIQUE (glisser-déposer) =====
function openMusicPanel() {
  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  const box = document.createElement('div');
  box.className = 'modal-box';
  box.innerHTML = `
    <button class="modal-close" id="music-close">✕</button>
    <h2 style="font-size:20px; margin-bottom:6px;">🎵 ${currentLang==='fr'?'Ta musique':'Your music'}</h2>
    <div style="font-size:12px; opacity:0.8; margin-bottom:6px;">
      ${currentLang==='fr'
        ? "Importe une chanson depuis ton appareil (n'importe quel genre — hip-hop, R&B...) : le jeu réagit à son rythme en temps réel."
        : "Import a song from your device (any genre — hip-hop, R&B...): the game reacts to its rhythm in real time."}
    </div>
    <div id="drop-zone">
      <span class="dz-icon">🎧</span>
      ${currentLang==='fr' ? 'Glisse un fichier audio ici<br>ou touche pour choisir' : 'Drop an audio file here<br>or tap to browse'}
    </div>
    <input type="file" id="music-file-input" accept="audio/*" style="display:none;">
    <div id="now-playing">
      <div class="np-info">
        <div class="np-title" id="np-title"></div>
        <div class="np-sub" id="np-sub"></div>
      </div>
      <button id="np-playpause">⏸️</button>
      <button id="np-remove">🗑️</button>
    </div>
  `;
  backdrop.appendChild(box);
  document.body.appendChild(backdrop);

  document.getElementById('music-close').addEventListener('click', () => backdrop.remove());

  const dz = document.getElementById('drop-zone');
  const input = document.getElementById('music-file-input');
  dz.addEventListener('click', () => input.click());
  input.addEventListener('change', (e) => { if (e.target.files[0]) MusicManager.loadFile(e.target.files[0]); });
  dz.addEventListener('dragover', (e) => { e.preventDefault(); dz.classList.add('dragover'); });
  dz.addEventListener('dragleave', () => dz.classList.remove('dragover'));
  dz.addEventListener('drop', (e) => {
    e.preventDefault(); dz.classList.remove('dragover');
    if (e.dataTransfer.files[0]) MusicManager.loadFile(e.dataTransfer.files[0]);
  });

  document.getElementById('np-playpause').addEventListener('click', () => MusicManager.toggle());
  document.getElementById('np-remove').addEventListener('click', () => MusicManager.remove());

  updateMusicPanelUI();
}

function updateMusicPanelUI() {
  const np = document.getElementById('now-playing');
  if (!np) return;
  if (MusicManager.loaded) {
    np.classList.add('show');
    document.getElementById('np-title').textContent = MusicManager.fileName;
    document.getElementById('np-sub').textContent = MusicManager.playing ? (currentLang==='fr'?'▶ En lecture':'▶ Playing') : (currentLang==='fr'?'⏸ En pause':'⏸ Paused');
    document.getElementById('np-playpause').textContent = MusicManager.playing ? '⏸️' : '▶️';
  } else {
    np.classList.remove('show');
  }
}

document.getElementById('music-btn').addEventListener('click', () => { SoundManager.init(); openMusicPanel(); });
document.getElementById('music-mini-toggle').addEventListener('click', () => MusicManager.toggle());
