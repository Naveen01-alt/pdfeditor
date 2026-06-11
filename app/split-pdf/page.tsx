"use client";

import { useEffect, useState } from "react";
import FileDropzone from "@/app/components/FileDropzone";
import ActionButton from "@/app/components/ActionButton";
import SplitSidebar from "@/app/split-pdf/SplitSidebar";
import RangeEditor from "@/app/split-pdf/RangeEditor";
import { PDFDocument } from "pdf-lib";
import JSZip from "jszip";

type Range = { id: number; from: number; to: number };

export default function SplitPDFPage() {
  const [file, setFile] = useState<File | null>(null);
  const [bytes, setBytes] = useState<ArrayBuffer | null>(null);
  const [totalPages, setTotalPages] = useState<number | null>(null);

  const [mode, setMode] = useState<string>("range");

  const [from, setFrom] = useState(1);
  const [to, setTo] = useState(1);

  const [ranges, setRanges] = useState<Range[]>([
    { id: 1, from: 1, to: 1 },
  ]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (e) => {
      const arrayBuffer = e.target?.result as ArrayBuffer;
      setBytes(arrayBuffer);
      try {
        const pdf = await PDFDocument.load(arrayBuffer);
        const count = pdf.getPageCount();
        setTotalPages(count);
        setFrom(1);
        setTo(count);
        setRanges([{ id: 1, from: 1, to: count }]);
      } catch (err) {
        setError("Unable to read PDF");
      }
    };
    reader.readAsArrayBuffer(file);
  }, [file]);

  function updateRange(index: number, next: Range) {
    setRanges((prev) => prev.map((r, i) => (i === index ? next : r)));
  }

  function addRange() {
    setRanges((prev) => [
      ...prev,
      { id: prev.length + 1, from: prev[prev.length - 1].to + 1, to: prev[prev.length - 1].to + 1 },
    ]);
  }

  function removeRange(index: number) {
    setRanges((prev) => prev.filter((_, i) => i !== index));
  }

  function downloadBlob(filename: string, blob: Blob) {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    window.URL.revokeObjectURL(url);
  }

  async function splitPdfClient() {
    if (!bytes) return;
    setLoading(true);
    setError("");

    try {
      const src = await PDFDocument.load(bytes);

      if (mode === "range") {
        if (!Number.isInteger(from) || !Number.isInteger(to) || from < 1 || to < from) {
          setError("Invalid range");
          return;
        }

        const out = await PDFDocument.create();
        const indexes = Array.from({ length: to - from + 1 }, (_, i) => from - 1 + i);
        const pages = await out.copyPages(src, indexes);
        pages.forEach((p) => out.addPage(p));
        const outBytes = await out.save();
        const blob = new Blob([outBytes.buffer as ArrayBuffer], { type: "application/pdf" });
        downloadBlob(`${file?.name.replace(/\.pdf$/i, "")}-pages-${from}-to-${to}.pdf`, blob);
      } else {
        const zip = new JSZip();

        if (mode === "each") {
          const count = src.getPageCount();
          for (let i = 0; i < count; i++) {
            const out = await PDFDocument.create();
            const [p] = await out.copyPages(src, [i]);
            out.addPage(p);
            const outBytes = await out.save();
            zip.file(`${file?.name.replace(/\.pdf$/i, "")}-page-${i + 1}.pdf`, outBytes);
          }
        } else if (mode === "multi") {
          for (let i = 0; i < ranges.length; i++) {
            const r = ranges[i];
            if (!Number.isInteger(r.from) || !Number.isInteger(r.to) || r.from < 1 || r.to < r.from) continue;
            const out = await PDFDocument.create();
            const indexes = Array.from({ length: r.to - r.from + 1 }, (_, k) => r.from - 1 + k);
            const pages = await out.copyPages(src, indexes);
            pages.forEach((p) => out.addPage(p));
            const outBytes = await out.save();
            zip.file(`${file?.name.replace(/\.pdf$/i, "")}-range-${r.from}-to-${r.to}.pdf`, outBytes);
          }
        }

        const content = await zip.generateAsync({ type: "blob" });
        downloadBlob(`${file?.name.replace(/\.pdf$/i, "")}-split.zip`, content);
      }
    } catch (err: any) {
      console.error(err);
      setError(err?.message || "Split failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="py-12 px-4">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-4 gap-6">
        <header className="lg:col-span-4">
          <h1 className="text-3xl font-bold">Split PDF</h1>
          <p className="text-sm text-gray-500 mt-1">Split your PDF by page ranges or extract individual pages.</p>
        </header>

        <div className="lg:col-span-1">
          <SplitSidebar mode={mode} setMode={setMode} />
        </div>

        <main className="lg:col-span-3 bg-white rounded-xl shadow p-6">
          {!file && (
            <FileDropzone multiple={false} onFiles={(files) => setFile(files[0])} />
          )}

          {file && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="font-semibold">{file.name}</p>
                  <p className="text-sm text-gray-500">{totalPages ? `${totalPages} pages` : "Loading..."}</p>
                </div>
                <div className="text-right">
                  <ActionButton className="bg-indigo-600 hover:bg-indigo-700" label={loading ? "Working..." : "Split PDF"} onClick={splitPdfClient} disabled={loading} />
                </div>
              </div>

              {mode === "range" && (
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="text-sm block mb-1 text-indigo-600 font-medium">From</label>
                    <input type="number" min={1} max={totalPages ?? undefined} value={from} onChange={(e) => setFrom(+e.target.value)} className="w-full border rounded-lg px-3 py-2 text-black border-indigo-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-100" />
                  </div>
                  <div>
                    <label className="text-sm block mb-1 text-indigo-600 font-medium">To</label>
                    <input type="number" min={from} max={totalPages ?? undefined} value={to} onChange={(e) => setTo(+e.target.value)} className="w-full border rounded-lg px-3 py-2 text-black border-indigo-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-100" />
                  </div>
                </div>
              )}

              {mode === "multi" && (
                <div className="mb-4">
                  {ranges.map((r, i) => (
                    <div key={r.id} className="flex items-start gap-3">
                      <div className="flex-1">
                        <RangeEditor range={r} index={i} onChange={(next) => updateRange(i, next)} />
                      </div>
                      <div className="mt-2">
                        <button className="text-sm text-red-600" onClick={() => removeRange(i)}>Remove</button>
                      </div>
                    </div>
                  ))}

                  <button className="mt-2 text-sm text-blue-600" onClick={addRange}>Add range</button>
                </div>
              )}

              {mode === "each" && (
                <p className="text-sm text-gray-600 mb-4">Each page will be exported as its own PDF and downloaded as a ZIP.</p>
              )}

              {error && <p className="text-red-600 mt-2">{error}</p>}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
