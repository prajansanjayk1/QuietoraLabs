let chip: boolean | undefined;

/** True when the browser has a graphics chip to draw a world with. Asked once per visit. */
export function hasGraphicsChip() {
  if (chip !== undefined) return chip;
  const gl = document.createElement("canvas").getContext("webgl2");
  if (!gl) return (chip = false);
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const name = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  return (chip = !/swiftshader|basic render|llvmpipe|softpipe|software/i.test(name));
}

/** A world was too heavy for this device, so the rest of the visit uses pictures and video. */
export function noteSlowDevice() {
  chip = false;
}

export const wantsLessMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** True on connections where a video of a few megabytes would be a burden. */
export function savesData() {
  const c = (navigator as { connection?: { saveData?: boolean; effectiveType?: string } })
    .connection;
  return !!c?.saveData || /2g|3g/.test(c?.effectiveType ?? "");
}
