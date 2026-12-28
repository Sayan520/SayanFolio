import gsap from 'gsap';
import { reduced } from './reveal';

/** Cursor-following project preview: sharpens from blocky pixels to the full image. */
export function initPreview() {
  const canvas = document.getElementById('preview') as HTMLCanvasElement | null;
  const list = document.getElementById('index');
  const finePointer = matchMedia('(pointer: fine)').matches && innerWidth > 860;
  if (!canvas || !list || !finePointer) return;

  const W = canvas.width;
  const H = canvas.height;
  const ctx = canvas.getContext('2d')!;
  const off = document.createElement('canvas');
  const offCtx = off.getContext('2d')!;
  const STEPS = [10, 22, 46, 96, 200]; // pixel-resolution ramp: blocky → sharp

  const images = new Map<string, HTMLImageElement>();
  list.querySelectorAll<HTMLElement>('.proj').forEach((row) => {
    const src = row.dataset.img!;
    const img = new Image();
    img.src = src;
    images.set(src, img);
  });

  /** drawImage with object-fit: cover into a w×h target. */
  const cover = (c: CanvasRenderingContext2D, img: HTMLImageElement, w: number, h: number) => {
    const s = Math.max(w / img.naturalWidth, h / img.naturalHeight);
    const sw = w / s;
    const sh = h / s;
    c.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) / 2, sw, sh, 0, 0, w, h);
  };

  let token = 0;
  const show = (src: string) => {
    const img = images.get(src);
    if (!img || !img.complete) return;
    const my = ++token;
    gsap.to(canvas, { autoAlpha: 1, duration: 0.15, overwrite: true });
    let i = 0;
    const step = () => {
      if (my !== token) return;
      if (reduced || i >= STEPS.length) {
        ctx.imageSmoothingEnabled = true;
        cover(ctx, img, W, H);
        return;
      }
      off.width = STEPS[i];
      off.height = Math.round((STEPS[i] * H) / W);
      cover(offCtx, img, off.width, off.height);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(off, 0, 0, W, H);
      i++;
      setTimeout(step, 65);
    };
    step();
  };

  const x = gsap.quickTo(canvas, 'x', { duration: 0.45, ease: 'power3' });
  const y = gsap.quickTo(canvas, 'y', { duration: 0.45, ease: 'power3' });
  const target = (e: PointerEvent) => ({
    tx: e.clientX + 28 + W > innerWidth - 16 ? e.clientX - 28 - W : e.clientX + 28,
    ty: Math.min(Math.max(e.clientY - H / 2, 60), innerHeight - H - 16),
  });

  list.addEventListener('pointermove', (e) => {
    const { tx, ty } = target(e);
    x(tx);
    y(ty);
  });
  list.querySelectorAll<HTMLElement>('.proj').forEach((row) => {
    row.addEventListener('pointerenter', (e) => {
      // first appearance: jump to the pointer instead of flying in from the corner
      if (Number(gsap.getProperty(canvas, 'opacity')) < 0.05) {
        const { tx, ty } = target(e);
        gsap.set(canvas, { x: tx, y: ty });
      }
      show(row.dataset.img!);
    });
  });
  list.addEventListener('pointerleave', () => {
    token++;
    gsap.to(canvas, { autoAlpha: 0, duration: 0.2, overwrite: true });
  });
}
