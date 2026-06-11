import { writeFile, readFile, unlink, mkdtemp, rmdir } from "fs/promises";
import { tmpdir } from "os";
import { join } from "path";
import { randomUUID } from "crypto";
import { execFile } from "child_process";
import { promisify } from "util";
import { PDFDocument } from "pdf-lib";

const execFileAsync = promisify(execFile);

export const runtime = "nodejs";

async function findGhostscript(): Promise<string | null> {
  const candidates = ["gswin64c", "gs", "gswin32c"];
  for (const c of candidates) {
    try {
      await execFileAsync(c, ["-v"]);
      return c;
    } catch {
      // try next
    }
  }
  return null;
}

function mapLevelToPreset(level: string, ratio?: number) {
  // If ratio (target/original) provided, pick preset accordingly
  if (typeof ratio === "number") {
    if (ratio < 0.35) return "/screen";
    if (ratio < 0.7) return "/ebook";
    return "/printer";
  }

  const presetMap: Record<string, string> = {
    low: "/screen",
    medium: "/ebook",
    high: "/printer",
  };

  return presetMap[level] || "/ebook";
}

export async function POST(req: Request) {
  try {
    const formData = await req.formData();

    // support both single `file` and multiple `files`
    const files = (formData.getAll("files").length
      ? formData.getAll("files")
      : formData.getAll("file")) as File[];

    if (!files || files.length === 0) {
      return new Response("No files provided", { status: 400 });
    }

    const level = String(formData.get("level") || "medium");
    const targetSizeStr = formData.get("targetSize");
    const targetTotal = targetSizeStr ? parseInt(String(targetSizeStr), 10) : undefined;
    const useAI = !!formData.get("use_ai");

    const gsBin = await findGhostscript();

    const compressedBuffers: Uint8Array[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i] as File;
      const fileBytes = new Uint8Array(await file.arrayBuffer());
      const perFileTarget = targetTotal && files.length > 1 ? Math.floor(targetTotal / files.length) : targetTotal;

      // If Ghostscript available, use it (best results). Choose preset based on per-file target ratio.
      if (gsBin) {
        const ratio = perFileTarget ? perFileTarget / fileBytes.byteLength : undefined;
        const preset = mapLevelToPreset(level, ratio);

        const tmp = await mkdtemp(join(tmpdir(), "gs-") );
        const inPath = join(tmp, `${randomUUID()}.pdf`);
        const outPath = join(tmp, `${randomUUID()}-out.pdf`);

        try {
          await writeFile(inPath, Buffer.from(fileBytes));

          const args = [
            "-sDEVICE=pdfwrite",
            "-dCompatibilityLevel=1.4",
            `-dPDFSETTINGS=${preset}`,
            "-dNOPAUSE",
            "-dBATCH",
            "-dQUIET",
            `-sOutputFile=${outPath}`,
            inPath,
          ];

          await execFileAsync(gsBin, args, { timeout: 30000 });

          const outBuf = await readFile(outPath);
          compressedBuffers.push(new Uint8Array(outBuf));
        } catch (e) {
          console.error("Ghostscript failed for file, falling back:", e);
          // fallback: use original bytes
          compressedBuffers.push(fileBytes);
        } finally {
          try { await unlink(inPath).catch(()=>{}); } catch {}
          try { await unlink(outPath).catch(()=>{}); } catch {}
          try { await rmdir(tmp).catch(()=>{}); } catch {}
        }
      } else {
        // No Ghostscript available: try light optimization with pdf-lib (save with object streams)
        try {
          const pdf = await PDFDocument.load(fileBytes);
          const out = await pdf.save({ useObjectStreams: true });
          compressedBuffers.push(out);
        } catch (e) {
          console.error("pdf-lib fallback failed:", e);
          compressedBuffers.push(fileBytes);
        }
      }
    }

    // If only one file, return it directly
    if (compressedBuffers.length === 1) {
      const buf = Buffer.from(compressedBuffers[0]);
      return new Response(buf, {
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": 'attachment; filename="compressed.pdf"',
        },
      });
    }

    // Merge multiple compressed PDFs into one
    try {
      const merged = await PDFDocument.create();
      for (const bytes of compressedBuffers) {
        const src = await PDFDocument.load(bytes);
        const pages = await merged.copyPages(src, src.getPageIndices());
        pages.forEach((p) => merged.addPage(p));
      }

      const mergedBytes = await merged.save();
      const buf = Buffer.from(mergedBytes);
      return new Response(buf, {
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": 'attachment; filename="compressed-merged.pdf"',
        },
      });
    } catch (e) {
      console.error("Merging compressed PDFs failed:", e);
      // fallback: zip or return first file — return first file
      const buf = Buffer.from(compressedBuffers[0]);
      return new Response(buf, {
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": 'attachment; filename="compressed.pdf"',
        },
      });
    }
  } catch (err) {
    console.error("Compression route error:", err);
    return new Response("Compression failed", { status: 500 });
  }
}

