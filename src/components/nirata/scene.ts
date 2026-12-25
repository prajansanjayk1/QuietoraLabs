import {
  CircleGeometry,
  Color,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  Mesh,
  NoBlending,
  NormalBlending,
  PerspectiveCamera,
  Scene,
  ShaderMaterial,
  Shape,
  ShapeGeometry,
  Vector2,
  WebGLRenderer,
  type BufferGeometry,
} from "three";
import { SVGLoader } from "three/addons/loaders/SVGLoader.js";
import { NIRATA_MARK_VIEWBOX, NIRATA_PATHS } from "./shapes";

/**
 * The Nirata logo as a place. At rest every part sits where it does in the artwork;
 * as `progress` goes from 0 to 1 the parts separate in depth and the camera follows
 * the path between the two ridges towards the sun.
 *
 * World units are artwork pixels / 100, with the origin on the gap between the ridges,
 * so the camera can fly straight ahead and pass through it.
 */
const UNIT = 100;
const ORIGIN = { x: 488, y: 408 };
const FOV = 30;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const damp = (a: number, b: number, rate: number, dt: number) =>
  mix(a, b, 1 - Math.exp(-rate * dt));

const toWorld = (x: number, y: number) => new Vector2((x - ORIGIN.x) / UNIT, (ORIGIN.y - y) / UNIT);

const vertexShader = /* glsl */ `
  varying vec2 vArt;
  varying vec3 vNormalV;
  void main() {
    vArt = position.xy;
    vNormalV = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uA; uniform vec3 uB; uniform vec3 uC;
  uniform float uMid; uniform vec2 uFrom; uniform vec2 uTo;
  uniform float uOpacity; uniform float uAlphaB; uniform float uAlphaC;
  uniform vec3 uHaze; uniform float uHazeAmount;
  uniform float uPath; uniform vec2 uPathTop;
  varying vec2 vArt; varying vec3 vNormalV;
  void main() {
    vec2 dir = uTo - uFrom;
    float t = clamp(dot(vArt - uFrom, dir) / dot(dir, dir), 0.0, 1.0);
    float k = t < uMid ? t / uMid : (t - uMid) / (1.0 - uMid);
    vec3 col = t < uMid ? mix(uA, uB, k) : mix(uB, uC, k);
    float alpha = t < uMid ? mix(1.0, uAlphaB, k) : mix(uAlphaB, uAlphaC, k);
    // The faces keep the artwork's exact colours. Only the cut edges catch the light.
    float side = 1.0 - smoothstep(0.55, 0.98, abs(vNormalV.z));
    float lit = dot(vNormalV, normalize(vec3(0.35, 0.85, 0.4)));
    vec3 edge = lit > 0.0 ? mix(col, vec3(0.72, 0.96, 0.93), lit * 0.75) : col * (1.0 + lit * 0.45);
    col = mix(col, edge, side);
    if (uPath > 0.0) {
      // The logo's path carries on over each hill: narrow at the crest, wider towards the viewer.
      float down = max(uPathTop.y - vArt.y, 0.0);
      float centre = (sin(down * 1.5 + uPathTop.x) - sin(uPathTop.x) * 0.3) * down * 0.3;
      float wide = 0.03 + down * 0.08;
      float line = 1.0 - smoothstep(wide * 0.82, wide, abs(vArt.x - centre));
      col = mix(col, vec3(0.975, 0.996, 0.992), line * uPath * exp(-down * 0.22));
    }
    col = mix(col, uHaze, uHazeAmount);
    gl_FragColor = vec4(col, alpha * uOpacity);
  }
`;

type Paint = {
  stops: [string, string, string];
  mid: number;
  from: Vector2;
  to: Vector2;
  alphaB?: number;
  alphaC?: number;
  /** Draws the winding path from this height down. `x` varies its bends. */
  path?: Vector2;
};

/** Raw sRGB numbers, because the shader writes them to the screen unchanged. */
const raw = (hex: string) => new Color().setStyle(hex, "srgb-linear");

