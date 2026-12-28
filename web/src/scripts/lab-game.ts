import gsap from 'gsap';
import { reduced } from './reveal';
import { blip, chime } from './sound';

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

type Player = { id: string; bot: boolean; current: number; target: number; x: number; y: number };

export function initGame() {
  const canvas = document.getElementById('board') as HTMLCanvasElement;
  const ctx = canvas.getContext('2d')!;
  const diceBtn = document.getElementById('dice') as HTMLButtonElement;
  const pips = [...diceBtn.querySelectorAll('i')];
  const resetBtn = document.getElementById('reset') as HTMLButtonElement;
  const turnEl = document.getElementById('turn')!;
  const msgEl = document.getElementById('msg')!;

  const you: Player = { id: 'You', bot: false, current: 0, target: 0, x: 0, y: 0 };
  const bot: Player = { id: 'AutoBot', bot: true, current: 0, target: 0, x: 0, y: 0 };
  let active = you;
  let locked = false;
  let over = false;
  let walkTimer = 0;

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

    // tokens (nudged apart when sharing a square)
    const shared = you.current > 0 && bot.current > 0 && Math.hypot(you.x - bot.x, you.y - bot.y) < 0.05;
    const token = (p: Player, dx: number) => {
      if (p.current <= 0 && p.x === 0) return;
      const x = (p.x + dx) * cell, y = p.y * cell, r = cell * 0.24;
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
  }

  // ---------- UI helpers ----------
  const setMsg = (t: string) => (msgEl.textContent = t);
  const setLocked = (v: boolean) => {
    locked = v;
    diceBtn.disabled = v || active.bot || over;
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
    active.x = p.x;
    active.y = p.y;
    draw();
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
        const e = squareCenter(ob.end);
        setMsg(ob.type === 'ladder' ? 'Ladder! Climbing…' : 'Snake! Sliding down…');
        const notes = ob.type === 'ladder' ? [520, 660, 880] : [660, 440, 280];
        notes.forEach((f, k) => window.setTimeout(() => blip(f, 0.1, 'triangle', 1.3), k * 110));
        gsap.to(active, {
          x: e.x,
          y: e.y,
          duration: reduced ? 0 : 1,
          delay: 0.25,
          onUpdate: draw,
          onComplete: () => {
            active.current = active.target;
            draw();
            endTurn();
          },
        });
      } else {
        endTurn();
      }
    }
  }

  function endTurn() {
    active = active === you ? bot : you;
    turnEl.textContent = active.id;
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
  }

  function reset() {
    for (const p of [you, bot]) Object.assign(p, { current: 0, target: 0, x: 0, y: 0 });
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
