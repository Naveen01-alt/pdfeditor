"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PDFDocument } from "pdf-lib"; // Standard JS, no server needed!
import FileDropzone from "@/app/components/FileDropzone";
import ToolHeader from "@/app/components/ToolHeader";

export default function DeletePagesPage() {
  const [file, setFile] = useState<File | null>(null);
  const [pagesInput, setPagesInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);

  async function handleAction() {
    if (!file || !pagesInput) return;
    setLoading(true);

    try {
      // 1. Convert "1, 3, 5" string to [1, 3, 5] array
      const pageNumbersToDelete = pagesInput
        .split(",")
        .map((p) => p.trim())
        .filter((p) => p !== "")
        .map(Number)
        .filter((n) => !isNaN(n));

      // 2. Read the file locally
      const arrayBuffer = await file.arrayBuffer();
      const pdfDoc = await PDFDocument.load(arrayBuffer);
      const totalPages = pdfDoc.getPageCount();

      // 3. Filter and Sort Descending (CRITICAL)
      const validPages = pageNumbersToDelete
        .filter((p) => p > 0 && p <= totalPages)
        .sort((a, b) => b - a);

      if (validPages.length === 0) {
        throw new Error("No valid page numbers found for this PDF.");
      }
      if (validPages.length >= totalPages) {
        throw new Error("You cannot delete all pages. At least one must remain.");
      }

      // 4. Remove pages
      validPages.forEach((pageNum) => {
        pdfDoc.removePage(pageNum - 1);
      });

      // 5. Save and create download link locally
      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      setDownloadUrl(url);

    } catch (err: any) {
      alert(err.message || "An error occurred while processing the PDF.");
    } finally {
      setLoading(false);
    }
  }

  const reset = () => {
    if (downloadUrl) URL.revokeObjectURL(downloadUrl);
    setFile(null);
    setPagesInput("");
    setDownloadUrl(null);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white p-8">
      <ToolHeader icon="✂️" title="Delete Pages" subtitle="Browser-side processing (No file size limits!)" />

      <div className="max-w-xl mx-auto mt-10">
        <AnimatePresence mode="wait">
          {!file && !downloadUrl ? (
            <motion.div key="upload" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <FileDropzone multiple={false} onFiles={(f) => setFile(f[0])} />
            </motion.div>
          ) : !downloadUrl ? (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-slate-800 p-8 rounded-3xl border border-slate-700 shadow-2xl">
              <div className="mb-6 p-4 bg-slate-900/50 rounded-xl border border-slate-700 flex justify-between items-center">
                <span className="truncate text-sm font-medium pr-4">{file?.name}</span>
                <button onClick={reset} className="text-rose-400 text-xs font-bold uppercase shrink-0">Change</button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-2 tracking-widest">Pages to remove</label>
                  <input
                    type="text"
                    placeholder="e.g. 1, 3, 5"
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl p-4 focus:ring-2 focus:ring-rose-500 outline-none transition-all"
                    value={pagesInput}
                    onChange={(e) => setPagesInput(e.target.value)}
                  />
                  <p className="mt-2 text-xs text-slate-500 italic">Separate page numbers with commas.</p>
                </div>

                <button
                  onClick={handleAction}
                  disabled={loading || !pagesInput}
                  className="w-full py-4 bg-rose-600 hover:bg-rose-500 disabled:opacity-50 rounded-xl font-bold text-lg shadow-lg"
                >
                  {loading ? "Processing locally..." : "Remove Pages"}
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center p-10 bg-emerald-900/10 border border-emerald-500/20 rounded-3xl">
              <div className="text-6xl mb-4 text-emerald-500">✓</div>
              <h2 className="text-2xl font-bold text-emerald-400 mb-6">Process Complete!</h2>
              <button
                onClick={() => {
                  const a = document.createElement("a");
                  a.href = downloadUrl;
                  a.download = `edited_${file?.name}`;
                  a.click();
                }}
                className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 rounded-xl font-bold transition-all shadow-lg shadow-emerald-900/40"
              >
                Download Edited PDF
              </button>
              <button onClick={reset} className="mt-4 text-sm text-slate-500 underline">Start Over</button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}