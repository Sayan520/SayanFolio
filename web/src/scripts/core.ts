import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './transition';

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
