"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import FileDropzone from "@/app/components/FileDropzone";
import ToolHeader from "@/app/components/ToolHeader";

export default function RotatePDFPage() {
  const [file, setFile] = useState<File | null>(null);
  const [angle, setAngle] = useState(90);
  const [pages, setPages] = useState("");
  const [loading, setLoading] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);

  const rotationOptions = [
    { label: "Right", angle: 90, icon: "↻" },
    { label: "Reverse", angle: 180, icon: "↺" },
    { label: "Left", angle: 270, icon: "↷" },
  ];

  async function rotate() {
    if (!file) return;

    setLoading(true);
    const fd = new FormData();
    fd.append("file", file);
    fd.append("angle", String(angle));
    if (pages) fd.append("pages", pages);

    try {
      const res = await fetch("/api/rotate", {
        method: "POST",
        body: fd,
      });

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      setDownloadUrl(url);
    } catch (err) {
      console.error("Rotation failed:", err);
    }

    setLoading(false);
  }

  function handleDownload() {
    if (!downloadUrl) return;
    const a = document.createElement("a");
    a.href = downloadUrl;
    a.download = file?.name.replace(".pdf", "-rotated.pdf") || "rotated.pdf";
    a.click();
  }

  function handleReset() {
    setFile(null);
    setAngle(90);
    setPages("");
    setDownloadUrl(null);
    setLoading(false);
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 relative overflow-hidden">
      {/* Animated background orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute w-96 h-96 bg-gradient-to-r from-cyan-600/20 to-blue-600/20 rounded-full blur-3xl"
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

      {/* Content */}
      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <ToolHeader
          icon="🔄"
          title="Rotate PDF"
          subtitle="Rotate pages in your PDF with ease"
        />

        <AnimatePresence mode="wait">
          {!file && !downloadUrl && (
            <motion.div
              key="upload"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="mt-8"
            >
              <FileDropzone
                multiple={false}
                onFiles={(files) => setFile(files[0])}
              />
            </motion.div>
          )}

          {file && !downloadUrl && (
            <motion.div
              key="editor"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="mt-8 space-y-6"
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
                      {file.name}
                    </h3>
                    <p className="text-slate-300 text-sm">
                      {(file.size / 1024 / 1024).toFixed(2)} MB
                    </p>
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
              </motion.div>

              {/* Rotation Options */}
              <motion.div
                className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-6 sm:p-8"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <h3 className="text-white font-semibold mb-4">Select Rotation</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {rotationOptions.map((option) => (
                    <motion.button
                      key={option.angle}
                      onClick={() => setAngle(option.angle)}
                      className={`py-3 px-4 rounded-xl font-semibold transition-all text-lg flex items-center justify-center gap-2 ${
                        angle === option.angle
                          ? "bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-lg shadow-blue-600/50"
                          : "bg-slate-700/50 text-slate-300 hover:bg-slate-700 border border-slate-600"
                      }`}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <span>{option.icon}</span>
                      {option.label}
                    </motion.button>
                  ))}
                </div>
              </motion.div>

              {/* Pages Input */}
              <motion.div
                className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-6 sm:p-8"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <label className="block text-white font-semibold mb-3">
                  Pages to Rotate (Optional)
                </label>
                <input
                  placeholder="e.g., 1,3,5 or leave empty for all pages"
                  value={pages}
                  onChange={(e) => setPages(e.target.value)}
                  className="w-full bg-slate-700/50 border border-slate-600 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                />
              </motion.div>

              {/* Rotate Button */}
              <motion.button
                onClick={rotate}
                disabled={loading}
                className="w-full py-4 px-6 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-all duration-200 text-lg flex items-center justify-center gap-2"
                whileHover={!loading ? { scale: 1.02 } : {}}
                whileTap={!loading ? { scale: 0.98 } : {}}
              >
                {loading ? (
                  <>
                    <motion.span
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                    >
                      ⚙️
                    </motion.span>
                    Rotating...
                  </>
                ) : (
                  <>
                    <span>✨</span>
                    Rotate PDF
                  </>
                )}
              </motion.button>
            </motion.div>
          )}

          {downloadUrl && (
            <motion.div
              key="success"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="mt-8 space-y-6"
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
                    Rotation Complete!
                  </h3>
                  <p className="text-emerald-200 mb-6">
                    Your PDF has been successfully rotated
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
                Download Rotated PDF
              </motion.button>

              {/* Secondary Actions */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <motion.button
                  onClick={handleReset}
                  className="py-3 px-4 bg-slate-700/50 hover:bg-slate-600 text-white font-semibold rounded-lg transition-colors"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Rotate Another
                </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
