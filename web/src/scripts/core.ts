import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './transition';
import { blip, isSoundOn, setSound } from './sound';

gsap.registerPlugin(ScrollTrigger);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Smooth scroll, driven by GSAP's ticker so ScrollTrigger stays in sync
if (!reduced) {
  const lenis = new Lenis({ lerp: 0.1 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

// Custom cursor
const cursor = document.getElementById('cursor');
if (cursor && matchMedia('(pointer: fine)').matches) {
  document.body.classList.add('has-cursor');
  const x = gsap.quickTo(cursor, 'x', { duration: 0.25, ease: 'power3' });
  const y = gsap.quickTo(cursor, 'y', { duration: 0.25, ease: 'power3' });
  addEventListener('mousemove', (e) => { x(e.clientX); y(e.clientY); });
  const label = document.getElementById('cursor-label')!;
  document.addEventListener('mouseover', (e) => {
    const t = (e.target as HTMLElement).closest<HTMLElement>('[data-cursor]');
    label.textContent = t?.dataset.cursor ?? '';
    label.style.opacity = t ? '1' : '0';
  });
}

// Theme toggle (persisted)
const root = document.documentElement;
const saved = localStorage.getItem('theme');
if (saved) root.dataset.theme = saved;
document.getElementById('theme-toggle')?.addEventListener('click', () => {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  root.dataset.theme = next;
  localStorage.setItem('theme', next);
});

// Sound toggle + subtle UI ticks (off by default)
const soundBtn = document.getElementById('sound-toggle');
const paintSound = () => {
  if (!soundBtn) return;
  const v = isSoundOn();
  soundBtn.textContent = `Sound: ${v ? 'On' : 'Off'}`;
  soundBtn.setAttribute('aria-pressed', String(v));
};
paintSound();
soundBtn?.addEventListener('click', () => {
  setSound(!isSoundOn());
  paintSound();
});
let lastHover: Element | null = null;
document.addEventListener('mouseover', (e) => {
  const t = (e.target as HTMLElement).closest('a, button, .row');
  if (t && t !== lastHover) blip(1500, 0.018, 'square', 0.6);
  lastHover = t;
});
document.addEventListener('click', (e) => {
  if ((e.target as HTMLElement).closest('a, button')) blip(620, 0.05);
});

// Compact menu on small screens
const nav = document.getElementById('nav');
const menuBtn = document.getElementById('menu-toggle');
menuBtn?.addEventListener('click', () => {
  const open = nav!.classList.toggle('open');
  menuBtn.setAttribute('aria-expanded', String(open));
  menuBtn.textContent = open ? 'Close' : 'Menu';
});
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && nav?.classList.contains('open')) menuBtn?.click();
});
