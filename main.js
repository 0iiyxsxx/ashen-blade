'use strict';
/* ============================================================
   ASHEN BLADE — main.js
   Complete 2D pixel RPG engine. Vanilla JS + Canvas.
   ============================================================ */

// ════════════════════════════════════════════════════════════
// 1. CONSTANTS
// ════════════════════════════════════════════════════════════
const W = 800, H = 600;
const TS = 32;       // tile size in pixels
const PX = 3;        // sprite pixel scale (8x8 art → 24px)
const SS = PX * 8;   // sprite screen size = 24
const MAP_W = 48, MAP_H = 36; // map dimensions in tiles

// Tile type IDs
const T = { WALL:0, FLOOR:1, WATER:2, LAVA:3, EXIT:4, START:5 };

// State machine IDs
const S = {
  LOADING:'LOADING', MENU:'MENU', SETTINGS:'SETTINGS',
  PLAYING:'PLAYING', ARCADE:'ARCADE', DIALOGUE:'DIALOGUE',
  TRANSITION:'TRANSITION', GAME_OVER:'GAME_OVER', WIN:'WIN'
};

// Biome visual themes
const BIOMES = {
  city:     { floor:'#5a5050', wall:'#2d2828', wallTop:'#3d3333', bg:'#12101f', accent:'#8b7355', water:'#223' },
  forest:   { floor:'#3a5e2a', wall:'#1e3515', wallTop:'#2a4a1e', bg:'#080f08', accent:'#5a8a40', water:'#1a3a1a' },
  swamp:    { floor:'#2d4230', wall:'#182518', wallTop:'#223220', bg:'#060d06', accent:'#4a6040', water:'#1a2a1c' },
  elf:      { floor:'#3a2a6a', wall:'#1a1038', wallTop:'#2a1a50', bg:'#050518', accent:'#7b58ee', water:'#2a1a6a' },
  ruins:    { floor:'#5a4a38', wall:'#382a1a', wallTop:'#483020', bg:'#100a04', accent:'#8a7050', water:'#2a2218' },
  volcanic: { floor:'#4a2810', wall:'#2a1000', wallTop:'#3a1800', bg:'#0f0300', accent:'#c84a10', water:'#5a1000' },
  dark:     { floor:'#101018', wall:'#060610', wallTop:'#0c0c14', bg:'#000003', accent:'#3a2a5a', water:'#0a0a20' },
};

// ════════════════════════════════════════════════════════════
// 2. PIXEL SPRITE DATA (8×8 grids, color index arrays)
// ════════════════════════════════════════════════════════════
// Each entry: { frames: [frame0, frame1, ...], pal: [...colors] }
// Index 0 = transparent

const SPRITE = {
  // ── PLAYER (knight in blue armor) ──────────────────────────
  player_idle: {
    pal: ['','#aabbcc','#ddeeff','#2255aa','#4488cc','#888','#eee','#c87941','#555','#ffd'],
    frames: [[
      [0,0,1,2,2,1,0,0],
      [0,0,2,1,1,2,0,0],
      [0,1,1,6,6,1,1,0],
      [0,0,3,3,3,3,0,0],
      [0,3,4,4,4,4,3,0],
      [0,3,0,3,3,0,3,0],
      [0,0,8,0,0,8,0,0],
      [0,0,8,0,0,8,0,0],
    ],[
      [0,0,1,2,2,1,0,0],
      [0,0,2,1,1,2,0,0],
      [0,1,1,6,6,1,1,0],
      [0,0,3,3,3,3,0,0],
      [0,3,4,4,4,4,3,0],
      [3,3,0,3,3,0,0,0],
      [0,0,8,0,0,0,8,0],
      [0,8,0,0,0,0,0,0],
    ]]
  },
  player_attack: {
    pal: ['','#aabbcc','#ddeeff','#2255aa','#4488cc','#888','#eee','#c87941','#555','#ffd','#fff8'],
    frames: [[
      [0,0,1,2,2,1,0,0],
      [0,0,2,1,1,2,0,0],
      [0,1,1,6,6,1,1,9],
      [0,0,3,3,3,3,9,9],
      [0,3,4,4,4,4,9,0],
      [0,3,0,3,3,0,0,0],
      [0,0,8,0,0,8,0,0],
      [0,0,8,0,0,8,0,0],
    ]]
  },

  // ── GUARD ──────────────────────────────────────────────────
  guard: {
    pal: ['','#888','#aaa','#cc9900','#aa7700','#555','#eee','#333'],
    frames: [[
      [0,0,1,1,1,1,0,0],
      [0,1,1,3,3,1,1,0],
      [0,1,6,1,1,6,1,0],
      [0,1,1,1,1,1,1,0],
      [0,2,2,2,2,2,2,0],
      [0,2,7,2,2,7,2,0],
      [0,0,5,0,0,5,0,0],
      [0,0,5,0,0,5,0,0],
    ],[
      [0,0,1,1,1,1,0,0],
      [0,1,1,3,3,1,1,0],
      [0,1,6,1,1,6,1,0],
      [0,1,1,1,1,1,1,0],
      [0,2,2,2,2,2,2,0],
      [2,2,7,2,2,7,0,0],
      [0,5,0,0,0,5,0,0],
      [5,0,0,0,0,0,5,0],
    ]]
  },

  // ── GOBLIN ─────────────────────────────────────────────────
  goblin: {
    pal: ['','#4a7c59','#2d5a27','#8B4513','#e74c3c','#f39c12','#222','#ccc'],
    frames: [[
      [0,0,0,1,1,0,0,0],
      [0,0,1,1,1,1,0,0],
      [0,0,1,4,1,4,0,0],
      [0,0,1,1,6,1,0,0],
      [0,2,2,2,2,2,2,0],
      [2,2,0,2,2,0,2,0],
      [0,2,0,0,0,0,2,0],
      [0,0,0,0,0,0,0,0],
    ],[
      [0,0,0,1,1,0,0,0],
      [0,0,1,1,1,1,0,0],
      [0,0,1,4,1,4,0,0],
      [0,0,1,1,6,1,0,0],
      [0,2,2,2,2,2,2,0],
      [2,2,0,2,2,0,0,0],
      [0,2,0,0,0,2,0,0],
      [0,0,0,0,0,0,0,0],
    ]]
  },

  // ── SWAMP BEAST ────────────────────────────────────────────
  swamp_beast: {
    pal: ['','#2d4a30','#1a2d1c','#4a7a3a','#8B4513','#e74c3c','#222'],
    frames: [[
      [0,1,0,0,0,0,1,0],
      [1,1,1,1,1,1,1,1],
      [1,1,5,1,1,5,1,1],
      [1,1,1,6,6,1,1,1],
      [1,3,1,1,1,1,3,1],
      [1,0,1,1,1,1,0,1],
      [1,0,0,1,1,0,0,1],
      [0,0,0,0,0,0,0,0],
    ]]
  },

  // ── ELF WARRIOR ────────────────────────────────────────────
  elf_warrior: {
    pal: ['','#b5c4a0','#7a9a60','#4a7a30','#c8a96e','#ffd','#5a8a40','#222'],
    frames: [[
      [0,0,4,4,4,4,0,0],
      [0,4,4,5,5,4,4,0],
      [0,4,7,4,4,7,4,0],
      [0,4,4,4,4,4,4,0],
      [0,3,3,3,3,3,3,0],
      [0,3,6,3,3,6,3,0],
      [0,0,2,0,0,2,0,0],
      [0,0,2,0,0,2,0,0],
    ],[
      [0,0,4,4,4,4,0,0],
      [0,4,4,5,5,4,4,0],
      [0,4,7,4,4,7,4,0],
      [0,4,4,4,4,4,4,0],
      [0,3,3,3,3,3,3,0],
      [3,3,6,3,3,6,0,0],
      [0,2,0,0,0,2,0,0],
      [2,0,0,0,0,0,2,0],
    ]]
  },

  // ── RUIN WRAITH ────────────────────────────────────────────
  ruin_wraith: {
    pal: ['','#4a2870','#2a1040','#7a58b0','#e74c3c','#ffd','#222','#8870cc'],
    frames: [[
      [0,0,1,1,1,1,0,0],
      [0,1,7,1,1,7,1,0],
      [1,1,4,1,1,4,1,1],
      [1,1,1,1,1,1,1,1],
      [1,3,1,1,1,1,3,1],
      [0,1,1,1,1,1,1,0],
      [0,0,1,0,0,1,0,0],
      [0,0,0,0,0,0,0,0],
    ]]
  },

  // ── LAVA GOLEM ─────────────────────────────────────────────
  lava_golem: {
    pal: ['','#5a1000','#8b1a00','#cc3300','#e84c00','#ff6a00','#222','#ffd060'],
    frames: [[
      [0,1,1,1,1,1,1,0],
      [1,2,2,1,1,2,2,1],
      [1,2,7,2,2,7,2,1],
      [1,1,2,2,2,2,1,1],
      [2,3,3,3,3,3,3,2],
      [2,4,0,3,3,0,4,2],
      [1,0,2,0,0,2,0,1],
      [0,0,0,0,0,0,0,0],
    ]]
  },

  // ── SHADE ──────────────────────────────────────────────────
  shade: {
    pal: ['','#0a0a20','#1a1a3a','#2a2a5a','#e94560','#aaa8c8','#222','#7070a0'],
    frames: [[
      [0,0,0,1,1,0,0,0],
      [0,1,1,2,2,1,1,0],
      [1,2,4,2,2,4,2,1],
      [1,2,2,2,2,2,2,1],
      [1,3,2,3,3,2,3,1],
      [0,1,3,3,3,3,1,0],
      [0,0,1,0,0,1,0,0],
      [0,0,0,0,0,0,0,0],
    ]]
  },

  // ── BOSS (Aldric) ───────────────────────────────────────────
  boss: {
    pal: ['','#1a0a00','#5a0000','#900000','#cc0000','#f39c12','#eee','#333','#ff4444','#ffd'],
    frames: [[
      [0,1,1,1,1,1,1,0],
      [1,2,2,1,1,2,2,1],
      [1,2,8,2,2,8,2,1],
      [1,2,2,4,4,2,2,1],
      [3,3,3,3,3,3,3,3],
      [3,5,0,3,3,0,5,3],
      [2,0,3,0,0,3,0,2],
      [0,0,2,0,0,2,0,0],
    ],[
      [0,1,1,1,1,1,1,0],
      [1,2,2,1,1,2,2,1],
      [1,2,8,2,2,8,2,1],
      [1,2,2,4,4,2,2,1],
      [3,3,3,3,3,3,3,3],
      [3,5,0,3,3,0,5,3],
      [2,0,3,3,3,3,0,2],
      [0,2,0,0,0,0,2,0],
    ]]
  },
};

