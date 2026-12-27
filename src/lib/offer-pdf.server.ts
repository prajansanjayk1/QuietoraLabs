import fontkit from "@pdf-lib/fontkit";
import { PDFDocument, rgb } from "pdf-lib";
import { BOLD, MARK, REGULAR } from "./offer-fonts";
import { layOut, PAGE, wording, type Letter } from "./offer-letter";
import { BUSINESS_NAME } from "./seo";

const color = (hex: string) =>
  rgb(
    ...([1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number]),
  );

/** The letter as a PDF. The same letter always gives the same bytes. */
export async function offerPdf(letter: Letter, ref: string) {
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  const regular = await doc.embedFont(REGULAR.file);
  const bold = await doc.embedFont(BOLD.file);
  const mark = await doc.embedPng(MARK.file);
  const at = new Date(`${letter.date}T00:00:00Z`);
  doc.setTitle(`${wording(letter).heading}: ${letter.name}`, { showInWindowTitleBar: true });
  doc.setAuthor(BUSINESS_NAME);
  doc.setSubject(ref);
  doc.setLanguage("en-IN");
  doc.setCreationDate(at);
  doc.setModificationDate(at);

  for (const marks of layOut(letter, ref, { regular: REGULAR, bold: BOLD, mark: MARK })) {
    const page = doc.addPage([PAGE.width, PAGE.height]);
    for (const m of marks) {
      const y = PAGE.height - m.y;
      if (m.kind === "text")
        page.drawText(m.text, {
          x: m.x,
          y,
          size: m.size,
          font: m.bold ? bold : regular,
          color: color(m.color),
        });
      else if (m.kind === "line")
        page.drawLine({
          start: { x: m.x, y },
          end: { x: m.to, y },
          thickness: 0.7,
          color: color(m.color),
        });
      else page.drawImage(mark, { x: m.x, y: y - m.height, width: m.width, height: m.height });
    }
  }
  return doc.save();
}

export const pdfName = (l: Letter) =>
  `Offer letter - ${l.name.replace(/[^\p{L}\p{N} .'-]/gu, "").trim() || "Quietora Labs"}.pdf`;
