import gsap from 'gsap';
import { reduced } from './reveal';
import { blip, chime } from './sound';
import { initWin } from './lab-win';

// Same board and rules as the original Snakes & Ladders (frontend/scripts/script.js).
type Obstacle = { type: 'snake' | 'ladder'; start: number; end: number };
const OBSTACLES: Obstacle[] = [
  { type: 'snake', start: 97, end: 78 },
  { type: 'snake', start: 95, end: 56 },
  { type: 'snake', start: 88, end: 24 },
  { type: 'snake', start: 62, end: 18 },
  { type: 'snake', start: 48, end: 26 },
  { type: 'snake', start: 36, end: 6 },
  { type: 'snake', start: 32, end: 10 },
  { type: 'ladder', start: 1, end: 38 },
  { type: 'ladder', start: 4, end: 14 },
  { type: 'ladder', start: 8, end: 30 },
  { type: 'ladder', start: 21, end: 42 },
  { type: 'ladder', start: 28, end: 76 },
  { type: 'ladder', start: 50, end: 67 },
  { type: 'ladder', start: 71, end: 92 },
  { type: 'ladder', start: 80, end: 99 },
];

const STEP_MS = 280; // time per square while walking
const PIPS: Record<number, number[]> = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };

/** Centre of square n (1–100) in board units, origin top-left, boustrophedon numbering. */
const squareCenter = (n: number) => {
  const i = n - 1;
  const row = Math.floor(i / 10);
  const c = i % 10;
  const col = row % 2 === 0 ? c : 9 - c;
  return { x: col + 0.5, y: 9.5 - row };
};

type Player = { id: string; bot: boolean; current: number; target: number; x: number; y: number; lift: number; pop: number };

// ---- shared path maths (board units: 1 = one square) ----
function pathPoint(o: Obstacle, t: number) {
  const a = squareCenter(o.start), b = squareCenter(o.end);
  const dx = b.x - a.x, dy = b.y - a.y;
  const len = Math.hypot(dx, dy);
  const nx = -dy / len, ny = dx / len;
  const w = o.type === 'snake' ? Math.sin(t * Math.PI * 3.5) * 0.17 * (1 - t * 0.55) : 0;
  return { x: a.x + dx * t + nx * w, y: a.y + dy * t + ny * w };
}
const obstacleLen = (o: Obstacle) => {
  const a = squareCenter(o.start), b = squareCenter(o.end);
  return Math.hypot(b.x - a.x, b.y - a.y);
};

type Spark = { x: number; y: number; vx: number; vy: number; life: number; max: number; c: number; s: number };
type Ripple = { x: number; y: number; t: number };
type Flash = { o: Obstacle; a: number; t: number };