function paint(p: Paint) {
  return new ShaderMaterial({
    vertexShader,
    fragmentShader,
    transparent: true,
    side: DoubleSide,
    uniforms: {
      uA: { value: raw(p.stops[0]) },
      uB: { value: raw(p.stops[1]) },
      uC: { value: raw(p.stops[2]) },
      uMid: { value: p.mid },
      uFrom: { value: p.from },
      uTo: { value: p.to },
      uOpacity: { value: 1 },
      uAlphaB: { value: p.alphaB ?? 1 },
      uAlphaC: { value: p.alphaC ?? 1 },
      uHaze: { value: raw("#eefaf8") },
      uHazeAmount: { value: 0 },
      uPath: { value: p.path ? 0.85 : 0 },
      uPathTop: { value: p.path ?? new Vector2() },
    },
  });
}

function shapesOf(path: string) {
  const data = new SVGLoader().parse(
    `<svg xmlns="http://www.w3.org/2000/svg"><path d="${path}"/></svg>`,
  );
  return data.paths.flatMap((p) => p.toShapes());
}

/** Artwork coordinates to world coordinates. Y flips, so the triangle order flips with it. */
function place(geometry: BufferGeometry) {
  geometry.translate(-ORIGIN.x, -ORIGIN.y, 0);
  geometry.scale(1 / UNIT, -1 / UNIT, 1 / UNIT);
  geometry.computeVertexNormals();
  return geometry;
}

const solid = (path: string, depth: number) =>
  place(
    new ExtrudeGeometry(shapesOf(path), {
      depth,
      curveSegments: 28,
      bevelEnabled: true,
      bevelThickness: 1.6,
      bevelSize: 0.9,
      bevelOffset: -0.9,
      bevelSegments: 3,
    }).translate(0, 0, -depth),
  );
const flat = (path: string) => place(new ShapeGeometry(shapesOf(path), 28));

const hillLine = (x: number, seed: number, height: number) =>
  (Math.sin(x * 0.31 + seed) * 0.62 +
    Math.sin(x * 0.67 + seed * 2.3) * 0.27 +
    Math.sin(x * 1.21 + seed * 4.1) * 0.09 +
    // Lower in the middle, so the hills open towards the sun like the logo does.
    Math.min(1.8, Math.sqrt(x * x + 6) * 0.16)) *
  height;

/** A long, soft hill line for the country beyond the logo. */
function hill(seed: number, height: number) {
  const s = new Shape();
  const W = 26;
  s.moveTo(-W, -14);
  for (let i = 0; i <= 160; i++) {
    const x = -W + (i / 160) * 2 * W;
    s.lineTo(x, hillLine(x, seed, height));
  }
  s.lineTo(W, -14);
  return new ShapeGeometry(s);
}

export type NirataSceneHandle = {
  /** Where the page wants the logo at rest, in CSS pixels relative to the canvas. */
  setRest: (rect: { x: number; y: number; width: number; height: number }) => void;
  resize: (width: number, height: number) => void;
  /** Canvas pixels per CSS pixel. Call it before `render`, never after. */
  setRatio: (ratio: number) => void;
  setPointer: (x: number, y: number) => void;
  /** Draws one frame. */
  render: (progress: number, dt: number, time: number) => void;
  dispose: () => void;
};

/** True when the browser draws WebGL on the processor instead of a graphics chip. */
export function drawsInSoftware() {
  const gl = document.createElement("canvas").getContext("webgl2");
  if (!gl) return false;
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const name = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  return /swiftshader|basic render|llvmpipe|softpipe|software/i.test(name);
}

