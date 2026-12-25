// The sounds of the Nirata app, made with the browser's own audio functions: noise, filters and
// simple tones. There are no recordings. Taken from foccus_now, ui/build/sounds.js.
import type { WorldId } from "./worlds";

type Random = () => number;
/** Schedules what happens at random up to that time. */
type More = (until: number) => void;
type Sound = (ctx: AudioContext, out: AudioNode, t0: number) => More;
type Noise = "white" | "pink" | "brown";

const random =
  (seed: number): Random =>
  () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

const made = new Map<Noise, AudioBuffer>();

/** Eight seconds of noise that loops without a click. */
function noise(ctx: AudioContext, kind: Noise) {
  const have = made.get(kind);
  if (have) return have;
  const n = ctx.sampleRate * 8;
  const fade = Math.floor(ctx.sampleRate / 2);
  const raw = new Float32Array(n + fade);
  const r = random(kind.length * 977);
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  let brown = 0;
  for (let i = 0; i < raw.length; i++) {
    const w = r() * 2 - 1;
    if (kind === "white") raw[i] = w * 0.5;
    else if (kind === "pink") {
      b0 = 0.99765 * b0 + w * 0.099046;
      b1 = 0.963 * b1 + w * 0.2965164;
      b2 = 0.57 * b2 + w * 1.0526913;
      raw[i] = (b0 + b1 + b2 + w * 0.1848) * 0.16;
    } else {
      brown = (brown + 0.02 * w) / 1.02;
      raw[i] = brown * 3.2;
    }
  }
  const loop = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const k = i < fade ? i / fade : 1;
    loop[i] = raw[i]! * Math.sqrt(k) + (i < fade ? raw[n + i]! * Math.sqrt(1 - k) : 0);
  }
  const buffer = ctx.createBuffer(2, n, ctx.sampleRate);
  for (const side of [0, 1]) {
    const data = buffer.getChannelData(side);
    const shift = side * (n >> 1);
    for (let i = 0; i < n; i++) data[i] = loop[(i + shift) % n]!;
  }
  made.set(kind, buffer);
  return buffer;
}

function gain(ctx: AudioContext, v: number, to: AudioNode) {
  const g = ctx.createGain();
  g.gain.value = v;
  g.connect(to);
  return g;
}

function filter(ctx: AudioContext, type: BiquadFilterType, f: number, q: number, to: AudioNode) {
  const b = ctx.createBiquadFilter();
  b.type = type;
  b.frequency.value = f;
  b.Q.value = q;
  b.connect(to);
  return b;
}

function bed(ctx: AudioContext, t0: number, kind: Noise, to: AudioNode, rate = 1) {
  const s = ctx.createBufferSource();
  s.buffer = noise(ctx, kind);
  s.loop = true;
  s.playbackRate.value = rate;
  s.connect(to);
  s.start(t0);
}

function sway(ctx: AudioContext, t0: number, f: number, depth: number, param: AudioParam) {
  const o = ctx.createOscillator();
  o.frequency.value = f;
  const g = ctx.createGain();
  g.gain.value = depth;
  o.connect(g).connect(param);
  o.start(t0);
}

/** A short burst of filtered noise. */
function puff(
  ctx: AudioContext,
  t: number,
  len: number,
  kind: Noise,
  type: BiquadFilterType,
  f: number,
  q: number,
  v: number,
  to: AudioNode,
  pan = 0,
) {
  const s = ctx.createBufferSource();
  s.buffer = noise(ctx, kind);
  const g = ctx.createGain();
  const b = ctx.createBiquadFilter();
  const p = ctx.createStereoPanner();
  b.type = type;
  b.frequency.value = f;
  b.Q.value = q;
  p.pan.value = pan;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(v, t + Math.min(0.01, len / 4));
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  s.connect(b).connect(g).connect(p).connect(to);
  s.start(t, (t * 7.3) % 7, len + 0.05);
}

