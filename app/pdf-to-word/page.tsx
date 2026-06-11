"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import FileDropzone from "@/app/components/FileDropzone";
import ToolHeader from "@/app/components/ToolHeader";
import ProgressBar from "@/app/components/ProgressBar";

export default function PDFToWordPage() {
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<"idle" | "uploading" | "processing" | "done" | "error">("idle");
  const [progress, setProgress] = useState(0);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filePreview, setFilePreview] = useState<{
    name: string;
    size: string;
  } | null>(null);

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
  };

  function handleFilesAdded(files: File[]) {
    if (files.length > 0) {
      const selectedFile = files[0];
      setFile(selectedFile);
      setFilePreview({
        name: selectedFile.name,
        size: formatBytes(selectedFile.size),
      });
      setError(null);
    }
  }

  function removeFile() {
    setFile(null);
    setFilePreview(null);
    setDownloadUrl(null);
    setStatus("idle");
    setProgress(0);
  }

  async function handleConvert() {
    if (!file) return;

    try {
      setError(null);
      setStatus("uploading");
      setProgress(20);

      const formData = new FormData();
      formData.append("file", file);

      setProgress(40);
      setStatus("processing");

      const res = await fetch("/api/pdf-to-word", {
        method: "POST",
        body: formData,
      });

      setProgress(70);

      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(errorText || "Conversion failed");
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);

      setDownloadUrl(url);
      setProgress(100);
      setStatus("done");
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Conversion failed");
      setProgress(0);
    }
  }

  return (
    <section className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 py-20 px-4 sm:px-6">
      {/* Animated background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute top-20 left-10 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20"
          animate={{
            x: [0, 100, 0],
            y: [0, 50, 0],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
        <motion.div
          className="absolute top-40 right-10 w-72 h-72 bg-pink-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20"
          animate={{
            x: [0, -100, 0],
            y: [0, 100, 0],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      </div>

      <div className="max-w-4xl mx-auto relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <ToolHeader
            title="PDF to Word"
            subtitle="Convert your PDF documents to editable Word files instantly"
            icon="📄"
          />
        </motion.div>

        {/* Features */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-12"
        >
          {[
            { icon: "⚡", title: "Fast", desc: "Quick conversion" },
            { icon: "🎯", title: "Accurate", desc: "Preserves formatting" },
            { icon: "🔒", title: "Secure", desc: "Private processing" },
          ].map((feature, i) => (
            <motion.div
              key={i}
              whileHover={{ scale: 1.05 }}
              className="bg-gradient-to-br from-slate-800 to-slate-700 rounded-xl p-6 border border-slate-700 text-center"
            >
              <div className="text-4xl mb-2">{feature.icon}</div>
              <p className="text-white font-semibold text-sm">{feature.title}</p>
              <p className="text-slate-400 text-xs mt-1">{feature.desc}</p>
            </motion.div>
          ))}
        </motion.div>

        {/* Upload Area */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-12"
        >
          {!file ? (
            <FileDropzone multiple={false} onFiles={handleFilesAdded} />
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-gradient-to-r from-slate-800 to-slate-700 rounded-2xl p-8 border border-slate-700 shadow-xl backdrop-blur-xl"
            >
              {/* File Preview */}
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-4">
                  <motion.div
                    whileHover={{ rotate: 360 }}
                    transition={{ duration: 0.6 }}
                    className="w-14 h-14 bg-gradient-to-br from-red-500 to-orange-500 rounded-lg flex items-center justify-center text-white text-2xl flex-shrink-0"
                  >
                    📄
                  </motion.div>
                  <div>
                    <p className="text-white font-semibold text-lg">
                      {filePreview?.name}
                    </p>
                    <p className="text-slate-400 text-sm">{filePreview?.size}</p>
                  </div>
                </div>

                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={removeFile}
                  className="px-4 py-2 bg-red-500/20 hover:bg-red-500/40 text-red-400 rounded-lg font-medium transition"
                >
                  Remove
                </motion.button>
              </div>

              {/* Conversion Button */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleConvert}
                disabled={
                  status === "uploading" ||
                  status === "processing" ||
                  status === "done"
                }
                className="w-full py-4 rounded-xl font-semibold text-white bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-700 hover:to-purple-600 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl transition-all overflow-hidden relative"
              >
                <motion.span
                  className="absolute inset-0 bg-white/20"
                  initial={{ x: "-100%" }}
                  whileHover={{ x: "100%" }}
                  transition={{ duration: 0.5 }}
                />
                <span className="relative flex items-center justify-center gap-2">
                  {status === "idle" && (
                    <>
                      <span>Convert to Word</span>
                    </>
                  )}
                  {status === "uploading" && (
                    <>
                      <motion.span
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity }}
                      >
                        ⏳
                      </motion.span>
                      Uploading...
                    </>
                  )}
                  {status === "processing" && (
                    <>
                      <motion.span
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity }}
                      >
                        🔄
                      </motion.span>
                      Converting...
                    </>
                  )}
                  {status === "done" && (
                    <>
                      <motion.span
                        animate={{ scale: [1, 1.2, 1] }}
                        transition={{ duration: 0.5, repeat: Infinity }}
                      >
                        ✓
                      </motion.span>
                      Conversion Complete
                    </>
                  )}
                </span>
              </motion.button>

              {/* Info */}
              <div className="mt-6 p-4 bg-slate-700/50 rounded-lg border border-slate-600">
                <p className="text-slate-300 text-sm">
                  <span className="font-semibold">💡 Info:</span> Your PDF will
                  be converted with formatting preserved. Text-based PDFs work best.
                </p>
              </div>
            </motion.div>
          )}
        </motion.div>

        {/* Progress Bar */}
        <AnimatePresence>
          {status !== "idle" && status !== "done" && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mt-8"
            >
              <ProgressBar progress={progress} />
              <p className="text-center text-slate-400 text-sm mt-3">
                {progress}% Complete
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Error Message */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mt-6 p-4 bg-red-500/20 border border-red-500/50 rounded-xl text-red-400 text-sm text-center"
            >
              ⚠️ {error}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Download Button */}
        <AnimatePresence>
          {downloadUrl && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ type: "spring", stiffness: 100 }}
              className="mt-10"
            >
              <motion.a
                href={downloadUrl}
                download={`${file?.name.replace(".pdf", ".docx")}`}
                whileHover={{
                  scale: 1.02,
                  boxShadow: "0 0 30px rgba(168, 85, 247, 0.5)",
                }}
                whileTap={{ scale: 0.98 }}
                className="block text-center rounded-2xl bg-gradient-to-r from-green-600 to-green-500 text-white py-4 px-6 text-lg font-semibold shadow-lg transition-all"
              >
                <motion.span
                  animate={{
                    y: [0, -5, 0],
                  }}
                  transition={{
                    duration: 1.5,
                    repeat: Infinity,
                  }}
                  className="inline-block mr-2"
                >
                  ⬇️
                </motion.span>
                Download Word Document
              </motion.a>

              {/* Secondary Actions */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 20 }}
                transition={{ delay: 0.3 }}
                className="mt-6 flex flex-col sm:flex-row gap-4"
              >
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    removeFile();
                    setDownloadUrl(null);
                  }}
                  className="flex-1 py-3 rounded-xl font-semibold text-white bg-slate-700 hover:bg-slate-600 transition"
                >
                  Convert Another File
                </motion.button>

                <a
                  href="/"
                  className="flex-1 py-3 rounded-xl font-semibold text-white bg-slate-700 hover:bg-slate-600 transition text-center"
                >
                  Back to Tools
                </a>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
