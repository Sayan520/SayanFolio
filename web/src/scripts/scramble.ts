const CHARS = '!<>-_\\/[]{}=+*^?#01';

/** Decode `text` into `el` from random glyphs, left to right. Resolves when done. */
export function scramble(
  el: HTMLElement,
  text: string = el.dataset.text ?? el.textContent ?? '',
  { duration = 1.1, delay = 0, reduced = false } = {},
): Promise<void> {
  el.setAttribute('aria-label', text);
  el.style.visibility = 'visible';
  if (reduced) {
    el.textContent = text;
    return Promise.resolve();
  }

  const n = text.length;
  const at = Array.from({ length: n }, (_, i) => delay + (i / n) * duration * 0.7 + Math.random() * duration * 0.3);
  const t0 = performance.now();
  el.textContent = '';
  return new Promise((resolve) => {
    const tick = () => {
      const t = (performance.now() - t0) / 1000;
      let out = '';
      let done = true;
      for (let i = 0; i < n; i++) {
        const c = text[i];
        if (c === ' ') {
          out += c;
          continue;
        }
        if (t >= at[i]) out += c;
        else {
          done = false;
          out += t > at[i] - duration * 0.6 ? CHARS[(Math.random() * CHARS.length) | 0] : ' ';
        }
      }
      el.textContent = out;
      if (done) {
        el.textContent = text;
        resolve();
      } else requestAnimationFrame(tick);
    };
    tick();
  });
}