function tone(
  ctx: AudioContext,
  t: number,
  len: number,
  f: number,
  v: number,
  to: AudioNode,
  { attack = 0.01, pan = 0, slide = 0 } = {},
) {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  const p = ctx.createStereoPanner();
  o.frequency.setValueAtTime(f, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + len);
  p.pan.value = pan;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(v, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(p).connect(to);
  o.start(t);
  o.stop(t + len + 0.02);
}

/** Calls `f` at random moments, `gap` seconds apart on average. */
function nowAndThen(t0: number, r: Random, gap: number, f: (t: number, r: Random) => void): More {
  let t = t0 + r() * gap;
  return (until) => {
    while (t < until) {
      f(t, r);
      t += gap * (0.25 + r() * 1.5);
    }
  };
}

const all =
  (...list: More[]): More =>
  (until) =>
    list.forEach((f) => f(until));
const nothing: More = () => undefined;
const wide = (r: Random) => r() * 1.6 - 0.8;

function chirps(ctx: AudioContext, out: AudioNode, t0: number, gap: number, v: number) {
  return nowAndThen(t0, random(41), gap, (t, r) => {
    const base = 2200 + r() * 2600;
    const pan = wide(r);
    const n = Math.floor(2 + r() * 5);
    const kind = r();
    for (let i = 0; i < n; i++) {
      const f = base * (1 + (r() - 0.5) * 0.25);
      tone(ctx, t + i * (0.09 + kind * 0.12), 0.06 + r() * 0.08, f, v * (0.5 + r() * 0.5), out, {
        pan,
        slide: f * (kind > 0.5 ? 1.35 : 0.72),
        attack: 0.012,
      });
    }
  });
}

function gusts(ctx: AudioContext, out: AudioNode, t0: number, v: number, f: number) {
  const g = gain(ctx, v, out);
  const b = filter(ctx, "bandpass", f, 1.1, g);
  bed(ctx, t0, "pink", b);
  sway(ctx, t0, 0.07, v * 0.55, g.gain);
  sway(ctx, t0, 0.031, f * 0.45, b.frequency);
  sway(ctx, t0, 0.11, f * 0.2, b.frequency);
}

const SOUNDS = {
  rain: (c, o, t) => {
    bed(
      c,
      t,
      "pink",
      filter(c, "highpass", 900, 0.3, gain(c, 0.5, filter(c, "lowpass", 5200, 0.3, o))),
    );
    return nowAndThen(t, random(3), 0.06, (at, r) =>
      puff(
        c,
        at,
        0.02 + r() * 0.03,
        "white",
        "bandpass",
        1800 + r() * 4500,
        4,
        0.1 + r() * 0.16,
        o,
        wide(r),
      ),
    );
  },
  ocean: (c, o, t) => {
    for (const [f, d, v] of [
      [0.085, 0.2, 0.24],
      [0.061, 0.16, 0.2],
    ] as const) {
      const g = gain(c, v, o);
      const b = filter(c, "lowpass", 900, 0.4, g);
      bed(c, t, "pink", b, 0.9 + f);
      sway(c, t, f, d, g.gain);
      sway(c, t, f, 600, b.frequency);
    }
    bed(c, t, "brown", gain(c, 0.22, o), 0.6);
    return nothing;
  },
  river: (c, o, t) => {
    bed(c, t, "pink", filter(c, "bandpass", 700, 0.5, gain(c, 0.55, o)));
    bed(c, t, "white", filter(c, "bandpass", 2600, 1.2, gain(c, 0.09, o)));
    return nowAndThen(t, random(12), 0.09, (at, r) => {
      const f = 350 + r() * 900;
      tone(c, at, 0.05 + r() * 0.09, f, 0.025 + r() * 0.05, o, {
        slide: f * (1.3 + r() * 0.5),
        pan: wide(r),
      });
    });
  },
  forest: (c, to, t) => {
    const o = gain(c, 2.6, to);
    gusts(c, o, t, 0.2, 520);
    bed(c, t, "white", filter(c, "highpass", 5000, 0.4, gain(c, 0.025, o)));
    return chirps(c, o, t, 5, 0.05);
  },
  birds: (c, to, t) => {
    const o = gain(c, 3, to);
    bed(c, t, "pink", filter(c, "lowpass", 700, 0.3, gain(c, 0.05, o)));
    return all(chirps(c, o, t, 1.3, 0.1), chirps(c, o, t + 0.7, 2.4, 0.06));
  },
  wind: (c, o, t) => {
    gusts(c, o, t, 0.75, 380);
    gusts(c, o, t, 0.2, 1100);
    return nothing;
  },
  fire: (c, o, t) => {
    bed(c, t, "brown", filter(c, "lowpass", 420, 0.4, gain(c, 0.5, o)));
    return all(
      nowAndThen(t, random(21), 0.11, (at, r) =>
        puff(
          c,
          at,
          0.012 + r() * 0.03,
          "white",
          "bandpass",
          900 + r() * 3800,
          2,
          0.1 + r() * r() * 0.8,
          o,
          wide(r) * 0.6,
        ),
      ),
      nowAndThen(t, random(22), 3, (at, r) =>
        puff(c, at, 0.18, "brown", "lowpass", 500, 0.5, 0.8, o, wide(r) * 0.4),
      ),
    );
  },
  keyboard: (c, to, t) => {
    const o = gain(c, 3.4, to);
    let next = t;
    const r = random(61);
    bed(c, t, "brown", gain(c, 0.05, o));
    return (until) => {
      while (next < until) {
        const n = Math.floor(4 + r() * 22);
        for (let i = 0; i < n; i++) {
          puff(
            c,
            next,
            0.018,
            "white",
            "bandpass",
            2600 + r() * 1800,
            1.6,
            0.28 + r() * 0.2,
            o,
            wide(r) * 0.3,
          );
          puff(
            c,
            next + 0.045 + r() * 0.03,
            0.014,
            "white",
            "bandpass",
            1500 + r() * 700,
            2,
            0.13,
            o,
          );
          next += 0.085 + r() * 0.14;
        }
        next += 0.3 + r() * 1.8;
      }
    };
  },
  brown: (c, o, t) => {
    bed(c, t, "brown", gain(c, 0.9, o));
    return nothing;
  },
  pink: (c, o, t) => {
    bed(c, t, "pink", gain(c, 0.7, o));
    return nothing;
  },
  space: (c, o, t) => {
    const g = gain(c, 0.16, filter(c, "lowpass", 420, 0.7, o));
    for (const [f, d] of [
      [55, 0],
      [55.4, 1],
      [82.4, 2],
      [110.3, 3],
      [164.6, 4],
    ] as const) {
      const s = c.createOscillator();
      const v = gain(c, 0.5, g);
      s.type = "sawtooth";
      s.frequency.value = f;
      s.connect(v);
      s.start(t);
      sway(c, t, 0.02 + d * 0.013, 0.4, v.gain);
    }
    bed(c, t, "brown", gain(c, 0.28, o), 0.5);
    return nowAndThen(t + 2, random(71), 9, (at, r) =>
      tone(c, at, 5, 440 * 2 ** ([0, 3, 7, 10, 14][Math.floor(r() * 5)]! / 12), 0.02, o, {
        attack: 1.8,
        pan: wide(r),
      }),
    );
  },
} satisfies Record<string, Sound>;

/** What each world sounds like in the app. */
const MIX: Record<WorldId, Partial<Record<keyof typeof SOUNDS, number>>> = {
  cosmic: { space: 0.6 },
  zen: { river: 0.35, birds: 0.25 },
  study: { rain: 0.5, fire: 0.15 },
  ocean: { ocean: 0.45, space: 0.2 },
  mountain: { wind: 0.4, birds: 0.2 },
  cyber: { brown: 0.35, keyboard: 0.15 },
  forest: { forest: 0.5, river: 0.2 },
  flow: { pink: 0.3 },
};

const FADE = 1.2;

/** Plays the sound of one world at a time. Make it inside a click, so the browser allows it. */
export function createPlayer() {
  let ctx: AudioContext | undefined;
  let playing: { out: GainNode; timer: number } | undefined;

  const hush = () => {
    if (!playing || !ctx) return;
    const { out, timer } = playing;
    playing = undefined;
    clearInterval(timer);
    const now = ctx.currentTime;
    out.gain.cancelScheduledValues(now);
    out.gain.setValueAtTime(out.gain.value, now);
    out.gain.linearRampToValueAtTime(0, now + FADE);
    window.setTimeout(
      () => {
        out.disconnect();
        if (!playing) void ctx?.suspend();
      },
      FADE * 1000 + 100,
    );
  };

  return {
    play(id: WorldId) {
      ctx ??= new AudioContext();
      void ctx.resume();
      hush();
      const c = ctx;
      const out = gain(c, 0, c.destination);
      const now = c.currentTime;
      out.gain.setValueAtTime(0, now);
      out.gain.linearRampToValueAtTime(0.9, now + FADE);
      const parts = Object.entries(MIX[id]).map(([name, level]) =>
        SOUNDS[name as keyof typeof SOUNDS](c, gain(c, level, out), now + 0.05),
      );
      const ahead = () => parts.forEach((more) => more(c.currentTime + 1.6));
      ahead();
      playing = { out, timer: window.setInterval(ahead, 500) };
    },
    stop: hush,
    end() {
      if (playing) clearInterval(playing.timer);
      playing = undefined;
      void ctx?.close();
      ctx = undefined;
      made.clear();
    },
  };
}