export function initGame() {
  const canvas = document.getElementById('board') as HTMLCanvasElement;
  const ctx = canvas.getContext('2d')!;
  const diceBtn = document.getElementById('dice') as HTMLButtonElement;
  const pips = [...diceBtn.querySelectorAll('i')];
  const resetBtn = document.getElementById('reset') as HTMLButtonElement;
  const turnEl = document.getElementById('turn')!;
  const msgEl = document.getElementById('msg')!;

  const you: Player = { id: 'You', bot: false, current: 0, target: 0, x: 0, y: 0, lift: 0, pop: 1 };
  const bot: Player = { id: 'AutoBot', bot: true, current: 0, target: 0, x: 0, y: 0, lift: 0, pop: 1 };
  let active = you;
  let locked = false;
  let over = false;
  let walkTimer = 0;

  // ---------- effects state ----------
  let sparks: Spark[] = [];
  let ripples: Ripple[] = [];
  let flashes: Flash[] = [];
  let dirty = false;
  const winUI = initWin({ onAgain: () => reset() });

  const css = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

  // ---------- drawing ----------
  function drawObstacle(o: Obstacle, cell: number, fg: string, bg: string) {
    const a = squareCenter(o.start);
    const b = squareCenter(o.end);
    const ax = a.x * cell, ay = a.y * cell, bx = b.x * cell, by = b.y * cell;
    const len = Math.hypot(bx - ax, by - ay);
    const ux = (bx - ax) / len, uy = (by - ay) / len; // along
    const nx = -uy, ny = ux; // perpendicular
    ctx.strokeStyle = fg;
    ctx.fillStyle = fg;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (o.type === 'ladder') {
      const off = cell * 0.09;
      ctx.lineWidth = Math.max(1.5, cell * 0.03);
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(ax + nx * off * s, ay + ny * off * s);
        ctx.lineTo(bx + nx * off * s, by + ny * off * s);
        ctx.stroke();
      }
      const rungs = Math.max(2, Math.floor(len / (cell * 0.3)));
      for (let k = 1; k < rungs; k++) {
        const t = k / rungs;
        const px = ax + (bx - ax) * t, py = ay + (by - ay) * t;
        ctx.beginPath();
        ctx.moveTo(px - nx * off, py - ny * off);
        ctx.lineTo(px + nx * off, py + ny * off);
        ctx.stroke();
      }
    } else {
      // snake: wavy body from head (start) to tail (end)
      const amp = cell * 0.17;
      ctx.lineWidth = Math.max(2.5, cell * 0.075);
      ctx.beginPath();
      const N = 48;
      for (let k = 0; k <= N; k++) {
        const t = k / N;
        const w = Math.sin(t * Math.PI * 3.5) * amp * (1 - t * 0.55);
        const px = ax + (bx - ax) * t + nx * w;
        const py = ay + (by - ay) * t + ny * w;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(ax, ay, cell * 0.12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = bg; // eyes
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.arc(ax + nx * cell * 0.045 * s, ay + ny * cell * 0.045 * s, cell * 0.022, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function draw() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const w = canvas.clientWidth;
    if (!w) return;
    if (canvas.width !== Math.round(w * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(w * dpr);
    }
    const cell = w / 10;
    const fg = css('--fg'), bg = css('--bg'), line = css('--line'), muted = css('--muted');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, w);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, w);

    // grid
    ctx.strokeStyle = line;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 1; i < 10; i++) {
      ctx.moveTo(i * cell, 0); ctx.lineTo(i * cell, w);
      ctx.moveTo(0, i * cell); ctx.lineTo(w, i * cell);
    }
    ctx.stroke();

    // square numbers
    ctx.fillStyle = muted;
    ctx.font = `${Math.max(9, cell * 0.17)}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    for (let n = 1; n <= 100; n++) {
      const c = squareCenter(n);
      ctx.fillText(String(n), (c.x - 0.5) * cell + 5, (c.y - 0.5) * cell + 4);
    }

    // ladders first, snakes on top
    OBSTACLES.filter((o) => o.type === 'ladder').forEach((o) => drawObstacle(o, cell, fg, bg));
    OBSTACLES.filter((o) => o.type === 'snake').forEach((o) => drawObstacle(o, cell, fg, bg));

    // glowing highlight on a tapped / used ladder or snake, with a bead running along it
    const accent = css('--accent');
    for (const f of flashes) {
      ctx.save();
      ctx.globalAlpha = f.a;
      ctx.strokeStyle = accent;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (const [wd, al] of [[cell * 0.2, 0.18], [cell * 0.09, 0.45]] as const) {
        ctx.lineWidth = wd;
        ctx.globalAlpha = f.a * al;
        ctx.beginPath();
        for (let k = 0; k <= 40; k++) {
          const pt = pathPoint(f.o, k / 40);
          if (k === 0) ctx.moveTo(pt.x * cell, pt.y * cell);
          else ctx.lineTo(pt.x * cell, pt.y * cell);
        }
        ctx.stroke();
      }
      const bead = pathPoint(f.o, f.t);
      ctx.globalAlpha = f.a;
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(bead.x * cell, bead.y * cell, cell * 0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // landing ripples
    for (const r of ripples) {
      ctx.save();
      ctx.globalAlpha = (1 - r.t) * 0.8;
      ctx.strokeStyle = accent;
      ctx.lineWidth = Math.max(1.5, cell * 0.03);
      ctx.beginPath();
      ctx.arc(r.x * cell, r.y * cell, cell * (0.18 + r.t * 0.55), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // tokens (nudged apart when sharing a square)
    const shared = you.current > 0 && bot.current > 0 && Math.hypot(you.x - bot.x, you.y - bot.y) < 0.05;
    const token = (p: Player, dx: number) => {
      if (p.current <= 0 && p.x === 0) return;
      const r = cell * 0.24 * p.pop;
      const x = (p.x + dx) * cell, y = p.y * cell - p.lift * cell * 0.3;
      // ground shadow shrinks while the token is in the air
      ctx.save();
      ctx.globalAlpha = 0.22 * (1 - p.lift * 0.6);
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.ellipse(x, p.y * cell + cell * 0.2, r * (1 - p.lift * 0.3), r * 0.28, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = p.bot ? bg : fg;
      ctx.fill();
      ctx.lineWidth = Math.max(2, cell * 0.045);
      ctx.strokeStyle = fg;
      ctx.stroke();
      if (p.bot) {
        ctx.beginPath();
        ctx.arc(x, y, r * 0.3, 0, Math.PI * 2);
        ctx.fillStyle = fg;
        ctx.fill();
      }
    };
    token(you, shared ? -0.14 : 0);
    token(bot, shared ? 0.14 : 0);

    // sparkle particles
    const pal = [css('--spark-1'), css('--spark-2'), css('--spark-3'), css('--spark-4')];
    for (const sp of sparks) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, sp.life / sp.max);
      ctx.fillStyle = pal[sp.c % 4];
      ctx.translate(sp.x * cell, sp.y * cell);
      ctx.rotate(sp.life * 6);
      const r = cell * sp.s;
      ctx.beginPath(); // four-point star
      for (let k = 0; k < 8; k++) {
        const rad = k % 2 === 0 ? r : r * 0.32;
        const ang = (k * Math.PI) / 4;
        ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    dirty = false;
  }

  // ---------- effects ----------
  function burst(x: number, y: number, n: number, power = 1.6, up = false) {
    if (reduced) return;
    for (let i = 0; i < n; i++) {
      const a = up ? -Math.PI / 2 + (Math.random() - 0.5) * 2.2 : Math.random() * Math.PI * 2;
      const v = (0.4 + Math.random()) * power;
      sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.7 + Math.random() * 0.5, max: 1.2, c: Math.floor(Math.random() * 4), s: 0.05 + Math.random() * 0.06 });
    }
  }
  function ripple(x: number, y: number) {
    if (reduced) return;
    const r: Ripple = { x, y, t: 0 };
    ripples.push(r);
    gsap.to(r, { t: 1, duration: 0.55, ease: 'power2.out', onComplete: () => (ripples = ripples.filter((q) => q !== r)) });
  }
  function glow(o: Obstacle, hold = 0.5) {
    const f: Flash = { o, a: 1, t: 0 };
    flashes.push(f);
    if (reduced) {
      draw();
      gsap.delayedCall(0.8, () => { flashes = flashes.filter((q) => q !== f); draw(); });
      return;
    }
    gsap.to(f, { t: 1, duration: 0.9, ease: 'power1.inOut' });
    gsap.to(f, { a: 0, duration: 0.5, delay: 0.55 + hold, onComplete: () => (flashes = flashes.filter((q) => q !== f)) });
  }
  gsap.ticker.add(() => {
    const dt = Math.min(0.05, gsap.ticker.deltaRatio(60) / 60);
    if (sparks.length) {
      for (const sp of sparks) {
        sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.vy += 2.4 * dt; sp.life -= dt;
      }
      sparks = sparks.filter((sp) => sp.life > 0);
    }
    if (dirty || sparks.length || ripples.length || flashes.length) draw();
  });

  // Tap a ladder or snake on the board to light it up.
  canvas.addEventListener('click', (e) => {
    const r = canvas.getBoundingClientRect();
    const bx = ((e.clientX - r.left) / r.width) * 10;
    const by = ((e.clientY - r.top) / r.height) * 10;
    let best: Obstacle | null = null, bestD = 0.3, hx = 0, hy = 0;
    for (const o of OBSTACLES) {
      for (let k = 0; k <= 40; k++) {
        const pt = pathPoint(o, k / 40);
        const d = Math.hypot(pt.x - bx, pt.y - by);
        if (d < bestD) { bestD = d; best = o; hx = pt.x; hy = pt.y; }
      }
    }
    if (!best) return;
    glow(best);
    burst(hx, hy, 10, 1.2);
    const notes = best.type === 'ladder' ? [520, 660, 880] : [660, 440, 280];
    notes.forEach((f, k) => window.setTimeout(() => blip(f, 0.08, 'triangle', 1), k * 90));
  });

  // ---------- UI helpers ----------
  const setMsg = (t: string) => {
    msgEl.textContent = t;
    if (!reduced) gsap.fromTo(msgEl, { opacity: 0.15 }, { opacity: 1, duration: 0.35 });
  };
  const setLocked = (v: boolean) => {
    locked = v;
    diceBtn.disabled = v || active.bot || over;
    diceBtn.classList.toggle('ready', !diceBtn.disabled);
  };
  const showDice = (n: number) => {
    pips.forEach((p, i) => p.classList.toggle('on', !!n && PIPS[n].includes(i)));
    diceBtn.dataset.v = n ? String(n) : '';
  };

  // ---------- game flow ----------
  function roll() {
    if (locked || over) return;
    setLocked(true);
    setMsg(active.bot ? 'Auto rolling…' : 'Rolling…');
    let count = 0;
    const max = 10 + Math.floor(Math.random() * 7);
    if (!reduced) {
      // dice tumbles through the air, bounces, then settles with a pop
      const total = (max + 1) * 0.085;
      gsap.killTweensOf(diceBtn);
      gsap.set(diceBtn, { rotation: 0, scale: 1, y: 0 });
      gsap.to(diceBtn, { rotation: Math.random() < 0.5 ? 720 : -720, duration: total, ease: 'power3.out', onComplete: () => gsap.set(diceBtn, { rotation: 0 }) });
      gsap.to(diceBtn, { y: -24, duration: total / 6, yoyo: true, repeat: 3, ease: 'power1.out', onComplete: () => gsap.set(diceBtn, { y: 0 }) });
      gsap.fromTo(diceBtn, { scale: 1 }, { scale: 1.16, duration: 0.18, delay: total, yoyo: true, repeat: 1, ease: 'power2.out' });
    }
    const t = window.setInterval(() => {
      const v = 1 + Math.floor(Math.random() * 6);
      showDice(v);
      blip(260 + v * 80, 0.025, 'square', 0.7);
      if (count++ >= max) {
        clearInterval(t);
        setMsg(`${active.id} rolled a ${v} — moving…`);
        active.target += v;
        walkTimer = window.setInterval(step, STEP_MS);
      }
    }, 85);
  }

  function step() {
    const idx = active.current++; // square index we are entering (0-based)
    const p = squareCenter(idx + 1);
    const hop = (STEP_MS / 1000) * 0.78;
    if (reduced) {
      active.x = p.x;
      active.y = p.y;
      draw();
    } else if (idx === 0) {
      // first move: the token pops onto square 1
      active.x = p.x;
      active.y = p.y;
      gsap.fromTo(active, { pop: 0 }, { pop: 1, duration: 0.45, ease: 'back.out(2.4)', onUpdate: () => (dirty = true) });
      ripple(p.x, p.y);
    } else {
      // hop from square to square with an arc and a little ripple on landing
      gsap.to(active, { x: p.x, y: p.y, duration: hop, ease: 'power1.inOut', onUpdate: () => (dirty = true) });
      gsap.fromTo(active, { lift: 0 }, { lift: 1, duration: hop / 2, yoyo: true, repeat: 1, ease: 'power2.out', onUpdate: () => (dirty = true) });
      gsap.delayedCall(hop, () => ripple(p.x, p.y));
    }
    blip(420 + (idx % 10) * 35, 0.04, 'triangle');

    if (idx === 99) {
      clearInterval(walkTimer);
      win();
      return;
    }
    if (active.current >= active.target) {
      clearInterval(walkTimer);
      const ob = OBSTACLES.find((o) => o.start === active.target);
      if (ob) {
        active.target = ob.end;
        const ladder = ob.type === 'ladder';
        setMsg(ladder ? 'Ladder! Climbing…' : 'Snake! Sliding down…');
        const notes = ladder ? [520, 660, 880] : [660, 440, 280];
        notes.forEach((f, k) => window.setTimeout(() => blip(f, 0.1, 'triangle', 1.3), k * 110));
        const e = squareCenter(ob.end);
        const finish = () => {
          active.current = active.target;
          active.lift = 0;
          ripple(e.x, e.y);
          burst(e.x, e.y, ladder ? 22 : 12, 1.8, ladder);
          draw();
          endTurn();
        };
        if (reduced) {
          active.x = e.x;
          active.y = e.y;
          glow(ob);
          finish();
        } else {
          const start = squareCenter(ob.start);
          if (!ladder) gsap.fromTo(canvas, { x: -7 }, { x: 0, duration: 0.7, delay: 0.3, ease: 'elastic.out(1, 0.25)' }); // the bite
          const prog = { v: 0 };
          const rungs = Math.max(4, Math.round(obstacleLen(ob) / 0.32));
          gsap.delayedCall(0.3, () => {
            glow(ob, 0.3);
            burst(start.x, start.y, 8, 1.2);
          });
          gsap.to(prog, {
            v: 1,
            duration: ladder ? 0.35 + rungs * 0.07 : 1.1,
            delay: 0.45,
            ease: ladder ? `steps(${rungs})` : 'power2.in',
            onUpdate: () => {
              const pt = pathPoint(ob, prog.v);
              active.x = pt.x;
              active.y = pt.y;
              if (ladder) burst(pt.x, pt.y + 0.1, 1, 0.5);
              else if (Math.random() < 0.5) burst(pt.x, pt.y, 1, 0.6);
              dirty = true;
            },
            onComplete: finish,
          });
        }
      } else {
        endTurn();
      }
    }
  }

  function endTurn() {
    active = active === you ? bot : you;
    turnEl.textContent = active.id;
    if (!reduced) gsap.fromTo(turnEl, { y: -10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, ease: 'power2.out' });
    setLocked(false);
    if (active.bot) {
      setMsg('AutoBot is up…');
      window.setTimeout(roll, 700);
    } else {
      setMsg('Your turn — click the dice');
    }
  }

  function win() {
    over = true;
    setLocked(false);
    turnEl.textContent = active.id;
    setMsg(`${active.id} won the game!`);
    resetBtn.hidden = false;
    chime();
    [523, 659, 784, 1046, 1318].forEach((f, k) => window.setTimeout(() => blip(f, 0.16, 'triangle', 1.4), 250 + k * 120));
    window.setTimeout(() => winUI.show(active.bot ? 'bot' : 'you'), 450);
  }

  function reset() {
    winUI.hide();
    sparks = [];
    ripples = [];
    flashes = [];
    for (const p of [you, bot]) Object.assign(p, { current: 0, target: 0, x: 0, y: 0, lift: 0, pop: 1 });
    active = you;
    over = false;
    turnEl.textContent = you.id;
    setMsg('Click the dice to play');
    showDice(0);
    resetBtn.hidden = true;
    setLocked(false);
    draw();
  }

  diceBtn.addEventListener('click', roll);
  resetBtn.addEventListener('click', reset);
  new ResizeObserver(draw).observe(canvas);
  new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  document.fonts?.ready.then(draw);

  reset();
}
