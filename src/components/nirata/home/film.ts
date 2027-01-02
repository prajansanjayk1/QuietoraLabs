/**
 * Plays numbered pictures by position instead of by time. Pictures arrive coarse to fine, so the
 * whole film can be scrubbed early, and only those around the playhead are kept decoded.
 */
export type Film = {
  /** Draws picture `at` (a fraction is fine), or the nearest one that has arrived. */
  draw: (at: number) => void;
  resize: () => void;
  end: () => void;
};

export function createFilm(
  canvas: HTMLCanvasElement,
  o: {
    count: number;
    url: (i: number) => string;
    keep: number;
    /** Where the picture is held when it has to be cropped, 0 is left and 1 is right. */
    focusX?: number;
    clear?: boolean;
    maxWidth: number;
    onFirst?: () => void;
  },
): Film {
  const ctx = canvas.getContext("2d", { alpha: !!o.clear })!;
  const files = new Array<Blob | undefined>(o.count);
  const ready = new Map<number, ImageBitmap>();
  const busy = new Set<number>();
  const stop = new AbortController();
  let at = 0;
  let shown = -1;
  let first = true;

  const order: number[] = [];
  for (const step of [16, 8, 4, 2, 1])
    for (let i = 0; i < o.count; i += step) if (!order.includes(i)) order.push(i);
  let next = 0;

  const load = async () => {
    while (next < order.length && !stop.signal.aborted) {
      const i = order[next++]!;
      try {
        const r = await fetch(o.url(i), { signal: stop.signal });
        if (r.ok) files[i] = await r.blob();
      } catch {
        // A picture that is missing is skipped. Its neighbour stands in.
      }
      if (Math.abs(i - at) <= o.keep / 2 || shown < 0) decode();
    }
  };

  const nearest = (has: (i: number) => boolean) => {
    for (let d = 0; d < o.count; d++) {
      if (at - d >= 0 && has(at - d)) return at - d;
      if (at + d < o.count && has(at + d)) return at + d;
    }
    return -1;
  };

  function decode() {
    const half = Math.floor(o.keep / 2);
    for (const [i, b] of ready)
      if (Math.abs(i - at) > half + 3 && i !== shown) {
        b.close();
        ready.delete(i);
      }
    for (let d = 0; d <= half && busy.size < 3; d++)
      for (const i of d ? [at + d, at - d] : [at]) {
        const file = files[i];
        if (!file || ready.has(i) || busy.has(i)) continue;
        busy.add(i);
        createImageBitmap(file)
          .then((b) => {
            busy.delete(i);
            if (stop.signal.aborted) return b.close();
            ready.set(i, b);
            paint();
            decode();
          })
          .catch(() => {
            busy.delete(i);
            files[i] = undefined;
          });
      }
    // Nothing near has arrived yet: show the closest there is.
    if (!busy.size && !ready.size) {
      const i = nearest((k) => !!files[k]);
      if (i < 0) return;
      busy.add(i);
      createImageBitmap(files[i]!)
        .then((b) => {
          busy.delete(i);
          ready.set(i, b);
          paint();
        })
        .catch(() => busy.delete(i));
    }
  }

  function paint(force = false) {
    const i = nearest((k) => ready.has(k));
    if (i < 0 || (i === shown && !force)) return;
    const b = ready.get(i)!;
    const { width: W, height: H } = canvas;
    const k = Math.max(W / b.width, H / b.height);
    const w = b.width * k;
    const h = b.height * k;
    if (o.clear) ctx.clearRect(0, 0, W, H);
    ctx.drawImage(b, (W - w) * (o.focusX ?? 0.5), (H - h) / 2, w, h);
    shown = i;
    if (first) {
      first = false;
      o.onFirst?.();
    }
  }

  const resize = () => {
    const ratio = Math.min(devicePixelRatio || 1, o.maxWidth / Math.max(1, canvas.clientWidth));
    const w = Math.round(canvas.clientWidth * ratio);
    const h = Math.round(canvas.clientHeight * ratio);
    if (!w || !h || (w === canvas.width && h === canvas.height)) return;
    canvas.width = w;
    canvas.height = h;
    paint(true);
  };

  resize();
  for (let k = 0; k < 5; k++) void load();

  return {
    draw: (p) => {
      const i = Math.max(0, Math.min(o.count - 1, Math.round(p)));
      if (i === at && shown === i) return;
      at = i;
      paint();
      decode();
    },
    resize,
    end: () => {
      stop.abort();
      for (const b of ready.values()) b.close();
      ready.clear();
    },
  };
}

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
/** 0 before a, 1 after b, eased between. */
export const ramp = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const isCalm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
