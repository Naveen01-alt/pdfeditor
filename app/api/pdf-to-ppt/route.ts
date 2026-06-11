import pdfParse from "pdf-parse";
import PptxGenJS from "pptxgenjs";

export const runtime = "nodejs";

async function extractText(buffer: Buffer) {
  const data = await pdfParse(buffer as any);
  return { text: data.text || "", metadata: data.metadata || {}, pages: data.numpages || 0 };
}

function splitIntoSlides(text: string) {
  // Prefer page separators if present
  if (text.includes("\f")) return text.split("\f").map((t) => t.trim()).filter(Boolean);
  // Otherwise split into ~1000-char chunks for slides
  const chunks: string[] = [];
  const size = 1000;
  for (let i = 0; i < text.length; i += size) chunks.push(text.slice(i, i + size).trim());
  return chunks.length ? chunks : ["(No selectable text found)"];
}

async function buildPptx(text: string, metadata: any, filename: string): Promise<Buffer> {
  const pptx = new PptxGenJS();
  pptx.author = metadata?.author || "";
  pptx.company = metadata?.producer || "";

  // Title slide
  const titleSlide = pptx.addSlide();
  titleSlide.addText(filename || "Converted PDF", { x: 0.5, y: 1.2, fontSize: 28, bold: true });
  titleSlide.addText(`Pages: ${metadata?.numpages ?? "N/A"}`, { x: 0.5, y: 2.2, fontSize: 14 });

  const slides = splitIntoSlides(text);
  for (const s of slides) {
    const slide = pptx.addSlide();
    slide.addText(s, { x: 0.5, y: 0.6, fontSize: 14, color: "363636", w: "90%", h: "80%", wrap: true });
  }

  // Return as Buffer
  const buffer = await pptx.write({ outputType: "arraybuffer" });
  return Buffer.from(buffer as any);
}

export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const file = form.get("file") as File | null;
    if (!file) return new Response("No file provided", { status: 400 });
    const name = (file as any).name || "file.pdf";
    if (!/\.pdf$/i.test(name)) return new Response("File must be a PDF", { status: 400 });

    const ab = await file.arrayBuffer();
    const buf = Buffer.from(ab);
    const extracted = await extractText(buf);
    if (!extracted.text || !extracted.text.trim()) return new Response("No selectable text found in PDF", { status: 400 });

    const pptx = await buildPptx(extracted.text, extracted.metadata, name);

    return new Response(Buffer.from(pptx), {
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
        "Content-Disposition": `attachment; filename="${name.replace(/\.pdf$/i, ".pptx")}"`,
      },
    });
  } catch (err) {
    console.error("pdf-to-ppt error:", err);
    const msg = err instanceof Error ? err.message : "Conversion failed";
    return new Response(msg, { status: 500 });
  }
}
