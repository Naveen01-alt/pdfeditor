import { NextResponse } from "next/server";
import { exec } from "child_process";
import { promisify } from "util";
import fs from "fs";
import path from "path";

export const runtime = "nodejs";

const execAsync = promisify(exec);

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const password = formData.get("password") as string;

    if (!file || !password) {
      return NextResponse.json(
        { error: "File and password required" },
        { status: 400 }
      );
    }

    const inputPath = path.join("/tmp", `locked-${Date.now()}.pdf`);
    const outputPath = path.join("/tmp", `unlocked-${Date.now()}.pdf`);

    const buffer = Buffer.from(await file.arrayBuffer());
    fs.writeFileSync(inputPath, buffer);

    // REAL PDF UNLOCK
    await execAsync(
      `qpdf --password="${password}" --decrypt "${inputPath}" "${outputPath}"`
    );

    const unlockedPdf = fs.readFileSync(outputPath);

    fs.unlinkSync(inputPath);
    fs.unlinkSync(outputPath);

    return new Response(unlockedPdf, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="unlocked.pdf"',
      },
    });
  } catch (err: any) {
    console.error("Unlock error:", err);

    return NextResponse.json(
      { error: "Wrong password or corrupted PDF" },
      { status: 500 }
    );
  }
}
