import { PDFDocument } from "pdf-lib";

export async function splitClient(file: File) {
  const bytes = await file.arrayBuffer();
  const pdf = await PDFDocument.load(bytes);

  return Promise.all(
    pdf.getPages().map(async (_, i) => {
      const doc = await PDFDocument.create();
      const [p] = await doc.copyPages(pdf, [i]);
      doc.addPage(p);
      const saved = await doc.save();
      return new Blob([Buffer.from(saved)], {
        type: "application/pdf",
      });
    })
  );
}