// ════════════════════════════════════════════════════════════
// 3. AUDIO SYSTEM (Web Audio API — synthesized sounds)
// ════════════════════════════════════════════════════════════
const Audio = {
  ctx: null,
  masterGain: null,
  volume: 0.5,
  musicNodes: [],
  musicInterval: null,

  init() {
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume;
      this.masterGain.connect(this.ctx.destination);
    } catch(e) { console.warn('Audio unavailable:', e); }
  },

  setVolume(v) {
    this.volume = v;
    if (this.masterGain) this.masterGain.gain.value = v;
  },

  _beep(freq, type, duration, vol=0.3, delay=0) {
    if (!this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.type = type;
      osc.frequency.value = freq;
      const t = this.ctx.currentTime + delay;
      gain.gain.setValueAtTime(vol, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
      osc.start(t);
      osc.stop(t + duration);
    } catch(e) {}
  },

  swing() {
    if (!this.ctx) return;
    this._beep(400, 'sawtooth', 0.08, 0.25);
    this._beep(600, 'sawtooth', 0.05, 0.15, 0.04);
  },

  hit() {
    if (!this.ctx) return;
    this._beep(150, 'square', 0.1, 0.4);
    this._beep(80, 'sawtooth', 0.08, 0.3, 0.02);
  },

  playerHit() {
    if (!this.ctx) return;
    this._beep(200, 'square', 0.12, 0.5);
    this._beep(130, 'sawtooth', 0.1, 0.4, 0.05);
  },

  click() {
    this._beep(800, 'sine', 0.06, 0.2);
  },

  pickup() {
    if (!this.ctx) return;
    this._beep(600, 'sine', 0.08, 0.2);
    this._beep(800, 'sine', 0.08, 0.2, 0.08);
    this._beep(1000, 'sine', 0.08, 0.15, 0.16);
  },

  stageClear() {
    if (!this.ctx) return;
    [400,500,600,800].forEach((f,i) => this._beep(f,'sine',0.15,0.3,i*0.12));
  },

  death() {
    if (!this.ctx) return;
    this._beep(400,'sawtooth',0.2,0.4);
    this._beep(280,'sawtooth',0.2,0.3,0.15);
    this._beep(160,'sawtooth',0.2,0.4,0.3);
  },

  startMusic(biome) {
    this.stopMusic();
    if (!this.ctx) return;

    const MELODIES = {
      city:     [220,196,174,196,220,247,220,0],
      forest:   [293,329,349,392,349,329,293,0],
      swamp:    [146,130,123,110,123,130,146,0],
      elf:      [349,392,440,494,440,392,349,0],
      ruins:    [185,165,156,130,156,165,185,0],
      volcanic: [110,123,130,146,130,123,110,0],
      dark:     [87,97,103,110,103,97,87,0],
      menu:     [261,293,329,349,329,293,261,0],
      arcade:   [392,440,494,523,494,440,392,0],
    };

    const notes = MELODIES[biome] || MELODIES.menu;
    let i = 0;
    const play = () => {
      if (!this.ctx) return;
      const f = notes[i % notes.length];
      if (f > 0) this._beep(f, 'triangle', 0.35, 0.07);
      i++;
    };
    play();
    this.musicInterval = setInterval(play, 400);
  },

  stopMusic() {
    if (this.musicInterval) {
      clearInterval(this.musicInterval);
      this.musicInterval = null;
    }
  },
};

// ════════════════════════════════════════════════════════════
// 4. INPUT SYSTEM
// ════════════════════════════════════════════════════════════
const Input = {
  keys: {},
  mouse: { x:0, y:0, down:false, justDown:false, justUp:false },
  _mouseWasDown: false,

  init(canvas) {
    window.addEventListener('keydown', e => {
      this.keys[e.key.toLowerCase()] = true;
      e.preventDefault();
    });
    window.addEventListener('keyup', e => {
      this.keys[e.key.toLowerCase()] = false;
    });
    canvas.addEventListener('mousemove', e => {
      const r = canvas.getBoundingClientRect();
      const scaleX = W / r.width;
      const scaleY = H / r.height;
      this.mouse.x = (e.clientX - r.left) * scaleX;
      this.mouse.y = (e.clientY - r.top) * scaleY;
    });
    canvas.addEventListener('mousedown', e => {
      if (e.button === 0) { this.mouse.down = true; }
    });
    canvas.addEventListener('mouseup', e => {
      if (e.button === 0) { this.mouse.down = false; }
    });
    // Touch support
    canvas.addEventListener('touchstart', e => {
      e.preventDefault();
      const r = canvas.getBoundingClientRect();
      const t = e.touches[0];
      this.mouse.x = (t.clientX - r.left) * (W / r.width);
      this.mouse.y = (t.clientY - r.top) * (H / r.height);
      this.mouse.down = true;
    }, { passive: false });
    canvas.addEventListener('touchend', e => {
      e.preventDefault();
      this.mouse.down = false;
    }, { passive: false });
  },

  update() {
    this.mouse.justDown = this.mouse.down && !this._mouseWasDown;
    this.mouse.justUp   = !this.mouse.down && this._mouseWasDown;
    this._mouseWasDown  = this.mouse.down;
  },

  isDown(key) { return !!this.keys[key]; },
  justPressed(key) { return !!this.keys[key]; }, // simplified
};

// ════════════════════════════════════════════════════════════
// 5. ENTITY CLASSES
// ════════════════════════════════════════════════════════════

class Entity {
  constructor(x, y) {
    this.x = x; this.y = y;
    this.vx = 0; this.vy = 0;
    this.w = SS; this.h = SS;
    this.hp = 100; this.maxHp = 100;
    this.alive = true;
  }
  get cx() { return this.x + this.w / 2; }
  get cy() { return this.y + this.h / 2; }

  takeDamage(dmg) {
    this.hp = Math.max(0, this.hp - dmg);
    if (this.hp <= 0) this.alive = false;
  }

  overlaps(other) {
    return this.x < other.x + other.w &&
           this.x + this.w > other.x &&
           this.y < other.y + other.h &&
           this.y + this.h > other.y;
  }
}

class Player extends Entity {
  constructor(x, y) {
    super(x, y);
    this.hp = 100; this.maxHp = 100;
    this.speed = 130;    // px/sec (boosted after elf reward)
    this.damage = 25;    // boosted after elf reward
    this.attackCooldown = 0;
    this.attackDuration = 0;
    this.attackDmgDealt = false;
    this.facingRight = true;
    this.animFrame = 0;
    this.animTimer = 0;
    this.invincible = 0;    // invincibility frames (ms)
    this.elfReward = false;
    this.score = 0;
  }

  update(dt, map) {
    const wasAttacking = this.attackDuration > 0;

    // Timers
    if (this.attackCooldown > 0) this.attackCooldown -= dt * 1000;
    if (this.attackDuration > 0) {
      this.attackDuration -= dt * 1000;
      if (this.attackDuration <= 0) this.attackDmgDealt = false;
    }
    if (this.invincible > 0) this.invincible -= dt * 1000;

    // Movement
    let mx = 0, my = 0;
    if (Input.isDown('a') || Input.isDown('arrowleft'))  mx -= 1;
    if (Input.isDown('d') || Input.isDown('arrowright')) mx += 1;
    if (Input.isDown('w') || Input.isDown('arrowup'))    my -= 1;
    if (Input.isDown('s') || Input.isDown('arrowdown'))  my += 1;

    const len = Math.hypot(mx, my);
    if (len > 0) { mx /= len; my /= len; }

    if (mx !== 0) this.facingRight = mx > 0;

    const spd = this.speed;
    this.vx = mx * spd;
    this.vy = my * spd;

    // Tile collision
    this._moveWithCollision(this.vx * dt, 0, map);
    this._moveWithCollision(0, this.vy * dt, map);

    // Animation
    this.animTimer += dt * 1000;
    if (this.animTimer > 220) { this.animTimer = 0; this.animFrame ^= 1; }
  }

