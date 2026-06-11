import { NextResponse } from "next/server";
import muhammara from "muhammara";
import { writeFile, readFile, unlink } from "fs/promises";
import path from "path";
import os from "os";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const timestamp = Date.now();
  const inputPath = path.join(os.tmpdir(), `in-${timestamp}.pdf`);
  const outputPath = path.join(os.tmpdir(), `out-${timestamp}.pdf`);

  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;
    const password = formData.get("password") as string;

    if (!file || !password) {
      return NextResponse.json({ error: "Missing file or password" }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    await writeFile(inputPath, buffer);

    // Muahmmary Encryption Logic
    // userPassword: Password to open
    // ownerPassword: Password to modify
    muhammara.recrypt(inputPath, outputPath, {
      userPassword: password,
      ownerPassword: password + "_admin",
      userProtectionFlag: 4, // 4 = Printing allowed, but password required to open
    });

    const protectedPdf = await readFile(outputPath);

    // Cleanup
    await unlink(inputPath);
    await unlink(outputPath);

    return new Response(protectedPdf, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="protected.pdf"`,
      },
    });
  } catch (err) {
    console.error("Encryption Error:", err);
    return NextResponse.json({ error: "Failed to encrypt PDF" }, { status: 500 });
  }
}