import gsap from 'gsap';

export type PortraitData = { cols: number; rows: number; data: number[] };

const RAMP = ' .,:;-=+*#%@';
const GLYPHS = '01<>/\\{}[]()+-=*#%@$&?!';
const CELL_ASPECT = 0.5; // glyph width / cell height — must match the generator script

export function initPortrait(canvas: HTMLCanvasElement, d: PortraitData, reduced = false) {
  const ctx = canvas.getContext('2d')!;
  const { cols, rows, data } = d;
  const n = cols * rows;

  const revealAt = new Float32Array(n); // seconds after start() when a cell appears
  const heat = new Float32Array(n); // cursor influence, eased 0..1
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const dx = (x - cols / 2) / cols;
      const dy = (y - rows / 2) / rows;
      revealAt[y * cols + x] = Math.hypot(dx, dy) * 2.4 + Math.random() * 0.7;
    }
  }

  let cw = 8;
  let ch = 16;
  let dpr = 1;
  let color = '#000';
  let t0 = -1;
  let frame = 0;
  let visible = true;
  const mouse = { x: -999, y: -999 };

  const readColor = () => {
    color = getComputedStyle(document.documentElement).getPropertyValue('--fg').trim() || '#000';
  };
  readColor();
  new MutationObserver(readColor).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });

  const resize = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    const w = canvas.clientWidth;
    cw = w / cols;
    ch = cw / CELL_ASPECT;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(ch * rows * dpr);
    canvas.style.height = `${ch * rows}px`;
  };
  resize();
  new ResizeObserver(resize).observe(canvas);

  addEventListener(
    'pointermove',
    (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = ((e.clientX - r.left) / r.width) * cols;
      mouse.y = ((e.clientY - r.top) / r.height) * rows;
    },
    { passive: true },
  );
  document.addEventListener('pointerleave', () => {
    mouse.x = mouse.y = -999;
  });
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(canvas);

  const draw = () => {
    if (!visible || t0 < 0) return;
    frame++;
    const t = (performance.now() - t0) / 1000;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, canvas.clientWidth, ch * rows);
    ctx.fillStyle = color;
    ctx.font = `500 ${cw / 0.55}px "JetBrains Mono", monospace`;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    const R = 7;

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const i = y * cols + x;
        let v = Math.pow(data[i] / 255, 0.85); // lift mid-tones so the face reads
        const age = t - revealAt[i];
        if (age < 0 && !reduced) continue;

        // cursor heat (x is scaled so the influence area is round on screen)
        const dm = Math.hypot((x - mouse.x) * CELL_ASPECT * 2, y - mouse.y) / R;
        const target = dm < 1 ? 1 - dm : 0;
        heat[i] += (target - heat[i]) * (target > heat[i] ? 0.35 : 0.06);
        const h = heat[i];

        let glyph: string;
        if (!reduced && age < 0.45) {
          // decoding in: noisy glyph that settles
          glyph = GLYPHS[(Math.random() * GLYPHS.length) | 0];
          v = Math.max(v, 0.25);
        } else if (h > 0.04) {
          // disturbed by the cursor: scrambles, brightens, thins out
          if ((frame + i) % 3 === 0) glyph = GLYPHS[(Math.random() * GLYPHS.length) | 0];
          else glyph = RAMP[Math.min(RAMP.length - 1, (v * RAMP.length) | 0)];
          v = Math.min(1, v * (1 - h * 0.5) + h * 0.55);
        } else {
          // idle: slow breathing shimmer
          v = Math.max(0, Math.min(1, v + Math.sin(t * 1.4 + x * 0.35 + y * 0.5) * 0.045));
          glyph = RAMP[Math.min(RAMP.length - 1, (v * RAMP.length) | 0)];
        }
        if (glyph === ' ' || v < 0.05) continue;
        ctx.globalAlpha = 0.5 + v * 0.5;
        ctx.fillText(glyph, x * cw + cw / 2, y * ch + ch / 2);
      }
    }
    ctx.globalAlpha = 1;
  };
  gsap.ticker.add(draw);

  return {
    /** Begin the reveal animation. */
    async start() {
      try {
        await document.fonts.load('12px "JetBrains Mono"');
      } catch {
        /* fall back to the system monospace font */
      }
      t0 = performance.now();
    },
  };
}
