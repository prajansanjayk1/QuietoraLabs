import { useEffect, useMemo } from "react";
import { layOut, PAGE, type Letter } from "@/lib/offer-letter";
import { BOLD, MARK, REGULAR } from "@/lib/offer-fonts";

let loaded = false;
/** The letter's own typeface, the same file that goes into the PDF. */
function loadFonts() {
  if (loaded) return;
  loaded = true;
  for (const [font, weight] of [
    [REGULAR, "400"],
    [BOLD, "700"],
  ] as const) {
    const bytes = Uint8Array.from(atob(font.file), (c) => c.charCodeAt(0));
    void new FontFace("Offer letter", bytes, { weight }).load().then((f) => document.fonts.add(f));
  }
}

/** The pages exactly as the PDF has them: both are drawn from layOut(). */
export default function LetterPreview({ letter, number }: { letter: Letter; number: string }) {
  useEffect(loadFonts, []);
  const pages = useMemo(
    () => layOut(letter, number, { regular: REGULAR, bold: BOLD, mark: MARK }),
    [letter, number],
  );
  return (
    <div className="space-y-4">
      {pages.map((marks, i) => (
        <svg
          key={i}
          viewBox={`0 0 ${PAGE.width} ${PAGE.height}`}
          className="block w-full border border-border bg-white"
          style={{
            fontFamily: "'Offer letter', sans-serif",
            fontKerning: "none",
            fontVariantLigatures: "none",
          }}
        >
          <title>{`Page ${i + 1} of the letter`}</title>
          {marks.map((m, n) =>
            m.kind === "text" ? (
              <text
                key={n}
                x={m.x}
                y={m.y}
                fontSize={m.size}
                fontWeight={m.bold ? 700 : 400}
                fill={m.color}
                xmlSpace="preserve"
              >
                {m.text}
              </text>
            ) : m.kind === "line" ? (
              <line
                key={n}
                x1={m.x}
                x2={m.to}
                y1={m.y}
                y2={m.y}
                stroke={m.color}
                strokeWidth={0.7}
              />
            ) : (
              <image
                key={n}
                x={m.x}
                y={m.y}
                width={m.width}
                height={m.height}
                href={`data:image/png;base64,${MARK.file}`}
              />
            ),
          )}
        </svg>
      ))}
    </div>
  );
}