  attack() {
    if (this.attackCooldown > 0) return;
    this.attackCooldown = 450;
    this.attackDuration = 220;
    this.attackDmgDealt = false;
    Audio.swing();
  }

  _moveWithCollision(dx, dy, map) {
    const nx = this.x + dx;
    const ny = this.y + dy;
    if (!this._collidesWithMap(nx, this.y, map)) this.x = nx;
    if (!this._collidesWithMap(this.x, ny, map)) this.y = ny;
    // Clamp to map bounds
    this.x = Math.max(0, Math.min(this.x, MAP_W * TS - this.w));
    this.y = Math.max(0, Math.min(this.y, MAP_H * TS - this.h));
  }

  _collidesWithMap(x, y, map) {
    const corners = [
      { cx: x + 2,          cy: y + 2 },
      { cx: x + this.w - 3, cy: y + 2 },
      { cx: x + 2,          cy: y + this.h - 3 },
      { cx: x + this.w - 3, cy: y + this.h - 3 },
    ];
    for (const c of corners) {
      const tx = Math.floor(c.cx / TS);
      const ty = Math.floor(c.cy / TS);
      if (tx < 0 || ty < 0 || tx >= MAP_W || ty >= MAP_H) return true;
      const t = map[ty][tx];
      if (t === T.WALL || t === T.WATER || t === T.LAVA) return true;
    }
    return false;
  }
}

class Enemy extends Entity {
  constructor(x, y, typeKey, cfg) {
    super(x, y);
    this.typeKey   = typeKey;
    this.hp        = cfg.hp;
    this.maxHp     = cfg.hp;
    this.speed     = cfg.speed;
    this.damage    = cfg.damage;
    this.attackRate = cfg.attackRate;
    this.aggroRange = cfg.aggroRange;
    this.attackCooldown = 0;
    this.animFrame = 0;
    this.animTimer = 0;
    this.facingRight = true;
    this.knockVx = 0; this.knockVy = 0;
    this.state = 'idle';   // 'idle' | 'chase' | 'attack'
    this.xp = cfg.xp || 10;
    this.isBoss = typeKey === 'boss';
  }

  update(dt, player, map) {
    if (!this.alive) return;

    // Knockback
    if (Math.abs(this.knockVx) > 0.5 || Math.abs(this.knockVy) > 0.5) {
      this._move(this.knockVx * dt, this.knockVy * dt, map);
      this.knockVx *= Math.pow(0.05, dt);
      this.knockVy *= Math.pow(0.05, dt);
    }

    // AI state
    const dx = player.cx - this.cx;
    const dy = player.cy - this.cy;
    const dist = Math.hypot(dx, dy);

    if (dist < this.aggroRange) {
      this.state = 'chase';
    } else {
      this.state = 'idle';
    }

    if (this.state === 'chase') {
      const ndx = dx / dist;
      const ndy = dy / dist;
      this.facingRight = ndx > 0;

      // Flee-slightly behavior for variety
      const moveSpd = this.speed;
      this._move(ndx * moveSpd * dt, ndy * moveSpd * dt, map);
    }

    // Attack
    if (this.attackCooldown > 0) this.attackCooldown -= dt * 1000;

    // Anim
    this.animTimer += dt * 1000;
    if (this.animTimer > 280) { this.animTimer = 0; this.animFrame ^= 1; }
  }

  _move(dx, dy, map) {
    const nx = this.x + dx, ny = this.y + dy;
    if (!this._solid(nx, this.y, map)) this.x = nx;
    if (!this._solid(this.x, ny, map)) this.y = ny;
    this.x = Math.max(0, Math.min(this.x, MAP_W * TS - this.w));
    this.y = Math.max(0, Math.min(this.y, MAP_H * TS - this.h));
  }

  _solid(x, y, map) {
    const corners = [
      [x+2, y+2], [x+this.w-3, y+2],
      [x+2, y+this.h-3], [x+this.w-3, y+this.h-3],
    ];
    for (const [cx, cy] of corners) {
      const tx = Math.floor(cx / TS);
      const ty = Math.floor(cy / TS);
      if (tx < 0 || ty < 0 || tx >= MAP_W || ty >= MAP_H) return true;
      const t = map[ty][tx];
      if (t === T.WALL || t === T.WATER || t === T.LAVA) return true;
    }
    return false;
  }
}

// ════════════════════════════════════════════════════════════
// 6. MAP GENERATION
// ════════════════════════════════════════════════════════════
function generateMap(seed, biome) {
  // Seeded RNG
  let s = seed;
  const rng = () => { s = (s * 1664525 + 1013904223) & 0xffffffff; return (s >>> 0) / 0xffffffff; };

  // Fill with walls
  const map = Array.from({ length: MAP_H }, () => Array(MAP_W).fill(T.WALL));

  // Place rooms
  const rooms = [];
  const tries = 25;
  for (let attempt = 0; attempt < tries; attempt++) {
    const rw = 6 + Math.floor(rng() * 8);
    const rh = 5 + Math.floor(rng() * 7);
    const rx = 1 + Math.floor(rng() * (MAP_W - rw - 2));
    const ry = 1 + Math.floor(rng() * (MAP_H - rh - 2));

    let ok = true;
    for (const r of rooms) {
      if (rx < r.x+r.w+2 && rx+rw+2 > r.x && ry < r.y+r.h+2 && ry+rh+2 > r.y) { ok=false; break; }
    }
    if (!ok) continue;

    rooms.push({ x:rx, y:ry, w:rw, h:rh });
    for (let y=ry; y<ry+rh; y++)
      for (let x=rx; x<rx+rw; x++)
        map[y][x] = T.FLOOR;

    if (rooms.length >= 10) break;
  }

  // Connect rooms with corridors
  for (let i = 1; i < rooms.length; i++) {
    const a = rooms[i-1], b = rooms[i];
    let cx = Math.floor(a.x + a.w/2);
    let cy = Math.floor(a.y + a.h/2);
    const bx = Math.floor(b.x + b.w/2);
    const by = Math.floor(b.y + b.h/2);

    while (cx !== bx) {
      map[cy][cx] = T.FLOOR;
      // Widen corridor
      if (cy > 0) map[cy-1][cx] = T.FLOOR;
      if (cy < MAP_H-1) map[cy+1][cx] = T.FLOOR;
      cx += cx < bx ? 1 : -1;
    }
    while (cy !== by) {
      map[cy][cx] = T.FLOOR;
      if (cx > 0) map[cy][cx-1] = T.FLOOR;
      if (cx < MAP_W-1) map[cy][cx+1] = T.FLOOR;
      cy += cy < by ? 1 : -1;
    }
  }

  // Place biome water/lava
  if (biome === 'swamp' || biome === 'volcanic') {
    for (let y=1; y<MAP_H-1; y++)
      for (let x=1; x<MAP_W-1; x++)
        if (map[y][x] === T.WALL && rng() < 0.08)
          map[y][x] = biome === 'volcanic' ? T.LAVA : T.WATER;
  }

  // Place start/exit
  const startRoom = rooms[0] || { x:1, y:1, w:6, h:6 };
  const exitRoom  = rooms[rooms.length-1] || { x:MAP_W-7, y:MAP_H-7, w:6, h:6 };

  const sx = Math.floor(startRoom.x + startRoom.w/2);
  const sy = Math.floor(startRoom.y + startRoom.h/2);
  map[sy][sx] = T.START;

  const ex = Math.floor(exitRoom.x + exitRoom.w/2);
  const ey = Math.floor(exitRoom.y + exitRoom.h/2);
  map[ey][ex] = T.EXIT;

  return { tiles: map, startX: sx * TS, startY: sy * TS, exitX: ex * TS, exitY: ey * TS, rooms };
}

// ════════════════════════════════════════════════════════════
// 7. PARTICLE SYSTEM
// ════════════════════════════════════════════════════════════
const Particles = {
  list: [],

  spawn(x, y, color, count=6) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const spd   = 40 + Math.random() * 80;
      this.list.push({
        x, y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        color,
        life: 0.3 + Math.random() * 0.3,
        maxLife: 0.6,
        size: 2 + Math.random() * 3,
      });
    }
  },

  update(dt) {
    for (let i = this.list.length - 1; i >= 0; i--) {
      const p = this.list[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.92;
      p.vy *= 0.92;
      p.life -= dt;
      if (p.life <= 0) this.list.splice(i, 1);
    }
  },

  draw(ctx, cam) {
    for (const p of this.list) {
      const alpha = Math.max(0, p.life / 0.6);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - cam.x - p.size/2, p.y - cam.y - p.size/2, p.size, p.size);
    }
    ctx.globalAlpha = 1;
  },

  clear() { this.list = []; },
};

