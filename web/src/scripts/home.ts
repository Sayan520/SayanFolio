import gsap from 'gsap';
import { scramble } from './scramble';
import { initPortrait } from './ascii-portrait';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import portrait from '../data/portrait.json';
import { scrambleIn, rowsIn } from './reveal';
import { initPreview } from './preview';

gsap.registerPlugin(ScrollTrigger);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const booted = document.documentElement.classList.contains('booted');

const canvas = document.getElementById('portrait') as HTMLCanvasElement | null;
const hero = canvas ? initPortrait(canvas, portrait, reduced) : null;

function reveal() {
  hero?.start();
  const els = [...document.querySelectorAll<HTMLElement>('[data-scramble]')];
  gsap.fromTo(
    '.hero-fade',
    { autoAlpha: 0, y: 12 },
    { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.12, delay: reduced ? 0 : 0.8, ease: 'power2.out' },
  );
  els.forEach((el, i) => scramble(el, undefined, { delay: i * 0.18, duration: 1.0, reduced }));
}

function boot() {
  const loader = document.getElementById('loader');
  if (!loader || booted || reduced) {
    loader?.remove();
    reveal();
    return;
  }

  const lines = [...loader.querySelectorAll<HTMLElement>('.boot-line')];
  const step = 0.28;
  const tl = gsap.timeline();
  lines.forEach((l, i) => tl.set(l, { autoAlpha: 1 }, i * step));
  tl.to('.boot-bar > i', { scaleX: 1, duration: lines.length * step, ease: 'none' }, 0);
  tl.to(loader, {
    autoAlpha: 0,
    duration: 0.5,
    delay: 0.35,
    onStart: () => {
      sessionStorage.setItem('booted', '1');
      reveal();
    },
  });
  tl.add(() => loader.remove());
}

/** Endless tools ticker; scrolling speeds it up (and reverses it when scrolling up). */
function marquee() {
  const rows = [...document.querySelectorAll<HTMLElement>('.chip-row')];
  if (!rows.length || reduced) return;
  const items = rows.map((row) => {
    const track = row.querySelector('.chip-track')!;
    const left = row.dataset.dir !== 'right';
    // one loop = half the track (two identical sets); the second row runs the other way
    const tween = left
      ? gsap.to(track, { xPercent: -50, ease: 'none', duration: 45, repeat: -1 })
      : gsap.fromTo(track, { xPercent: -50 }, { xPercent: 0, ease: 'none', duration: 45, repeat: -1 });
    const state = { tween, hover: false };
    // pause the row you are pointing at
    row.addEventListener('mouseenter', () => {
      state.hover = true;
      gsap.to(tween, { timeScale: 0, duration: 0.4, overwrite: true });
    });
    row.addEventListener('mouseleave', () => {
      state.hover = false;
      gsap.to(tween, { timeScale: 1, duration: 0.6, overwrite: true });
    });
    return state;
  });
  let settle = 0;
  ScrollTrigger.create({
    onUpdate: (self) => {
      const v = self.getVelocity();
      const dir = v < 0 ? -1 : 1;
      const live = items.filter((i) => !i.hover);
      live.forEach((i) => gsap.to(i.tween, { timeScale: dir * (1 + Math.min(Math.abs(v) / 350, 8)), duration: 0.2, overwrite: true }));
      clearTimeout(settle);
      settle = window.setTimeout(() => live.forEach((i) => !i.hover && gsap.to(i.tween, { timeScale: 1, duration: 1.2, overwrite: true })), 120);
    },
  });
}

boot();
scrambleIn();
rowsIn();
initPreview();
marquee();
