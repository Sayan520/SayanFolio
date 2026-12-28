import gsap from 'gsap';
import { sweep } from './sound';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const GLYPHS = '01<>/\\{}[]()+-=*#%@$&?!._:;';
const CW = 14; // cell width  (px)
const CH = 22; // cell height (px)

let canvas: HTMLCanvasElement | null = null;
let ctx: CanvasRenderingContext2D;
let cols = 0, rows = 0, noise = new Float32Array(0), maxDist = 0;
let colors = { bg: '#fff', fg: '#000' };

function setup() {
  if (canvas) return;
  canvas = document.createElement('canvas');
  Object.assign(canvas.style, { position: 'fixed', inset: '0', width: '100%', height: '100%', zIndex: '300', pointerEvents: 'none' });
  canvas.setAttribute('aria-hidden', 'true');
  document.body.append(canvas);
  ctx = canvas.getContext('2d')!;
  resize();
  addEventListener('resize', resize);
}

function resize() {
  if (!canvas) return;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  canvas.width = innerWidth * dpr;
  canvas.height = innerHeight * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  cols = Math.ceil(innerWidth / CW);
  rows = Math.ceil(innerHeight / CH);
  noise = Float32Array.from({ length: cols * rows }, () => Math.random());
  maxDist = Math.hypot(innerWidth, innerHeight);
}

function readColors() {
  const cs = getComputedStyle(document.documentElement);
  colors = { bg: cs.getPropertyValue('--bg').trim() || '#fff', fg: cs.getPropertyValue('--fg').trim() || '#000' };
}

/** Draw cells whose (noisy) distance from (cx, cy) is inside `radius`. */
function paint(radius: number, cx: number, cy: number) {
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  ctx.font = `${CH * 0.7}px "JetBrains Mono", monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const i = y * cols + x;
      const px = x * CW + CW / 2;
      const py = y * CH + CH / 2;
      const edge = radius - (Math.hypot(px - cx, py - cy) + noise[i] * 160);
      if (edge < 0) continue;
      ctx.fillStyle = colors.bg;
      ctx.fillRect(x * CW, y * CH, CW + 0.5, CH + 0.5);
      // glyphs are dense at the advancing frontier and sparse deeper inside
      const p = edge < 140 ? 0.9 : 0.12;
      if (noise[(i * 7) % noise.length] < p) {
        ctx.fillStyle = colors.fg;
        ctx.globalAlpha = edge < 140 ? 1 : 0.5;
        ctx.fillText(GLYPHS[(Math.random() * GLYPHS.length) | 0], px, py);
        ctx.globalAlpha = 1;
      }
    }
  }
}

const FULL = () => maxDist + 200; // radius that covers the whole screen

function leave(href: string, cx: number, cy: number) {
  setup();
  readColors();
  sweep(0.75);
  try {
    sessionStorage.setItem('tx', `${cx},${cy}`);
  } catch {
    /* private mode: transition just won't play on arrival */
  }
  const o = { r: 0 };
  gsap.to(o, {
    r: FULL(),
    duration: 0.75,
    ease: 'power2.in',
    onUpdate: () => paint(o.r, cx, cy),
    onComplete: () => {
      paint(FULL(), cx, cy);
      location.href = href;
    },
  });
}

function arrive() {
  const html = document.documentElement;
  let saved: string | null = null;
  try {
    saved = sessionStorage.getItem('tx');
    sessionStorage.removeItem('tx');
  } catch {
    /* ignore */
  }
  if (!saved || reduced) {
    html.classList.remove('tx-in');
    return;
  }
  const [cx, cy] = saved.split(',').map(Number);
  setup();
  readColors();
  paint(FULL(), cx, cy); // start fully covered…
  html.classList.remove('tx-in'); // …then drop the CSS veil; the canvas now covers the page
  const o = { r: FULL() };
  gsap.to(o, {
    r: 0,
    duration: 0.9,
    delay: 0.05,
    ease: 'power2.out',
    onUpdate: () => paint(o.r, cx, cy),
    onComplete: () => ctx.clearRect(0, 0, innerWidth, innerHeight),
  });
}

arrive();

// bfcache: coming back with the Back button shows the page as we left it (covered) — clear it
addEventListener('pageshow', (e) => {
  if (e.persisted && canvas) ctx.clearRect(0, 0, innerWidth, innerHeight);
});

if (!reduced) {
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href]');
    if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin) return;
    if (url.pathname === location.pathname) return; // same page / hash links
    e.preventDefault();
    leave(url.href, e.clientX || innerWidth / 2, e.clientY || innerHeight / 2);
  });
}
