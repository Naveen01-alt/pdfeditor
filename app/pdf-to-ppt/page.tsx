"use client";
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import FileDropzone from "@/app/components/FileDropzone";
import ToolHeader from "@/app/components/ToolHeader";
import ProgressBar from "@/app/components/ProgressBar";

export default function PdfToPptPage() {
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState<"idle" | "uploading" | "done" | "error">("idle");
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [filename, setFilename] = useState<string | null>(null);

  function handleFiles(files: File[]) {
    const f = files?.[0] ?? null;
    setFile(f);
    setDownloadUrl(null);
    setStatus("idle");
    setProgress(0);
  }

  function upload() {
    if (!file) return;
    setStatus("uploading");
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/pdf-to-ppt");
    xhr.responseType = "blob";
    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable) setProgress(Math.round((ev.loaded / ev.total) * 100));
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        const blob = xhr.response;
        const url = URL.createObjectURL(blob);
        setDownloadUrl(url);
        setFilename(file.name.replace(/\.pdf$/i, ".pptx"));
        setStatus("done");
      } else {
        setStatus("error");
      }
    };
    xhr.onerror = () => setStatus("error");
    const form = new FormData();
    form.append("file", file, file.name);
    xhr.send(form);
  }

  function handleReset() {
    setFile(null);
    setStatus("idle");
    setProgress(0);
    setDownloadUrl(null);
    setFilename(null);
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute w-96 h-96 bg-gradient-to-r from-purple-600/20 to-pink-600/20 rounded-full blur-3xl"
          animate={{ x: [0, 100, 0], y: [0, -50, 0] }}
          transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
          style={{ top: "10%", left: "-10%" }}
        />
        <motion.div
          className="absolute w-96 h-96 bg-gradient-to-r from-blue-600/20 to-cyan-600/20 rounded-full blur-3xl"
          animate={{ x: [0, -100, 0], y: [0, 100, 0] }}
          transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
          style={{ bottom: "10%", right: "-10%" }}
        />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <ToolHeader
          icon="🎞️"
          title="PDF to PowerPoint"
          subtitle="Convert PDFs into clean, editable PowerPoint slides"
        />

        <AnimatePresence mode="wait">
          {status === "idle" && !file && (
            <motion.div
              key="upload"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <FileDropzone multiple={false} onFiles={handleFiles} />
            </motion.div>
          )}

          {file && status !== "uploading" && (
            <motion.div
              key="preview"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="space-y-6 mt-6"
            >
              <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-6 sm:p-8">
                <div className="flex items-center gap-4">
                  <div className="text-5xl">📄</div>
                  <div className="flex-1">
                    <h3 className="text-lg sm:text-xl font-semibold text-white mb-1">{file.name}</h3>
                    <p className="text-slate-300 text-sm">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                  </div>
                  <motion.button
                    onClick={handleReset}
                    className="px-4 py-2 bg-red-600/20 hover:bg-red-600/40 text-red-300 rounded-lg transition-colors"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    Remove
                  </motion.button>
                </div>
              </div>

              <div className="space-y-4">
                <motion.button
                  onClick={upload}
                  disabled={status !== "idle"}
                  className="w-full py-4 px-6 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-all duration-200 text-lg flex items-center justify-center gap-2"
                  whileHover={status === "idle" ? { scale: 1.02 } : {}}
                  whileTap={status === "idle" ? { scale: 0.98 } : {}}
                >
                  <span>✨</span>
                  {status === "idle" ? "Convert to PPTX" : "Converting..."}
                </motion.button>

                <div className="text-sm text-slate-400">Tip: For best results use selectable (text) PDFs.</div>
              </div>
            </motion.div>
          )}

          {status === "uploading" && (
            <motion.div
              key="processing"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="space-y-6 mt-6"
            >
              <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-8 text-center">
                <div className="text-6xl mb-6">⚙️</div>
                <h3 className="text-2xl font-bold text-white mb-2">Converting PDF to PowerPoint</h3>
                <p className="text-slate-300 mb-6">Uploading and creating slides...</p>
                <ProgressBar progress={progress} />
              </div>
            </motion.div>
          )}

          {status === "error" && (
            <motion.div
              key="error"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <div className="bg-red-950/50 border border-red-800 rounded-2xl p-6 sm:p-8">
                <div className="flex gap-4">
                  <div className="text-4xl">⚠️</div>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-red-300 mb-2">Conversion Failed</h3>
                    <p className="text-red-200 text-sm mb-4">There was an error converting your PDF.</p>
                    <motion.button
                      onClick={handleReset}
                      className="px-4 py-2 bg-red-600/30 hover:bg-red-600/50 text-red-300 rounded-lg transition-colors"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      Try Again
                    </motion.button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {status === "done" && downloadUrl && (
            <motion.div
              key="success"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="space-y-6 mt-6"
            >
              <div className="bg-emerald-950/50 border border-emerald-800 rounded-2xl p-6 sm:p-8 text-center">
                <div className="text-6xl mb-4">✅</div>
                <h3 className="text-2xl font-bold text-emerald-300 mb-2">Conversion Complete!</h3>
                <p className="text-emerald-200 mb-6">Your PDF has been converted to PowerPoint</p>
              </div>

              <motion.button
                onClick={() => {
                  if (!downloadUrl || !filename) return;
                  const link = document.createElement("a");
                  link.href = downloadUrl;
                  link.download = filename;
                  link.click();
                }}
                className="w-full py-4 px-6 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-bold rounded-xl transition-all text-lg flex items-center justify-center gap-2"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <span>⬇️</span>
                Download PPTX
              </motion.button>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <motion.button
                  onClick={handleReset}
                  className="py-3 px-4 bg-slate-700/50 hover:bg-slate-600 text-white font-semibold rounded-lg transition-colors"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Convert Another
                </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