// ════════════════════════════════════════════════════════════
// 8. SPRITE RENDERING
// ════════════════════════════════════════════════════════════
function drawSprite(ctx, spriteKey, x, y, frame=0, flipX=false) {
  const spr = SPRITE[spriteKey];
  if (!spr) return;
  const f = spr.frames[Math.min(frame, spr.frames.length-1)];
  const pal = spr.pal;

  ctx.save();
  if (flipX) {
    ctx.translate(x + SS, y);
    ctx.scale(-1, 1);
    x = 0; y = 0;
  } else {
    ctx.translate(x, y);
    x = 0; y = 0;
  }

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const idx = f[row][col];
      if (idx === 0) continue;
      ctx.fillStyle = pal[idx] || '#f0f';
      ctx.fillRect(col * PX, row * PX, PX, PX);
    }
  }
  ctx.restore();
}

// ════════════════════════════════════════════════════════════
// 9. MAP RENDERING
// ════════════════════════════════════════════════════════════
function drawMap(ctx, tiles, biome, cam) {
  const theme = BIOMES[biome] || BIOMES.city;

  const startCol = Math.max(0, Math.floor(cam.x / TS));
  const endCol   = Math.min(MAP_W, startCol + Math.ceil(W / TS) + 2);
  const startRow = Math.max(0, Math.floor(cam.y / TS));
  const endRow   = Math.min(MAP_H, startRow + Math.ceil(H / TS) + 2);

  for (let row = startRow; row < endRow; row++) {
    for (let col = startCol; col < endCol; col++) {
      const t = tiles[row][col];
      const sx = col * TS - cam.x;
      const sy = row * TS - cam.y;

      switch (t) {
        case T.WALL:
          ctx.fillStyle = theme.wall;
          ctx.fillRect(sx, sy, TS, TS);
          ctx.fillStyle = theme.wallTop;
          ctx.fillRect(sx, sy, TS, 6);
          break;
        case T.FLOOR:
        case T.START:
          ctx.fillStyle = theme.floor;
          ctx.fillRect(sx, sy, TS, TS);
          // Subtle grid lines
          ctx.fillStyle = 'rgba(0,0,0,0.15)';
          ctx.fillRect(sx, sy, TS, 1);
          ctx.fillRect(sx, sy, 1, TS);
          break;
        case T.WATER:
          ctx.fillStyle = theme.water;
          ctx.fillRect(sx, sy, TS, TS);
          // Ripple animation
          const rAlpha = 0.15 + 0.1 * Math.sin(Date.now()*0.003 + col + row);
          ctx.fillStyle = `rgba(100,160,255,${rAlpha})`;
          ctx.fillRect(sx+4, sy+8, TS-8, 4);
          break;
        case T.LAVA:
          const lAlpha = 0.3 + 0.2 * Math.sin(Date.now()*0.004 + col*0.7 + row*0.5);
          ctx.fillStyle = `rgb(${140+Math.floor(lAlpha*60)},${20+Math.floor(lAlpha*20)},0)`;
          ctx.fillRect(sx, sy, TS, TS);
          ctx.fillStyle = `rgba(255,100,0,${lAlpha})`;
          ctx.fillRect(sx+2, sy+6, TS-4, 6);
          break;
        case T.EXIT:
          ctx.fillStyle = theme.floor;
          ctx.fillRect(sx, sy, TS, TS);
          const glow = 0.4 + 0.3 * Math.sin(Date.now()*0.005);
          ctx.fillStyle = `rgba(180,140,40,${glow})`;
          ctx.fillRect(sx+6, sy+6, TS-12, TS-12);
          ctx.fillStyle = `rgba(255,200,80,${glow*0.8})`;
          ctx.fillRect(sx+10, sy+10, TS-20, TS-20);
          break;
      }
    }
  }
}

