import { CODE, COMMON, END } from "./shaders";
import type { WorldId } from "./worlds";

export type RunningWorld = {
  setVariant: (v: number) => void;
  /** Stops drawing while the world is out of sight, and starts again. */
  setRunning: (on: boolean) => void;
  end: () => void;
};

const VERTEX = `#version 300 es
void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0.,1.);}`;

const SMALLEST = 0.35;
const STEP = 0.78;

/**
 * Runs one of the app's worlds on a canvas. It lowers its own resolution until it keeps up, and
 * calls `onSlow` when even the lowest one doesn't, so the page can go back to pictures.
 */
export function runWorld(
  canvas: HTMLCanvasElement,
  {
    id,
    variant = 0,
    progress,
    onReady,
    onSlow,
  }: {
    id: WorldId;
    variant?: number;
    /** How far the round is, 0 to 1. `seconds` counts from the start of the world. */
    progress: (seconds: number) => number;
    onReady: () => void;
    onSlow: () => void;
  },
): RunningWorld | undefined {
  const gl = canvas.getContext("webgl2", {
    alpha: false,
    antialias: false,
    depth: false,
    powerPreference: "high-performance",
  });
  if (!gl) return;

  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    return shader;
  };
  const small = window.matchMedia("(pointer: coarse)").matches;
  const program = gl.createProgram();
  gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX));
  gl.attachShader(
    program,
    compile(
      gl.FRAGMENT_SHADER,
      COMMON.replace("precision", `#define OCT ${small ? 4 : 5}\nprecision`) + CODE[id].code + END,
    ),
  );
  gl.linkProgram(program);
  const parallel = gl.getExtension("KHR_parallel_shader_compile");

  let uniforms: Record<string, WebGLUniformLocation | null> | undefined;
  let running = false;
  let ended = false;
  let frame = 0;
  let last = 0;
  let clock = 0;
  let p = -1;
  let scale = small ? 0.62 : 0.85;
  let slow = 0;
  let times: number[] = [];
  let v = variant;
  const pointer = { x: 0, y: 0, toX: 0, toY: 0 };

  const size = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5) * scale;
    const w = Math.max(1, Math.round(canvas.clientWidth * ratio));
    const h = Math.max(1, Math.round(canvas.clientHeight * ratio));
    if (canvas.width === w && canvas.height === h) return;
    canvas.width = w;
    canvas.height = h;
    gl.viewport(0, 0, w, h);
  };

  /** Judged by the middle frame of 40, so one hiccup changes nothing. */
  const govern = (ms: number) => {
    if (ms > 250) return;
    times.push(ms);
    if (times.length < 40) return;
    const middle = times.sort((a, b) => a - b)[20]!;
    times = [];
    if (middle < 24) return;
    if (scale > SMALLEST) scale = Math.max(SMALLEST, scale * STEP);
    else if (middle > 45 && ++slow > 1) onSlow();
  };

  const draw = (now: number) => {
    if (ended || !running) return;
    frame = requestAnimationFrame(draw);
    const gap = now - last;
    last = now;
    if (!uniforms) {
      if (parallel && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)) return;
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        onSlow();
        return;
      }
      gl.useProgram(program);
      uniforms = Object.fromEntries(
        ["T", "P", "B", "D", "V", "R", "M"].map((n) => [n, gl.getUniformLocation(program, n)]),
      );
    }
    const dt = Math.min(gap / 1000, 0.05);
    clock += dt;
    const target = progress(clock);
    p = p < 0 ? target : p + (target - p) * (1 - Math.exp(-7 * dt));
    pointer.x += (pointer.toX - pointer.x) * (1 - Math.exp(-3 * dt));
    pointer.y += (pointer.toY - pointer.y) * (1 - Math.exp(-3 * dt));
    size();
    gl.uniform1f(uniforms["T"]!, CODE[id].still + clock);
    gl.uniform1f(uniforms["P"]!, p);
    gl.uniform1f(uniforms["B"]!, 0);
    gl.uniform1f(uniforms["D"]!, small ? 0.4 : 1);
    gl.uniform1i(uniforms["V"]!, v);
    gl.uniform2f(uniforms["R"]!, canvas.width, canvas.height);
    gl.uniform2f(uniforms["M"]!, pointer.x, pointer.y);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (clock > dt * 2) onReady();
    govern(gap);
  };

  const wake = () => {
    cancelAnimationFrame(frame);
    if (ended || !running || document.hidden) return;
    last = performance.now();
    times = [];
    frame = requestAnimationFrame(draw);
  };
  const move = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    pointer.toX = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.toY = 1 - (e.clientY / window.innerHeight) * 2;
  };
  const lost = (e: Event) => {
    e.preventDefault();
    onSlow();
  };
  window.addEventListener("pointermove", move, { passive: true });
  document.addEventListener("visibilitychange", wake);
  canvas.addEventListener("webglcontextlost", lost);

  return {
    setVariant: (next) => {
      v = next;
    },
    setRunning: (on) => {
      if (running === on) return;
      running = on;
      wake();
    },
    end: () => {
      ended = true;
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
      document.removeEventListener("visibilitychange", wake);
      canvas.removeEventListener("webglcontextlost", lost);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
