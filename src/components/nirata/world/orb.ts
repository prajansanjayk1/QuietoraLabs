const TAU = Math.PI * 2;

function arc(c: CanvasRenderingContext2D, r: number, k: number, width: number, color: string) {
  c.beginPath();
  c.arc(0, 0, r, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(0.9999, Math.max(0.0001, k)));
  c.lineWidth = width;
  c.strokeStyle = color;
  c.lineCap = "round";
  c.stroke();
}

/**
 * The glass around the time in a full-screen session, drawn as the app draws it
 * (foccus_now, ui/build/art.js). Light fills it from below as the round goes on.
 */
export function drawOrb(canvas: HTMLCanvasElement, p: number, t: number, color: string) {
  const c = canvas.getContext("2d");
  const s = Math.round(canvas.clientWidth * Math.min(window.devicePixelRatio || 1, 2));
  if (!c || !s) return;
  if (canvas.width !== s) canvas.width = canvas.height = s;
  else c.clearRect(0, 0, s, s);
  c.save();
  c.translate(s / 2, s / 2);
  const r = s * (0.375 + 0.008 * Math.sin(t * 0.8));
  const glass = c.createRadialGradient(-r * 0.35, -r * 0.45, r * 0.05, 0, 0, r);
  glass.addColorStop(0, "#ffffff33");
  glass.addColorStop(0.45, "#0a1a1290");
  glass.addColorStop(0.86, "#06120ca8");
  glass.addColorStop(1, `${color}55`);
  c.fillStyle = glass;
  c.beginPath();
  c.arc(0, 0, r, 0, TAU);
  c.fill();
  c.save();
  c.beginPath();
  c.arc(0, 0, r * 0.985, 0, TAU);
  c.clip();
  const y = r - 2 * r * p;
  c.beginPath();
  c.moveTo(-r, r);
  for (let x = -r; x <= r; x += r / 24)
    c.lineTo(
      x,
      y + Math.sin((x / r) * 5 + t * 1.1) * r * 0.025 + Math.sin((x / r) * 9 - t * 0.7) * r * 0.012,
    );
  c.lineTo(r, r);
  const light = c.createLinearGradient(0, y, 0, r);
  light.addColorStop(0, `${color}66`);
  light.addColorStop(1, `${color}14`);
  c.fillStyle = light;
  c.fill();
  c.restore();
  c.beginPath();
  c.ellipse(-r * 0.32, -r * 0.62, r * 0.34, r * 0.13, -0.55, 0, TAU);
  c.fillStyle = "#ffffff1f";
  c.fill();
  c.beginPath();
  c.arc(0, 0, s * 0.44, 0, TAU);
  c.lineWidth = s * 0.007;
  c.strokeStyle = "#ffffff2e";
  c.stroke();
  arc(c, s * 0.44, p, s * 0.011, color);
  c.restore();
}