// ════════════════════════════════════════════════════════════
// 10. HUD RENDERING
// ════════════════════════════════════════════════════════════
function drawHUD(ctx, player, G) {
  const t = G.data[G.lang];
  const isAR = G.lang === 'ar';

  // Semi-transparent HUD bar
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.fillRect(0, 0, W, 36);

  // HP bar
  const hpBarX = isAR ? W - 220 : 10;
  const hpW = 160;
  const hpPct = Math.max(0, player.hp / player.maxHp);

  ctx.fillStyle = '#1a1a1a';
  ctx.fillRect(hpBarX, 8, hpW, 12);
  const hpColor = hpPct > 0.5 ? '#27ae60' : hpPct > 0.25 ? '#f39c12' : '#e74c3c';
  ctx.fillStyle = hpColor;
  ctx.fillRect(hpBarX, 8, hpW * hpPct, 12);
  ctx.strokeStyle = '#555';
  ctx.lineWidth = 1;
  ctx.strokeRect(hpBarX, 8, hpW, 12);

  // HP label
  ctx.fillStyle = '#eee';
  ctx.font = '8px "Press Start 2P"';
  ctx.textAlign = isAR ? 'right' : 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${t.hud_hp} ${player.hp}/${player.maxHp}`, isAR ? hpBarX - 4 : hpBarX + hpW + 8, 14);

  // Stage/wave
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ccc';
  const stageLabel = G.arcadeMode
    ? `${t.hud_wave} ${G.arcadeWave}`
    : `${t.hud_stage} ${G.stageIndex + 1}/7`;
  ctx.fillText(stageLabel, W/2, 14);

  // Score
  ctx.textAlign = isAR ? 'left' : 'right';
  ctx.fillStyle = '#c87941';
  ctx.fillText(`${t.hud_score}: ${G.score}`, isAR ? 10 : W - 10, 14);

  // Controls hint at bottom
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.fillRect(0, H-20, W, 20);
  ctx.font = '6px "Press Start 2P"';
  ctx.fillStyle = '#555';
  ctx.textAlign = 'center';
  ctx.fillText(t.controls_hint, W/2, H-8);

  // Notifications
  drawNotifs(ctx, G);
}

function drawNotifs(ctx, G) {
  for (let i = G.notifs.length - 1; i >= 0; i--) {
    const n = G.notifs[i];
    n.timer -= 1/60;
    const alpha = Math.min(1, n.timer);
    const y = H - 30 - (G.notifs.length - 1 - i) * 22;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#000a';
    roundRect(ctx, W/2 - 180, y - 10, 360, 18, 3);
    ctx.fillStyle = '#c87941';
    ctx.font = '7px "Press Start 2P"';
    ctx.textAlign = 'center';
    ctx.fillText(n.text, W/2, y + 2);
    ctx.globalAlpha = 1;
    if (n.timer <= 0) G.notifs.splice(i, 1);
  }
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x+r, y);
  ctx.lineTo(x+w-r, y);
  ctx.arcTo(x+w, y, x+w, y+r, r);
  ctx.lineTo(x+w, y+h-r);
  ctx.arcTo(x+w, y+h, x+w-r, y+h, r);
  ctx.lineTo(x+r, y+h);
  ctx.arcTo(x, y+h, x, y+h-r, r);
  ctx.lineTo(x, y+r);
  ctx.arcTo(x, y, x+r, y, r);
  ctx.closePath();
  ctx.fill();
}

// ════════════════════════════════════════════════════════════
// 11. DIALOGUE RENDERING
// ════════════════════════════════════════════════════════════
function drawDialogue(ctx, dlg, G) {
  const isAR = G.lang === 'ar';
  const line = dlg.lines[dlg.index];
  if (!line) return;

  // Background box
  const bx = 20, by = H - 170, bw = W - 40, bh = 150;
  ctx.fillStyle = 'rgba(5,5,15,0.92)';
  roundRect(ctx, bx, by, bw, bh, 6);
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 2;
  ctx.strokeRect(bx, by, bw, bh);
  ctx.strokeStyle = '#7a5a2a';
  ctx.lineWidth = 1;
  ctx.strokeRect(bx+3, by+3, bw-6, bh-6);

  // Speaker name
  const speaker = line.speaker || '';
  const speakerColor = speaker === 'MEMORY' || speaker === 'ذكرى' ? '#9b59b6' :
                       speaker === 'NARRATOR' || speaker === 'راوٍ' ? '#95a5a6' :
                       speaker === 'Sera\'s Letter' || speaker === 'رسالة سيرا' ? '#e88fa5' :
                       '#c87941';

  ctx.font = '9px "Press Start 2P"';
  ctx.fillStyle = speakerColor;
  ctx.textAlign = isAR ? 'right' : 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(speaker, isAR ? bx + bw - 16 : bx + 16, by + 12);

  // Divider
  ctx.strokeStyle = speakerColor + '55';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(bx + 12, by + 30);
  ctx.lineTo(bx + bw - 12, by + 30);
  ctx.stroke();

  // Dialogue text (word-wrapped)
  ctx.font = isAR ? '14px "Noto Naskh Arabic"' : '8px "Press Start 2P"';
  ctx.fillStyle = '#e8e0d0';
  ctx.textAlign = isAR ? 'right' : 'left';

  const maxW = bw - 32;
  const lineX = isAR ? bx + bw - 16 : bx + 16;
  const text = dlg.typeText;

  if (isAR) {
    // Arabic: wrap by character count
    const lines = wrapTextAR(ctx, text, maxW);
    lines.forEach((l, i) => {
      ctx.fillText(l, lineX, by + 38 + i * (isAR ? 22 : 18));
    });
  } else {
    const lines = wrapText(ctx, text, maxW);
    lines.forEach((l, i) => {
      ctx.fillText(l, lineX, by + 38 + i * 18);
    });
  }

  // Continue indicator
  if (dlg.typeText.length >= (line.text || '').length) {
    const alpha = 0.5 + 0.5 * Math.sin(Date.now() * 0.006);
    ctx.globalAlpha = alpha;
    ctx.font = '6px "Press Start 2P"';
    ctx.fillStyle = '#888';
    ctx.textAlign = 'center';
    ctx.fillText(G.data[G.lang].dialogue_continue, W/2, by + bh - 12);
    ctx.globalAlpha = 1;
  }
}

function wrapText(ctx, text, maxW) {
  const words = text.split(' ');
  const lines = [];
  let current = '';
  for (const w of words) {
    const test = current ? current + ' ' + w : w;
    if (ctx.measureText(test).width > maxW && current) {
      lines.push(current);
      current = w;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, 4);
}

function wrapTextAR(ctx, text, maxW) {
  // Arabic: break by measurement, RTL-aware
  const words = text.split(' ');
  const lines = [];
  let current = '';
  for (const w of words) {
    const test = current ? w + ' ' + current : w;
    if (ctx.measureText(test).width > maxW && current) {
      lines.push(current);
      current = w;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, 4);
}

// ════════════════════════════════════════════════════════════
// 12. BUTTON HELPER
// ════════════════════════════════════════════════════════════
function drawButton(ctx, x, y, w, h, label, hovered, isAR=false) {
  ctx.fillStyle = hovered ? '#3a2510' : '#1a1008';
  roundRect(ctx, x, y, w, h, 4);
  ctx.strokeStyle = hovered ? '#c87941' : '#5a4020';
  ctx.lineWidth = hovered ? 2 : 1;
  ctx.strokeRect(x, y, w, h);

  if (hovered) {
    ctx.fillStyle = 'rgba(200,120,60,0.08)';
    roundRect(ctx, x, y, w, h, 4);
  }

  ctx.fillStyle = hovered ? '#e8a050' : '#c87941';
  ctx.font = isAR ? `13px "Noto Naskh Arabic"` : '9px "Press Start 2P"';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w/2, y + h/2);
}

function hitTest(mx, my, x, y, w, h) {
  return mx >= x && mx <= x+w && my >= y && my <= y+h;
}

// ════════════════════════════════════════════════════════════
// 13. SCREEN RENDERERS
// ════════════════════════════════════════════════════════════

// ── MENU ──────────────────────────────────────────────────
function drawMenu(ctx, G) {
  const t = G.data[G.lang];
  const isAR = G.lang === 'ar';
  const mx = Input.mouse.x, my = Input.mouse.y;

  // Background
  ctx.fillStyle = '#05030a';
  ctx.fillRect(0, 0, W, H);

  // Background vignette
  const vg = ctx.createRadialGradient(W/2, H/2, 0, W/2, H/2, W*0.7);
  vg.addColorStop(0, 'rgba(30,10,5,0)');
  vg.addColorStop(1, 'rgba(0,0,0,0.8)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, W, H);

  // Atmospheric embers (particles)
  ctx.fillStyle = '#c87941';
  for (let i = 0; i < 12; i++) {
    const ex = (((i * 137 + G.menuTime * 18) % 780) + 10);
    const ey = ((H - (G.menuTime * (5 + i%4) + i * 60) % (H + 20)) + 20);
    const ea = 0.3 + 0.4 * Math.sin(G.menuTime * 2 + i);
    ctx.globalAlpha = Math.max(0, ea);
    ctx.fillRect(ex, ey, 2, 2);
  }
  ctx.globalAlpha = 1;

  // Title
  ctx.save();
  ctx.shadowBlur = 30;
  ctx.shadowColor = '#c84a10';
  ctx.font = isAR ? '42px "Noto Naskh Arabic"' : '32px "Press Start 2P"';
  ctx.fillStyle = '#c87941';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(t.title, W/2, 130);
  ctx.restore();

  // Subtitle
  ctx.font = isAR ? '16px "Noto Naskh Arabic"' : '8px "Press Start 2P"';
  ctx.fillStyle = '#6a4a2a';
  ctx.textAlign = 'center';
  ctx.fillText(t.subtitle, W/2, 175);

  // Menu buttons
  const bw = 260, bh = 44, bx = W/2 - bw/2;
  const labels = [t.menu_story, t.menu_arcade, t.menu_settings];
  const actions = ['story', 'arcade', 'settings'];

  labels.forEach((label, i) => {
    const by = 230 + i * 64;
    const hov = hitTest(mx, my, bx, by, bw, bh);
    drawButton(ctx, bx, by, bw, bh, label, hov, isAR);

    if (hov && Input.mouse.justDown) {
      Audio.click();
      G.pendingAction = actions[i];
    }
  });

  // Version
  ctx.font = '6px "Press Start 2P"';
  ctx.fillStyle = '#333';
  ctx.textAlign = 'left';
  ctx.fillText('v1.0', 10, H - 8);
}

// ── SETTINGS ──────────────────────────────────────────────
function drawSettings(ctx, G) {
  const t = G.data[G.lang];
  const isAR = G.lang === 'ar';
  const mx = Input.mouse.x, my = Input.mouse.y;

  ctx.fillStyle = '#05030a';
  ctx.fillRect(0, 0, W, H);

  // Title
  ctx.font = isAR ? '28px "Noto Naskh Arabic"' : '18px "Press Start 2P"';
  ctx.fillStyle = '#c87941';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(t.settings_title, W/2, 80);

  // Language
  ctx.font = isAR ? '16px "Noto Naskh Arabic"' : '9px "Press Start 2P"';
  ctx.fillStyle = '#aaa';
  ctx.textAlign = isAR ? 'right' : 'left';
  ctx.fillText(t.settings_lang + ':', isAR ? W/2 - 20 : W/2 - 160, 150);

  ['EN', 'AR'].forEach((lng, i) => {
    const bx = W/2 - 30 + i * 80;
    const by = 138;
    const bw = 60; const bh = 28;
    const active = (lng === 'EN' && G.lang === 'en') || (lng === 'AR' && G.lang === 'ar');
    const hov = hitTest(mx, my, bx, by, bw, bh);

    ctx.fillStyle = active ? '#3a2008' : '#1a1008';
    roundRect(ctx, bx, by, bw, bh, 4);
    ctx.strokeStyle = active ? '#c87941' : '#5a4020';
    ctx.lineWidth = active ? 2 : 1;
    ctx.strokeRect(bx, by, bw, bh);
    ctx.fillStyle = active ? '#e8a050' : '#6a4a2a';
    ctx.font = '9px "Press Start 2P"';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(lng, bx + bw/2, by + bh/2);

    if (hov && Input.mouse.justDown) {
      G.lang = lng.toLowerCase();
      localStorage.setItem('lang', G.lang);
      Audio.click();
      // Update html dir
      document.documentElement.dir = G.lang === 'ar' ? 'rtl' : 'ltr';
    }
  });

  // Volume
  ctx.font = isAR ? '16px "Noto Naskh Arabic"' : '9px "Press Start 2P"';
  ctx.fillStyle = '#aaa';
  ctx.textAlign = isAR ? 'right' : 'left';
  ctx.fillText(t.settings_volume + ':', isAR ? W/2 - 20 : W/2 - 160, 210);

  const sliderX = W/2 - 100;
  const sliderY = 220;
  const sliderW = 200;
  const sliderH = 12;
  ctx.fillStyle = '#1a1008';
  ctx.fillRect(sliderX, sliderY, sliderW, sliderH);
  ctx.fillStyle = '#c87941';
  ctx.fillRect(sliderX, sliderY, sliderW * G.volume, sliderH);
  ctx.strokeStyle = '#5a4020';
  ctx.lineWidth = 1;
  ctx.strokeRect(sliderX, sliderY, sliderW, sliderH);

  // Draggable
  const kx = sliderX + sliderW * G.volume;
  ctx.fillStyle = '#e8a050';
  ctx.fillRect(kx - 6, sliderY - 3, 12, sliderH + 6);

  if (Input.mouse.down && hitTest(mx, my, sliderX-10, sliderY-10, sliderW+20, sliderH+20)) {
    G.volume = Math.max(0, Math.min(1, (mx - sliderX) / sliderW));
    Audio.setVolume(G.volume);
    localStorage.setItem('volume', G.volume);
  }

  ctx.font = '7px "Press Start 2P"';
  ctx.fillStyle = '#c87941';
  ctx.textAlign = 'center';
  ctx.fillText(Math.round(G.volume * 100) + '%', sliderX + sliderW/2, sliderY + sliderH + 16);

  // Controls info
  ctx.font = isAR ? '14px "Noto Naskh Arabic"' : '7px "Press Start 2P"';
  ctx.fillStyle = '#555';
  ctx.textAlign = 'center';
  ctx.fillText(t.controls_hint, W/2, 290);

  // Back button
  const bx2 = W/2 - 100, by2 = 360, bw2 = 200, bh2 = 40;
  const hov2 = hitTest(mx, my, bx2, by2, bw2, bh2);
  drawButton(ctx, bx2, by2, bw2, bh2, t.menu_back, hov2, isAR);
  if (hov2 && Input.mouse.justDown) {
    Audio.click();
    G.pendingAction = 'menu';
  }
}

// ── GAME OVER ─────────────────────────────────────────────
function drawGameOver(ctx, G) {
  const t = G.data[G.lang];
  const isAR = G.lang === 'ar';
  const mx = Input.mouse.x, my = Input.mouse.y;

  ctx.fillStyle = 'rgba(0,0,0,0.85)';
  ctx.fillRect(0, 0, W, H);

  ctx.font = isAR ? '48px "Noto Naskh Arabic"' : '36px "Press Start 2P"';
  ctx.fillStyle = '#e74c3c';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(t.game_over, W/2, H/2 - 60);

  ctx.font = isAR ? '18px "Noto Naskh Arabic"' : '9px "Press Start 2P"';
  ctx.fillStyle = '#888';
  ctx.fillText(t.game_over_sub, W/2, H/2 - 20);

  const bw = 200, bh = 40;
  const b1x = W/2 - bw - 10, b2x = W/2 + 10, by = H/2 + 30;

  const h1 = hitTest(mx, my, b1x, by, bw, bh);
  const h2 = hitTest(mx, my, b2x, by, bw, bh);
  drawButton(ctx, b1x, by, bw, bh, t.game_over_restart, h1, isAR);
  drawButton(ctx, b2x, by, bw, bh, t.game_over_menu,    h2, isAR);

  if (h1 && Input.mouse.justDown) { Audio.click(); G.pendingAction = G.arcadeMode ? 'restart_arcade' : 'restart_story'; }
  if (h2 && Input.mouse.justDown) { Audio.click(); G.pendingAction = 'menu'; }
}

// ── WIN / ENDING ──────────────────────────────────────────
function drawWin(ctx, G) {
  const t = G.data[G.lang];
  const isAR = G.lang === 'ar';
  const mx = Input.mouse.x, my = Input.mouse.y;

  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, W, H);

  ctx.font = isAR ? '28px "Noto Naskh Arabic"' : '16px "Press Start 2P"';
  ctx.fillStyle = '#c87941';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(t.win_title, W/2, 80);

  ctx.font = isAR ? '18px "Noto Naskh Arabic"' : '8px "Press Start 2P"';
  ctx.fillStyle = '#6a4a2a';
  ctx.fillText(`${t.hud_score}: ${G.score}`, W/2, 130);

  const bw = 200, bh = 40, bx = W/2 - bw/2, by = H - 100;
  const hov = hitTest(mx, my, bx, by, bw, bh);
  drawButton(ctx, bx, by, bw, bh, t.menu_back, hov, isAR);
  if (hov && Input.mouse.justDown) { Audio.click(); G.pendingAction = 'menu'; }
}

// ── ARCADE ────────────────────────────────────────────────
function drawArcadeOver(ctx, G) {
  const t = G.data[G.lang];
  const isAR = G.lang === 'ar';
  const mx = Input.mouse.x, my = Input.mouse.y;

  ctx.fillStyle = 'rgba(0,0,0,0.88)';
  ctx.fillRect(0, 0, W, H);

  ctx.font = isAR ? '36px "Noto Naskh Arabic"' : '24px "Press Start 2P"';
  ctx.fillStyle = '#c87941';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(t.arcade_over, W/2, H/2 - 60);

  ctx.font = isAR ? '18px "Noto Naskh Arabic"' : '10px "Press Start 2P"';
  ctx.fillStyle = '#aaa';
  ctx.fillText(`${t.hud_wave} ${G.arcadeWave}`, W/2, H/2 - 20);
  ctx.fillStyle = '#c87941';
  ctx.fillText(`${t.arcade_score}: ${G.score}`, W/2, H/2 + 10);

  const bw = 200, bh = 40;
  const b1x = W/2 - bw - 10, b2x = W/2 + 10, by = H/2 + 50;
  const h1 = hitTest(mx, my, b1x, by, bw, bh);
  const h2 = hitTest(mx, my, b2x, by, bw, bh);
  drawButton(ctx, b1x, by, bw, bh, G.data[G.lang].game_over_restart, h1, isAR);
  drawButton(ctx, b2x, by, bw, bh, G.data[G.lang].game_over_menu,    h2, isAR);
  if (h1 && Input.mouse.justDown) { Audio.click(); G.pendingAction = 'restart_arcade'; }
  if (h2 && Input.mouse.justDown) { Audio.click(); G.pendingAction = 'menu'; }
}

// ── TRANSITION ────────────────────────────────────────────
function drawTransition(ctx, G) {
  if (!G.transition.active) return;
  ctx.fillStyle = `rgba(0,0,0,${G.transition.alpha})`;
  ctx.fillRect(0, 0, W, H);
}

// ════════════════════════════════════════════════════════════
// 14. GAMEPLAY RENDERING
// ════════════════════════════════════════════════════════════
function drawGame(ctx, G) {
  const biome = G.stageData.biome;
  const theme = BIOMES[biome] || BIOMES.city;

  // Background fill
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, W, H);

  // Ambient fog overlay
  if (biome === 'dark' || biome === 'swamp') {
    const fogAlpha = 0.03 + 0.02 * Math.sin(Date.now() * 0.001);
    ctx.fillStyle = `rgba(0,0,0,${fogAlpha})`;
    ctx.fillRect(0, 0, W, H);
  }

  // Map
  drawMap(ctx, G.mapData.tiles, biome, G.cam);

  // Particles
  Particles.draw(ctx, G.cam);

  // Enemies
  for (const e of G.enemies) {
    if (!e.alive) continue;
    const ex = e.x - G.cam.x;
    const ey = e.y - G.cam.y;

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.ellipse(ex + SS/2, ey + SS - 2, SS/2, 5, 0, 0, Math.PI*2);
    ctx.fill();

    // Sprite
    const spk = SPRITE[e.typeKey] ? e.typeKey :
                (SPRITE[e.typeKey + '_idle'] ? e.typeKey + '_idle' : 'goblin');
    const sprKey = SPRITE[spk] ? spk : (SPRITE[e.typeKey] ? e.typeKey : 'goblin');
    drawSprite(ctx, sprKey, ex, ey, e.animFrame, !e.facingRight);

    // Health bar (only if damaged)
    if (e.hp < e.maxHp) {
      const bw = SS + 8, bh = 4;
      const bx = ex - 4, by = ey - 8;
      ctx.fillStyle = '#300';
      ctx.fillRect(bx, by, bw, bh);
      ctx.fillStyle = e.isBoss ? '#e74c3c' : '#27ae60';
      ctx.fillRect(bx, by, bw * (e.hp/e.maxHp), bh);
    }

    // Boss name tag
    if (e.isBoss) {
      ctx.font = '7px "Press Start 2P"';
      ctx.fillStyle = '#e74c3c';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText(G.data[G.lang].enemies?.boss?.label?.[G.lang] || 'BOSS', ex + SS/2, ey - 10);
    }
  }

  // Player
  const px = G.player.x - G.cam.x;
  const py = G.player.y - G.cam.y;

  // Player shadow
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(px + SS/2, py + SS - 2, SS/2, 5, 0, 0, Math.PI*2);
  ctx.fill();

  // Invincibility flash
  if (G.player.invincible > 0 && Math.floor(Date.now()/80) % 2 === 0) {
    ctx.globalAlpha = 0.4;
  }

  const attacking = G.player.attackDuration > 0;
  const sprKey = attacking ? 'player_attack' : 'player_idle';
  const frame = attacking ? 0 : G.player.animFrame;
  drawSprite(ctx, sprKey, px, py, frame, !G.player.facingRight);
  ctx.globalAlpha = 1;

  // Attack arc visual
  if (attacking) {
    const atkAlpha = G.player.attackDuration / 220;
    ctx.globalAlpha = atkAlpha * 0.5;
    ctx.fillStyle = '#e8c050';
    const atkX = G.player.facingRight ? px + SS - 4 : px - 16;
    ctx.fillRect(atkX, py, 20, SS);
    ctx.globalAlpha = 1;
  }

  // HUD
  drawHUD(ctx, G.player, G);

  // Dialogue overlay
  if (G.state === S.DIALOGUE && G.dlg) {
    drawDialogue(ctx, G.dlg, G);
  }
}

// ════════════════════════════════════════════════════════════
// 15. MAIN GAME OBJECT
// ════════════════════════════════════════════════════════════
const G = {
  canvas: null,
  ctx: null,
  state: S.LOADING,
  data: null,
  lang: localStorage.getItem('lang') || 'en',
  volume: parseFloat(localStorage.getItem('volume') || '0.5'),

  // Map/Stage
  stageIndex: 0,
  stageData: null,
  mapData: null,
  cam: { x:0, y:0 },

  // Entities
  player: null,
  enemies: [],

  // Score
  score: 0,

  // Arcade
  arcadeMode: false,
  arcadeWave: 1,
  arcadeSpawnTimer: 0,
  arcadeWaveClear: false,

  // Dialogue
  dlg: null,
  prevState: null,

  // Transition
  transition: { active:false, alpha:0, dir:1, cb:null },

  // UI
  menuTime: 0,
  notifs: [],

  // Story
  pendingDialogueAfterClear: null,
  stageCleared: false,
  nearExit: false,

  // Action queue
  pendingAction: null,
};

// ════════════════════════════════════════════════════════════
// 16. STAGE / GAME SETUP
// ════════════════════════════════════════════════════════════
function loadStage(idx) {
  const stages = G.data.stages;
  G.stageIndex = idx;
  G.stageData  = stages[Math.min(idx, stages.length-1)];
  G.stageCleared = false;
  G.nearExit = false;
  Particles.clear();

  // Generate map
  G.mapData = generateMap(idx * 17 + 42, G.stageData.biome);

  // Spawn player
  if (!G.player) {
    G.player = new Player(G.mapData.startX, G.mapData.startY);
  } else {
    G.player.x = G.mapData.startX;
    G.player.y = G.mapData.startY;
    if (G.stageData.specialReward && !G.player.elfReward) {
      // Elf reward
      G.player.damage = Math.floor(G.player.damage * 1.5);
      G.player.speed  = Math.floor(G.player.speed  * 1.2);
      G.player.maxHp  = 130;
      G.player.hp     = 130;
      G.player.elfReward = true;
      addNotif(G.data[G.lang].notif_reward);
      Audio.stageClear();
    }
    // Heal partially between stages
    G.player.hp = Math.min(G.player.maxHp, G.player.hp + 30);
  }
  G.player.alive = true;

  // Spawn enemies
  G.enemies = [];
  spawnStageEnemies();

  // Camera
  updateCamera();

  // Music
  Audio.startMusic(G.stageData.biome);

  // Entry dialogue
  if (G.stageData.entryDialogue && G.data.dialogue[G.stageData.entryDialogue]) {
    openDialogue(G.stageData.entryDialogue, null);
  }
}

function spawnStageEnemies() {
  const cfg = G.stageData;
  const rooms = G.mapData.rooms;
  const count = cfg.enemyCount;
  const types = cfg.enemies;

  for (let i = 0; i < count; i++) {
    const room = rooms[1 + (i % (rooms.length - 1))] || rooms[rooms.length-1];
    if (!room) continue;
    const ex = (room.x + 1 + Math.floor(Math.random() * (room.w-2))) * TS;
    const ey = (room.y + 1 + Math.floor(Math.random() * (room.h-2))) * TS;
    const typeKey = types[i % types.length];
    const eCfg = G.data.enemies[typeKey];
    if (!eCfg) continue;
    const e = new Enemy(ex, ey, typeKey, eCfg);
    // Scale boss HP for wave
    if (cfg.bossStage && typeKey === 'boss' && i === count - 1) {
      e.w = SS + 12; e.h = SS + 12; // visual only
    }
    G.enemies.push(e);
  }
}

function spawnArcadeWave() {
  G.enemies = [];
  G.arcadeWaveClear = false;
  const count = 4 + G.arcadeWave * 2;
  const types = ['goblin', 'guard', 'swamp_beast', 'ruin_wraith', 'shade'];
  const rooms = G.mapData.rooms;

  for (let i = 0; i < count; i++) {
    const room = rooms[1 + (i % (rooms.length-1))] || rooms[0];
    if (!room) continue;
    const ex = (room.x + 1 + Math.floor(Math.random()*(room.w-2))) * TS;
    const ey = (room.y + 1 + Math.floor(Math.random()*(room.h-2))) * TS;
    const typeKey = types[Math.floor(Math.random() * Math.min(2+G.arcadeWave, types.length))];
    const eCfg = G.data.enemies[typeKey];
    if (!eCfg) continue;
    const scaledCfg = { ...eCfg, hp: Math.floor(eCfg.hp * (1 + G.arcadeWave*0.2)), damage: Math.floor(eCfg.damage * (1 + G.arcadeWave*0.1)) };
    G.enemies.push(new Enemy(ex, ey, typeKey, scaledCfg));
  }
}

function updateCamera() {
  if (!G.player) return;
  const targetX = G.player.cx - W/2;
  const targetY = G.player.cy - H/2;
  G.cam.x = Math.max(0, Math.min(targetX, MAP_W*TS - W));
  G.cam.y = Math.max(0, Math.min(targetY, MAP_H*TS - H));
}

// ════════════════════════════════════════════════════════════
// 17. DIALOGUE SYSTEM
// ════════════════════════════════════════════════════════════
function openDialogue(key, cb) {
  const lines = G.data.dialogue[key]?.[G.lang];
  if (!lines || lines.length === 0) { if (cb) cb(); return; }

  G.dlg = {
    lines,
    index: 0,
    typeText: '',
    typeFull: lines[0].text,
    typeTimer: 0,
    typeSpeed: 32,  // chars per second
    cb,
  };
  G.prevState = G.state;
  G.state = S.DIALOGUE;
}

function updateDialogue(dt) {
  if (!G.dlg) return;
  const line = G.dlg.lines[G.dlg.index];
  if (!line) return;

  const full = line.text || '';
  if (G.dlg.typeText.length < full.length) {
    G.dlg.typeTimer += dt * 1000;
    const chars = Math.floor(G.dlg.typeTimer / (1000 / G.dlg.typeSpeed));
    if (chars > 0) {
      G.dlg.typeText = full.substring(0, Math.min(full.length, G.dlg.typeText.length + chars));
      G.dlg.typeTimer = 0;
    }
  }

  // Advance on click or space
  const advance = Input.mouse.justDown || (Input.keys[' '] && !G._spaceHeld);
  G._spaceHeld = Input.keys[' '];

  if (advance) {
    Audio.click();
    if (G.dlg.typeText.length < full.length) {
      // Skip to end of current line
      G.dlg.typeText = full;
    } else {
      G.dlg.index++;
      if (G.dlg.index >= G.dlg.lines.length) {
        // Done
        const cb = G.dlg.cb;
        G.dlg = null;
        G.state = G.prevState || S.PLAYING;
        if (cb) cb();
      } else {
        G.dlg.typeText = '';
        G.dlg.typeFull = G.dlg.lines[G.dlg.index].text;
        G.dlg.typeTimer = 0;
      }
    }
  }
}

// ════════════════════════════════════════════════════════════
// 18. COMBAT SYSTEM
// ════════════════════════════════════════════════════════════
function updateCombat(dt) {
  const p = G.player;

  // Player attack input
  if (Input.mouse.down && p.attackCooldown <= 0) {
    p.attack();
  }

  // Deal damage to enemies
  if (p.attackDuration > 0 && !p.attackDmgDealt) {
    const atkRange = p.facingRight
      ? { x: p.x + p.w - 4, y: p.y, w: 50, h: p.h }
      : { x: p.x - 46,      y: p.y, w: 50, h: p.h };

    for (const e of G.enemies) {
      if (!e.alive) continue;
      if (e.x < atkRange.x + atkRange.w && e.x+e.w > atkRange.x &&
          e.y < atkRange.y + atkRange.h && e.y+e.h > atkRange.y) {
        e.takeDamage(p.damage);
        // Knockback
        const kx = e.cx - p.cx;
        const ky = e.cy - p.cy;
        const kd = Math.hypot(kx, ky) || 1;
        e.knockVx = (kx/kd) * 220;
        e.knockVy = (ky/kd) * 220;
        Particles.spawn(e.cx, e.cy, '#e74c3c', 6);
        Audio.hit();

        if (!e.alive) {
          G.score += e.xp;
          Particles.spawn(e.cx, e.cy, '#f39c12', 10);
        }
        p.attackDmgDealt = true;
      }
    }
  }

  // Enemy attacks on player
  for (const e of G.enemies) {
    if (!e.alive) continue;
    if (e.overlaps(p)) {
      if (e.attackCooldown <= 0 && p.invincible <= 0) {
        p.takeDamage(e.damage);
        p.invincible = 700;
        e.attackCooldown = e.attackRate;
        Particles.spawn(p.cx, p.cy, '#e74c3c', 8);
        Audio.playerHit();
      } else if (e.attackCooldown <= 0) {
        e.attackCooldown = e.attackRate;
      }
    }
  }

  // Check player death
  if (!p.alive) {
    Audio.death();
    doTransition(() => {
      G.state = S.GAME_OVER;
    });
  }
}

// ════════════════════════════════════════════════════════════
// 19. UPDATE LOOP
// ════════════════════════════════════════════════════════════
function update(dt) {
  G.menuTime += dt;

  // Handle pending action
  if (G.pendingAction) {
    const action = G.pendingAction;
    G.pendingAction = null;
    handleAction(action);
    return;
  }

  // Transition
  if (G.transition.active) {
    G.transition.alpha += G.transition.dir * dt * 2.5;
    if (G.transition.dir === 1 && G.transition.alpha >= 1) {
      G.transition.alpha = 1;
      if (G.transition.cb) {
        G.transition.cb();
        G.transition.cb = null;
      }
      G.transition.dir = -1;
    } else if (G.transition.dir === -1 && G.transition.alpha <= 0) {
      G.transition.alpha = 0;
      G.transition.active = false;
    }
    return; // don't update game during transition
  }

  switch (G.state) {
    case S.MENU:     break; // menu handled in draw
    case S.SETTINGS: break;
    case S.DIALOGUE: updateDialogue(dt); break;
    case S.PLAYING:  updatePlaying(dt); break;
    case S.ARCADE:   updateArcade(dt); break;
    case S.GAME_OVER: break;
    case S.WIN:       break;
  }
}

function updatePlaying(dt) {
  const p = G.player;
  if (!p || !p.alive) return;

  p.update(dt, G.mapData.tiles);
  for (const e of G.enemies) e.update(dt, p, G.mapData.tiles);
  updateCombat(dt);
  Particles.update(dt);
  updateCamera();

  // Remove dead enemies
  G.enemies = G.enemies.filter(e => e.alive);

  // Check stage clear
  if (!G.stageCleared && G.enemies.length === 0) {
    G.stageCleared = true;
    addNotif(G.data[G.lang].notif_stage);
    Audio.stageClear();

    // Check for exit dialogue trigger
    if (G.stageData.exitDialogue && G.stageData.memoryFragment) {
      openDialogue(G.stageData.exitDialogue, () => {
        addNotif(G.data[G.lang].notif_fragment);
      });
    }
  }

  // Near exit tile
  const exitX = G.mapData.exitX;
  const exitY = G.mapData.exitY;
  const dist = Math.hypot(p.cx - exitX - TS/2, p.cy - exitY - TS/2);

  if (dist < 40 && G.stageCleared) {
    if (!G.nearExit) {
      G.nearExit = true;
      addNotif(G.data[G.lang].notif_exit);
    }
    if (Input.keys['e']) {
      advanceStage();
    }
  } else {
    G.nearExit = false;
  }

  // Lava damage
  const tx = Math.floor(p.cx / TS);
  const ty = Math.floor(p.cy / TS);
  if (tx >= 0 && ty >= 0 && tx < MAP_W && ty < MAP_H) {
    if (G.mapData.tiles[ty][tx] === T.LAVA && p.invincible <= 0) {
      p.takeDamage(5);
      p.invincible = 500;
    }
  }
}

function updateArcade(dt) {
  const p = G.player;
  if (!p || !p.alive) return;

  p.update(dt, G.mapData.tiles);
  for (const e of G.enemies) e.update(dt, p, G.mapData.tiles);
  updateCombat(dt);
  Particles.update(dt);
  updateCamera();

  G.enemies = G.enemies.filter(e => e.alive);

  if (G.enemies.length === 0 && !G.arcadeWaveClear) {
    G.arcadeWaveClear = true;
    G.arcadeWave++;
    G.score += G.arcadeWave * 50;
    addNotif(`Wave ${G.arcadeWave - 1} cleared! +${G.arcadeWave * 50}`);
    Audio.stageClear();

    // Short delay then next wave
    setTimeout(() => {
      if (G.state === S.ARCADE) spawnArcadeWave();
    }, 2000);
  }

  if (!p.alive) {
    Audio.death();
    doTransition(() => { G.state = S.GAME_OVER; });
  }
}

function advanceStage() {
  const nextIdx = G.stageIndex + 1;
  if (nextIdx >= G.data.stages.length) {
    // Final boss cleared — show win dialogue then win screen
    openDialogue('game_win', () => {
      doTransition(() => { G.state = S.WIN; });
    });
    return;
  }
  doTransition(() => {
    loadStage(nextIdx);
    G.state = S.PLAYING;
  });
}

function addNotif(text) {
  G.notifs.push({ text, timer: 3 });
  // Keep max 3
  if (G.notifs.length > 3) G.notifs.shift();
}

function doTransition(cb) {
  G.transition.active = true;
  G.transition.alpha = 0;
  G.transition.dir = 1;
  G.transition.cb = cb;
}

function handleAction(action) {
  switch(action) {
    case 'story':
      Audio.click();
      doTransition(() => {
        G.arcadeMode = false;
        G.stageIndex = 0;
        G.score = 0;
        G.player = null;
        G.enemies = [];
        G.notifs = [];
        loadStage(0);
        G.state = S.PLAYING;
      });
      break;

    case 'arcade':
      Audio.click();
      doTransition(() => {
        G.arcadeMode = true;
        G.arcadeWave = 1;
        G.score = 0;
        G.player = null;
        G.enemies = [];
        G.notifs = [];
        G.stageData = { biome:'city', enemies:['goblin','guard'], enemyCount:6, name:{en:'Arcade',ar:'أركيد'} };
        G.mapData = generateMap(999, 'city');
        G.player = new Player(G.mapData.startX, G.mapData.startY);
        spawnArcadeWave();
        updateCamera();
        Audio.startMusic('arcade');
        G.state = S.ARCADE;
      });
      break;

    case 'settings':
      Audio.click();
      G.state = S.SETTINGS;
      break;

    case 'menu':
      Audio.stopMusic();
      doTransition(() => {
        G.state = S.MENU;
        G.dlg = null;
        Audio.startMusic('menu');
      });
      break;

    case 'restart_story':
      doTransition(() => {
        G.score = 0;
        G.player = null;
        G.enemies = [];
        G.notifs = [];
        loadStage(G.stageIndex);
        G.state = S.PLAYING;
      });
      break;

    case 'restart_arcade':
      doTransition(() => {
        G.arcadeWave = 1;
        G.score = 0;
        G.player = new Player(G.mapData.startX, G.mapData.startY);
        G.notifs = [];
        spawnArcadeWave();
        updateCamera();
        G.state = S.ARCADE;
      });
      break;
  }
}

// ════════════════════════════════════════════════════════════
// 20. MAIN RENDER LOOP
// ════════════════════════════════════════════════════════════
function draw() {
  const ctx = G.ctx;
  ctx.clearRect(0, 0, W, H);

  switch (G.state) {
    case S.LOADING:
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, W, H);
      break;

    case S.MENU:
      drawMenu(ctx, G);
      break;

    case S.SETTINGS:
      drawSettings(ctx, G);
      break;

    case S.PLAYING:
    case S.DIALOGUE:
      drawGame(ctx, G);
      break;

    case S.ARCADE:
      drawGame(ctx, G);
      // Arcade wave counter overlay
      ctx.font = '7px "Press Start 2P"';
      ctx.fillStyle = '#c87941';
      ctx.textAlign = 'center';
      ctx.fillText(`WAVE ${G.arcadeWave} — ENEMIES: ${G.enemies.length}`, W/2, 52);
      break;

    case S.GAME_OVER:
      if (G.arcadeMode) drawArcadeOver(ctx, G);
      else drawGameOver(ctx, G);
      break;

    case S.WIN:
      drawWin(ctx, G);
      break;
  }

  drawTransition(ctx, G);
}

// ════════════════════════════════════════════════════════════
// 21. GAME LOOP
// ════════════════════════════════════════════════════════════
let lastTime = 0;

function loop(timestamp) {
  const dt = Math.min((timestamp - lastTime) / 1000, 0.05); // cap at 50ms
  lastTime = timestamp;

  Input.update();
  update(dt);
  draw();

  requestAnimationFrame(loop);
}

// ════════════════════════════════════════════════════════════
// 22. INITIALIZATION
// ════════════════════════════════════════════════════════════
async function init() {
  // Canvas setup
  G.canvas = document.getElementById('gameCanvas');
  G.ctx    = G.canvas.getContext('2d');
  G.ctx.imageSmoothingEnabled = false;

  // Input
  Input.init(G.canvas);

  // Audio
  Audio.init();
  Audio.setVolume(G.volume);

  // Load data.json
  const loadBar = document.getElementById('loadBar');
  try {
    loadBar.style.width = '30%';
    const res  = await fetch('data.json');
    loadBar.style.width = '70%';
    G.data = await res.json();
    loadBar.style.width = '100%';
  } catch(e) {
    console.error('Failed to load data.json:', e);
    G.data = { en:{title:'ASHEN BLADE'}, ar:{title:'سيف الرماد'}, dialogue:{}, stages:[], enemies:{} };
  }

  // Apply saved language
  document.documentElement.dir = G.lang === 'ar' ? 'rtl' : 'ltr';

  // Hide loading screen
  setTimeout(() => {
    const ls = document.getElementById('loading-screen');
    if (ls) ls.classList.add('hidden');

    // Start menu
    G.state = S.MENU;
    Audio.startMusic('menu');
  }, 600);

  // Start loop
  requestAnimationFrame(loop);
}

// Kick off when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
