import pdfParse from "pdf-parse";
import { Workbook } from "exceljs";

export const runtime = "nodejs";

interface PDFContent {
  text: string;
  metadata: any;
  numpages: number;
}

async function extractPDFContent(pdfBuffer: Buffer): Promise<PDFContent> {
  const data = await pdfParse(pdfBuffer as any);
  return {
    text: data.text || "",
    metadata: data.metadata || {},
    numpages: data.numpages || 0,
  };
}

function parseTableData(text: string): string[][] {
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  const rows: string[][] = [];
  for (const line of lines) {
    const cells = line.split(/\t+|\s{2,}/).map((c) => c.trim()).filter(Boolean);
    if (cells.length) rows.push(cells);
  }
  if (rows.length) return rows;
  return [["No table-like data found"], [text.slice(0, 200)]];
}

async function generateExcelWorkbook(text: string, metadata: any, filename: string): Promise<Uint8Array> {
  const workbook = new Workbook();

  const metaSheet = workbook.addWorksheet("Metadata");
  metaSheet.columns = [
    { header: "Property", key: "property", width: 20 },
    { header: "Value", key: "value", width: 40 },
  ];
  metaSheet.addRow({ property: "Source File", value: filename });
  metaSheet.addRow({ property: "Pages", value: metadata?.numpages ?? "N/A" });
  metaSheet.addRow({ property: "Title", value: metadata?.title ?? "N/A" });
  metaSheet.addRow({ property: "Author", value: metadata?.author ?? "N/A" });
  metaSheet.getRow(1).font = { bold: true } as any;

  const dataSheet = workbook.addWorksheet("Extracted Data");
  const table = parseTableData(text);

  const headerRow = table[0] || ["Column 1"];
  dataSheet.columns = headerRow.map((h, i) => ({ header: String(h).slice(0, 30), key: `c${i}`, width: Math.min(Math.max(String(h).length + 2, 12), 50) }));

  for (let r = 1; r < table.length; r++) {
    const row = table[r];
    const obj: any = {};
    for (let c = 0; c < headerRow.length; c++) {
      obj[`c${c}`] = row[c] ?? "";
    }
    dataSheet.addRow(obj);
  }

  dataSheet.getRow(1).font = { bold: true } as any;
  dataSheet.eachRow((row: any) => {
    row.eachCell((cell: any) => {
      cell.border = {
        top: { style: "thin" },
        left: { style: "thin" },
        bottom: { style: "thin" },
        right: { style: "thin" },
      };
    });
  });

  const rawSheet = workbook.addWorksheet("Raw Text");
  rawSheet.columns = [{ header: "Content", key: "content", width: 100 }];
  const chunks = text.match(/[\s\S]{1,200}/g) || [];
  for (const ch of chunks) rawSheet.addRow({ content: ch.trim() });

  const buf = await workbook.xlsx.writeBuffer();
  return new Uint8Array(buf as any);
}

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    if (!file) return new Response("No PDF file provided", { status: 400 });
    // In some runtimes `file.type` may be empty; check filename as fallback
    const name = (file as any).name || "file.pdf";
    const type = (file as any).type || "";
    if (!type.includes("pdf") && !/\.pdf$/i.test(name)) return new Response("File must be a PDF", { status: 400 });

    const arrayBuffer = await file.arrayBuffer();
    const pdfBuffer = Buffer.from(arrayBuffer);

    const content = await extractPDFContent(pdfBuffer);
    if (!content.text || !content.text.trim()) return new Response("No selectable text found in PDF", { status: 400 });

    const excel = await generateExcelWorkbook(content.text, content.metadata, name);

    return new Response(Buffer.from(excel), {
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="${name.replace(/\.pdf$/i, ".xlsx" ) }"`,
      },
    });
  } catch (err) {
    console.error("PDF-to-Excel error:", err);
    const msg = err instanceof Error ? err.message : "Conversion failed";
    return new Response(msg, { status: 500 });
  }
}
