import pdfjs from "./pdfjs";

export async function renderPdfPage(
  pdfBytes: ArrayBuffer,
  pageNumber: number
): Promise<string> {
  const pdf = await pdfjs.getDocument({ data: pdfBytes }).promise;
  const page = await pdf.getPage(pageNumber);

  const viewport = page.getViewport({ scale: 0.4 });
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d")!;

  canvas.width = viewport.width;
  canvas.height = viewport.height;

  await page.render({
    canvasContext: ctx,
    viewport,
    canvas,
  } as any).promise;

  return canvas.toDataURL("image/png");
}
