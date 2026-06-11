"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import FileDropzone from "@/app/components/FileDropzone";
import ProgressBar from "@/app/components/ProgressBar";
import ToolHeader from "@/app/components/ToolHeader";
import Link from "next/link";

export default function PdfToExcelPage() {
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<
    "idle" | "uploading" | "processing" | "done" | "error"
  >("idle");
  const [progress, setProgress] = useState(0);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const filePreview = file
    ? {
        name: file.name,
        size: (file.size / 1024 / 1024).toFixed(2),
      }
    : null;

  async function handleConvert() {
    if (!file) return;

    setStatus("uploading");
    setProgress(0);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      setProgress(30);
      setStatus("processing");

      const response = await fetch("/api/pdf-to-excel", {
        method: "POST",
        body: formData,
      });

      setProgress(80);

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || "Conversion failed");
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      setDownloadUrl(url);
      setProgress(100);
      setStatus("done");
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Conversion failed";
      setError(errorMsg);
      setStatus("error");
      setProgress(0);
    }
  }

  function handleDownload() {
    if (!downloadUrl || !file) return;
    const link = document.createElement("a");
    link.href = downloadUrl;
    link.download = file.name.replace(".pdf", ".xlsx");
    link.click();
  }

  function handleReset() {
    setFile(null);
    setStatus("idle");
    setProgress(0);
    setDownloadUrl(null);
    setError(null);
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 relative overflow-hidden">
      {/* Animated background orbs */}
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
        <motion.div
          className="absolute w-96 h-96 bg-gradient-to-r from-pink-600/20 to-orange-600/20 rounded-full blur-3xl"
          animate={{ x: [0, 50, 0], y: [0, 60, 0] }}
          transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
          style={{ top: "50%", left: "20%" }}
        />
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <ToolHeader
          icon="📊"
          title="PDF to Excel"
          subtitle="Extract tables and data from PDFs into professional Excel spreadsheets"
        />

        {/* Features Grid */}
        <motion.div
          className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
        >
          {[
            {
              icon: "⚡",
              title: "Lightning Fast",
              desc: "Convert in seconds",
            },
            {
              icon: "🎯",
              title: "Accurate",
              desc: "Preserves all data formats",
            },
            {
              icon: "🔒",
              title: "Secure",
              desc: "No data stored online",
            },
          ].map((feature, i) => (
            <motion.div
              key={i}
              className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-4 sm:p-6 hover:border-purple-500 transition-colors"
              whileHover={{ scale: 1.05, y: -5 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <div className="text-3xl sm:text-4xl mb-2">{feature.icon}</div>
              <h3 className="text-white font-bold mb-1">{feature.title}</h3>
              <p className="text-sm text-slate-300">{feature.desc}</p>
            </motion.div>
          ))}
        </motion.div>

        {/* Main Content */}
        <AnimatePresence mode="wait">
          {status === "idle" && !file && (
            <motion.div
              key="upload"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <FileDropzone
                multiple={false}
                onFiles={(files) => {
                  setFile(files[0]);
                  setError(null);
                }}
              />
            </motion.div>
          )}

          {file && status === "idle" && (
            <motion.div
              key="preview"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              {/* File Preview Card */}
              <motion.div
                className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-6 sm:p-8"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <div className="flex items-center gap-4">
                  <div className="text-5xl">📄</div>
                  <div className="flex-1">
                    <h3 className="text-lg sm:text-xl font-semibold text-white mb-1">
                      {filePreview?.name}
                    </h3>
                    <p className="text-slate-300 text-sm">
                      {filePreview?.size} MB
                    </p>
                  </div>
                  <motion.button
                    onClick={() => setFile(null)}
                    className="px-4 py-2 bg-red-600/20 hover:bg-red-600/40 text-red-300 rounded-lg transition-colors"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    Remove
                  </motion.button>
                </div>
              </motion.div>

              {/* Convert Button */}
              <motion.button
                onClick={handleConvert}
                disabled={status !== "idle"}
                className="w-full py-4 px-6 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-all duration-200 text-lg flex items-center justify-center gap-2"
                whileHover={status === "idle" ? { scale: 1.02 } : {}}
                whileTap={status === "idle" ? { scale: 0.98 } : {}}
              >
                <motion.span
                  animate={status !== "idle" ? { rotate: 360 } : {}}
                  transition={{
                    duration: 1.5,
                    repeat: Infinity,
                    ease: "linear",
                  }}
                >
                  ✨
                </motion.span>
                {status === "idle" ? "Convert to Excel" : "Converting..."}
              </motion.button>
            </motion.div>
          )}

          {(status === "uploading" || status === "processing") && (
            <motion.div
              key="processing"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              <motion.div
                className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-8 text-center"
                initial={{ scale: 0.95 }}
                animate={{ scale: 1 }}
              >
                <motion.div
                  className="text-6xl mb-6"
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                >
                  ⚙️
                </motion.div>
                <h3 className="text-2xl font-bold text-white mb-2">
                  Converting PDF to Excel
                </h3>
                <p className="text-slate-300 mb-6">
                  {status === "uploading" ? "Uploading file..." : "Processing conversion..."}
                </p>
                <ProgressBar progress={progress} />
              </motion.div>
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
              <motion.div
                className="bg-red-950/50 border border-red-800 rounded-2xl p-6 sm:p-8"
                initial={{ scale: 0.95 }}
                animate={{ scale: 1 }}
              >
                <div className="flex gap-4">
                  <div className="text-4xl">⚠️</div>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-red-300 mb-2">
                      Conversion Failed
                    </h3>
                    <p className="text-red-200 text-sm mb-4">{error}</p>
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
              </motion.div>
            </motion.div>
          )}

          {status === "done" && downloadUrl && (
            <motion.div
              key="success"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              {/* Success Card */}
              <motion.div
                className="bg-emerald-950/50 border border-emerald-800 rounded-2xl p-6 sm:p-8"
                initial={{ scale: 0.95 }}
                animate={{ scale: 1 }}
              >
                <div className="text-center">
                  <motion.div
                    className="text-6xl mb-4"
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ duration: 0.5 }}
                  >
                    ✅
                  </motion.div>
                  <h3 className="text-2xl font-bold text-emerald-300 mb-2">
                    Conversion Complete!
                  </h3>
                  <p className="text-emerald-200 mb-6">
                    Your PDF has been successfully converted to Excel
                  </p>
                </div>
              </motion.div>

              {/* Download Button */}
              <motion.button
                onClick={handleDownload}
                className="w-full py-4 px-6 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-bold rounded-xl transition-all text-lg flex items-center justify-center gap-2"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <motion.span
                  animate={{ y: [0, 5, 0] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                >
                  ⬇️
                </motion.span>
                Download Excel File
              </motion.button>

              {/* Secondary Actions */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <motion.button
                  onClick={handleReset}
                  className="py-3 px-4 bg-slate-700/50 hover:bg-slate-600 text-white font-semibold rounded-lg transition-colors"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Convert Another
                </motion.button>
                <Link
                  href="/"
                  className="py-3 px-4 bg-slate-700/50 hover:bg-slate-600 text-white font-semibold rounded-lg transition-colors text-center"
                >
                  Back to Tools
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