export function createNirataScene(
  canvas: HTMLCanvasElement,
  { antialias, ratio: firstRatio }: { antialias: boolean; ratio: number },
): NirataSceneHandle {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias });
  let ratio = firstRatio;
  renderer.setClearColor(0x000000, 0);
  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.05, 80);
  const world = new Group();
  scene.add(world);

  const add = (geometry: BufferGeometry, material: ShaderMaterial) => {
    const mesh = new Mesh(geometry, material);
    world.add(mesh);
    return {
      mesh,
      material,
      opacity: material.uniforms["uOpacity"] as { value: number },
      haze: material.uniforms["uHazeAmount"] as { value: number },
    };
  };

  const sun = add(
    new CircleGeometry(0.56, 96),
    paint({
      stops: ["#55e0cc", "#7be5d5", "#edfaf8"],
      mid: 0.42,
      from: new Vector2(0, 0.56),
      to: new Vector2(0, -0.34),
    }),
  );
  const sunAt = toWorld(481.5, 373.5);

  const hills = [
    { z: -30, y: -2.6, h: 1.5, seed: 0.4, stops: ["#a9dfe0", "#c9eeec", "#eefaf8"] },
    { z: -23, y: -2.7, h: 1.25, seed: 2.1, stops: ["#6cc3c9", "#a6dfe0", "#eefaf8"] },
    { z: -17, y: -2.75, h: 0.95, seed: 4.6, stops: ["#2f9cac", "#7fcdd2", "#eefaf8"] },
  ].map((o) => {
    const item = add(
      hill(o.seed, o.h),
      paint({
        stops: o.stops as [string, string, string],
        mid: 0.5,
        from: new Vector2(0, o.h * 1.2),
        to: new Vector2(0, -o.h * 2.4),
        path: new Vector2(o.seed, hillLine(0, o.seed, o.h)),
      }),
    );
    item.mesh.position.set(0, o.y, o.z);
    return item;
  });

  const arc = add(
    solid(NIRATA_PATHS.arc, 5),
    paint({
      stops: ["#034a6a", "#05607f", "#087a94"],
      mid: 0.5,
      from: toWorld(250, 300),
      to: toWorld(579, 300),
    }),
  );
  const back = add(
    solid(NIRATA_PATHS.back, 8),
    paint({
      stops: ["#15809a", "#54a9b7", "#93d2d5"],
      mid: 0.5,
      from: toWorld(0, 384),
      to: toWorld(0, 432),
    }),
  );
  const wedge = add(
    flat(NIRATA_PATHS.wedge),
    paint({
      stops: ["#5aaabd", "#5aaabd", "#5aaabd"],
      mid: 0.45,
      alphaB: 0.4,
      alphaC: 0,
      from: toWorld(418, 500),
      to: toWorld(362, 580),
    }),
  );
  const left = add(
    solid(NIRATA_PATHS.left, 22),
    paint({
      stops: ["#074e73", "#0f6586", "#23b7b5"],
      mid: 0.45,
      from: toWorld(395, 410),
      to: toWorld(235, 608),
    }),
  );
  const right = add(
    solid(NIRATA_PATHS.right, 22),
    paint({
      stops: ["#084466", "#157b91", "#34c9be"],
      mid: 0.5,
      from: toWorld(500, 545),
      to: toWorld(620, 372),
    }),
  );

  /** Nearest first. */
  const layers = [right, left, wedge, back, arc, ...[...hills].reverse(), sun];

  let W = 1;
  let H = 1;
  const rest = { x: 0, y: 0, width: 1, height: 1 };
  const pointer = { x: 0, y: 0, dx: 0, dy: 0 };
  const [vbX = 0, vbY = 0, vbW = 1] = NIRATA_MARK_VIEWBOX.split(" ").map(Number);
  const halfTan = Math.tan((FOV * Math.PI) / 360);

  /** Moves a part back while keeping it the size it is in the artwork from the resting camera. */
  const settle = (mesh: Mesh, z: number, distance: number, at?: Vector2) => {
    const k = (distance - z) / distance;
    mesh.position.set((at?.x ?? 0) * k, (at?.y ?? 0) * k, z);
    mesh.scale.set(k, k, 1);
  };

  return {
    setRest: (r) => Object.assign(rest, r),
    resize(width, height) {
      W = width;
      H = height;
      renderer.setPixelRatio(ratio);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
    },
    setRatio(next) {
      ratio = next;
      renderer.setPixelRatio(next);
    },
    setPointer(x, y) {
      pointer.x = x;
      pointer.y = y;
    },
    render(p, dt, time) {
      // The resting camera is as far back as it takes to draw the logo at its size on the page.
      const pxPerUnit = (rest.width / vbW) * UNIT;
      const distance = H / pxPerUnit / (2 * halfTan);
      const go = smooth(0.06, 0.86, p);
      const part = smooth(0.0, 0.5, p);

      // A shifted lens puts the logo off centre without skewing it, then straightens out.
      const originX = rest.x + ((ORIGIN.x - vbX) / UNIT) * pxPerUnit;
      const originY = rest.y + ((ORIGIN.y - vbY) / UNIT) * pxPerUnit;
      const centre = smooth(0, 0.42, p);
      camera.setViewOffset(
        W,
        H,
        mix(W / 2 - originX, 0, centre),
        mix(H / 2 - originY, -H * 0.02, centre),
        W,
        H,
      );
      camera.position.set(0, 0, mix(distance, -7, go));

      settle(sun.mesh, mix(-0.5, -40, part), distance, sunAt);
      const sunScale = mix(sun.mesh.scale.x, 2.43, smooth(0.35, 0.9, p));
      sun.mesh.scale.set(sunScale, sunScale, 1);
      sun.mesh.position.x *= mix(1, 0, part);
      sun.mesh.position.y = mix(sun.mesh.position.y, 1.6, part);

      settle(back.mesh, mix(-0.3, -5, part), distance);
      settle(arc.mesh, mix(-0.12, -1.5, part), distance);
      settle(wedge.mesh, -0.1, distance);
      left.mesh.position.set(-smooth(0.12, 0.62, p) * 0.9, 0, 0);
      right.mesh.position.set(smooth(0.12, 0.62, p) * 0.9, 0, 0);
      back.mesh.position.y -= smooth(0.2, 0.7, p) * 1.6;

      arc.opacity.value = 1 - smooth(0.05, 0.3, p);
      wedge.opacity.value = 1 - smooth(0, 0.18, p);
      back.opacity.value = 1 - smooth(0.24, 0.42, p);
      back.haze.value = smooth(0.1, 0.6, p) * 0.4;
      const gone = 1 - smooth(0.5, 0.66, p);
      left.opacity.value = gone;
      right.opacity.value = gone;
      hills.forEach((h, i) => {
        h.opacity.value = smooth(0.1 + i * 0.04, 0.4 + i * 0.05, p);
      });
      // Solid parts go first, nearest first, so whatever they cover is never drawn.
      // See-through parts follow, farthest first.
      layers.forEach((o, i) => {
        const opacity = o.opacity.value;
        const opaque = opacity > 0.995 && o !== wedge && o !== sun;
        o.mesh.visible = opacity > 0.004;
        o.mesh.renderOrder = opaque ? i : 100 - i;
        o.material.depthWrite = opaque;
        o.material.blending = opaque ? NoBlending : NormalBlending;
      });

      // A slow breath, plus a little parallax from the pointer. Both fade as the walk begins.
      const calm = 1 - smooth(0, 0.4, p);
      pointer.dx = damp(pointer.dx, pointer.x, 4, dt);
      pointer.dy = damp(pointer.dy, pointer.y, 4, dt);
      world.rotation.y = (Math.sin(time * 0.5) * 0.07 + pointer.dx * 0.16) * calm;
      world.rotation.x = (Math.sin(time * 0.37) * 0.025 + pointer.dy * 0.09) * calm;

      renderer.render(scene, camera);
    },
    dispose() {
      world.traverse((o) => {
        if (o instanceof Mesh) {
          o.geometry.dispose();
          (o.material as ShaderMaterial).dispose();
        }
      });
      renderer.dispose();
    },
  };
}
