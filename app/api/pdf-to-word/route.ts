import { Document, Packer, Paragraph, TextRun, BorderStyle } from "docx";
// @ts-ignore - pdf-parse doesn't have TypeScript definitions
import pdfParse from "pdf-parse";

export const runtime = "nodejs";

interface PDFContent {
  text: string;
  metadata: any;
  numpages: number;
}

async function extractPDFContent(pdfBuffer: Buffer): Promise<PDFContent> {
  const data = await pdfParse(pdfBuffer);
  return {
    text: data.text,
    metadata: data.metadata,
    numpages: data.numpages,
  };
}

function formatTextToDocx(text: string, title?: string): Document {
  const paragraphs: Paragraph[] = [];

  // Add title if provided
  if (title) {
    paragraphs.push(
      new Paragraph({
        text: title,
        heading: "Heading1",
        spacing: { after: 400 },
        border: {
          bottom: {
            color: "0066CC",
            space: 1,
            style: BorderStyle.SINGLE,
            size: 12,
          },
        },
      })
    );
  }

  // Split text into paragraphs and process
  const lines = text.split("\n").filter((line) => line.trim());

  // Group consecutive lines into paragraphs
  let currentParagraph: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();

    // Detect headings (all caps or followed by newline)
    if (trimmed.length > 0) {
      currentParagraph.push(trimmed);

      // Create paragraph every 5 lines or on empty line
      if (currentParagraph.length >= 5 || trimmed.endsWith(":")) {
        const paraText = currentParagraph.join(" ");
        const isHeading =
          paraText.length < 100 &&
          (paraText === paraText.toUpperCase() || paraText.endsWith(":"));

        if (isHeading) {
          paragraphs.push(
            new Paragraph({
              children: [
                new TextRun({
                  text: paraText,
                  bold: true,
                }),
              ],
              heading: "Heading2",
              spacing: { before: 200, after: 200 },
            })
          );
        } else {
          paragraphs.push(
            new Paragraph({
              text: paraText,
              spacing: { line: 360, after: 200 },
            })
          );
        }

        currentParagraph = [];
      }
    }
  }

  // Add remaining content
  if (currentParagraph.length > 0) {
    paragraphs.push(
      new Paragraph({
        text: currentParagraph.join(" "),
        spacing: { line: 360, after: 200 },
      })
    );
  }

  // Ensure we have at least one paragraph
  if (paragraphs.length === 0) {
    paragraphs.push(
      new Paragraph({
        text: text || "No content extracted from PDF",
      })
    );
  }

  return new Document({
    sections: [
      {
        properties: {},
        children: paragraphs,
      },
    ],
  });
}

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;

    if (!file || !(file instanceof File)) {
      return new Response("No PDF file provided", { status: 400 });
    }

    if (!file.type.includes("pdf")) {
      return new Response("File must be a PDF", { status: 400 });
    }

    // Convert File to Buffer
    const arrayBuffer = await file.arrayBuffer();
    const pdfBuffer = Buffer.from(arrayBuffer);

    // Extract content from PDF
    const content = await extractPDFContent(pdfBuffer);

    if (!content.text || content.text.trim().length === 0) {
      return new Response(
        "Could not extract text from PDF. Please ensure the PDF contains selectable text.",
        { status: 400 }
      );
    }

    // Create Word document
    const doc = formatTextToDocx(
      content.text,
      `Converted from: ${file.name.replace(".pdf", "")}`
    );

    // Generate DOCX buffer
    const docxBuffer = await Packer.toBuffer(doc);

    // Return as downloadable file
    return new Response(Buffer.from(docxBuffer), {
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "Content-Disposition": `attachment; filename="${file.name.replace(".pdf", ".docx")}"`,
      },
    });
  } catch (error) {
    console.error("PDF-to-Word conversion error:", error);

    const errorMsg =
      error instanceof Error ? error.message : "Conversion failed";
    return new Response(`Conversion error: ${errorMsg}`, {
      status: 500,
    });
  }
}
