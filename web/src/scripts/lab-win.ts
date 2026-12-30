import gsap from 'gsap';
import { reduced } from './reveal';

// Full-screen "congratulations" overlay with a confetti show. Markup lives in pages/lab.astro.
type Paper = { x: number; y: number; vx: number; vy: number; w: number; h: number; rot: number; vr: number; tilt: number; vt: number; c: string; kind: 0 | 1 | 2; emoji?: string };

const EMOJI = ['🎉', '🎊', '✨', '🥳'];

export function initWin(opts: { onAgain: () => void }) {
  const root = document.getElementById('win')!;
  const cvs = document.getElementById('confetti') as HTMLCanvasElement;
  const ctx = cvs.getContext('2d')!;
  const title = document.getElementById('win-title')!;
  const sub = document.getElementById('win-sub')!;
  const kicker = document.getElementById('win-kicker')!;
  const emojis = [...root.querySelectorAll<HTMLElement>('.win-emoji span')];
  const againBtn = document.getElementById('win-again') as HTMLButtonElement;
  const closeBtn = document.getElementById('win-close') as HTMLButtonElement;

  let papers: Paper[] = [];
  let raf = 0;
  let last = 0;
  let rainUntil = 0;
  let timers: number[] = [];
  let open = false;
  let W = 0, H = 0, dpr = 1;

  const css = (n: string) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();

  function size() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth;
    H = innerHeight;
    cvs.width = Math.round(W * dpr);
    cvs.height = Math.round(H * dpr);
    cvs.style.width = W + 'px';
    cvs.style.height = H + 'px';
  }

  function colours() {
    return [css('--spark-1'), css('--spark-2'), css('--spark-3'), css('--spark-4'), '#ffd24a', '#ffffff'];
  }

  function spawn(x: number, y: number, angle: number, spread: number, speed: number, n: number) {
    const cols = colours();
    for (let i = 0; i < n; i++) {
      const a = angle + (Math.random() - 0.5) * spread;
      const v = speed * (0.45 + Math.random() * 0.75);
      const kind = (Math.random() < 0.1 ? 2 : Math.random() < 0.45 ? 1 : 0) as 0 | 1 | 2;
      papers.push({
        x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
        w: 7 + Math.random() * 8, h: 4 + Math.random() * 6,
        rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 12,
        tilt: Math.random() * 6.28, vt: 4 + Math.random() * 6,
        c: cols[Math.floor(Math.random() * cols.length)], kind,
        emoji: kind === 2 ? EMOJI[Math.floor(Math.random() * EMOJI.length)] : undefined,
      });
    }
  }

  function frame(now: number) {
    const dt = Math.min(0.04, (now - last) / 1000 || 0.016);
    last = now;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    if (now < rainUntil && Math.random() < 0.6) spawn(Math.random() * W, -20, Math.PI / 2, 0.6, 160, 2);

    for (const p of papers) {
      p.vy += 760 * dt;
      p.vx *= 1 - 0.9 * dt;
      p.vy = Math.min(p.vy, 430); // terminal velocity so it flutters down
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
      p.tilt += p.vt * dt;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      if (p.kind === 2) {
        ctx.font = '22px system-ui, "Segoe UI Emoji", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(p.emoji!, 0, 0);
      } else {
        ctx.fillStyle = p.c;
        ctx.scale(1, Math.cos(p.tilt)); // paper flips as it falls
        if (p.kind === 1) {
          ctx.beginPath();
          ctx.arc(0, 0, p.h * 0.7, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        }
      }
      ctx.restore();
    }
    papers = papers.filter((p) => p.y < H + 40);

    if (open && (papers.length || now < rainUntil)) raf = requestAnimationFrame(frame);
    else raf = 0;
  }

  function startShow() {
    size();
    last = performance.now();
    const cx = W / 2;
    const later = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms));
    // cannons from both bottom corners, then a centre burst, then another volley
    spawn(0, H, -Math.PI / 3, 0.7, 1250, 90);
    spawn(W, H, (-2 * Math.PI) / 3, 0.7, 1250, 90);
    later(350, () => spawn(cx, H * 0.62, -Math.PI / 2, Math.PI * 1.7, 820, 130));
    later(900, () => {
      spawn(0, H * 0.8, -Math.PI / 4, 0.6, 1100, 60);
      spawn(W, H * 0.8, (-3 * Math.PI) / 4, 0.6, 1100, 60);
    });
    later(1600, () => spawn(cx, H * 0.55, -Math.PI / 2, Math.PI * 2, 700, 90));
    rainUntil = performance.now() + 5000;
    if (!raf) raf = requestAnimationFrame(frame);
  }

  function stopShow() {
    timers.forEach(clearTimeout);
    timers = [];
    cancelAnimationFrame(raf);
    raf = 0;
    papers = [];
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cvs.width, cvs.height);
  }

  function show(who: 'you' | 'bot') {
    if (open) return;
    open = true;
    kicker.textContent = who === 'you' ? '🎉 VICTORY 🎊' : '🤖 GAME OVER 🎊';
    title.textContent = who === 'you' ? 'You won!' : 'AutoBot won!';
    sub.textContent =
      who === 'you'
        ? 'Nicely played — you reached square 100 first. The snakes never stood a chance.'
        : 'Good game — the bot got lucky this time. Fancy a rematch?';
    root.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    againBtn.focus({ preventScroll: true });

    if (reduced) {
      gsap.set([root, title, sub, kicker, ...emojis], { clearProps: 'all' });
      return;
    }
    gsap.fromTo(root, { opacity: 0 }, { opacity: 1, duration: 0.35, ease: 'power1.out' });
    gsap.fromTo(title, { scale: 0.5, rotate: -6, opacity: 0, filter: 'blur(16px)' }, { scale: 1, rotate: 0, opacity: 1, filter: 'blur(0px)', duration: 0.9, ease: 'back.out(1.7)', delay: 0.1 });
    gsap.fromTo([kicker, sub], { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.12, delay: 0.35, ease: 'power2.out' });
    gsap.fromTo(emojis, { y: 40, opacity: 0, scale: 0.3 }, { y: 0, opacity: 1, scale: 1, duration: 0.7, stagger: 0.12, delay: 0.4, ease: 'elastic.out(1, 0.5)' });
    gsap.to(emojis, { y: -10, duration: 0.9, yoyo: true, repeat: -1, ease: 'sine.inOut', stagger: 0.18, delay: 1.3 });
    gsap.fromTo([againBtn, closeBtn], { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.1, delay: 0.7 });
    startShow();
  }

  function hide() {
    if (!open) return;
    open = false;
    stopShow();
    gsap.killTweensOf([root, title, sub, kicker, againBtn, closeBtn, ...emojis]);
    root.hidden = true;
    document.documentElement.style.overflow = '';
  }

  againBtn.addEventListener('click', () => {
    hide();
    opts.onAgain();
  });
  closeBtn.addEventListener('click', hide);
  document.addEventListener('keydown', (e) => {
    if (open && e.key === 'Escape') hide();
  });
  addEventListener('resize', () => open && size());

  return { show, hide };
}
