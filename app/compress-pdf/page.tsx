"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import FileDropzone from "@/app/components/FileDropzone";
import ToolHeader from "@/app/components/ToolHeader";
import ProgressBar from "@/app/components/ProgressBar";
import { usePdfTool } from "@/app/hooks/usePdfTool";

type CompressionLevel = "low" | "medium" | "high";
type SizeUnit = "KB" | "MB";

interface FileWithQuality {
  file: File;
  quality: CompressionLevel;
}

export default function CompressPDFPage() {
  const [files, setFiles] = useState<FileWithQuality[]>([]);
  const [qualityLevel, setQualityLevel] = useState<CompressionLevel>("medium");
  const [targetSize, setTargetSize] = useState<string>("");
  const [sizeUnit, setSizeUnit] = useState<SizeUnit>("MB");
  const [useTargetSize, setUseTargetSize] = useState(false);
  const { run, status, progress, downloadUrl, error, originalSize, downloadSize } = usePdfTool(
    "/api/compress"
  );
  const [useAI, setUseAI] = useState(false);

  const qualityDescriptions: Record<CompressionLevel, string> = {
    low: "Maximum compression, lower quality",
    medium: "Balanced compression and quality",
    high: "Minimal compression, best quality",
  };

  const qualityColors: Record<CompressionLevel, string> = {
    low: "from-orange-500 to-red-500",
    medium: "from-blue-500 to-indigo-500",
    high: "from-green-500 to-emerald-500",
  };

  function addFiles(newFiles: File[]) {
    const filesWithQuality = newFiles.map((file) => ({
      file,
      quality: qualityLevel,
    }));
    setFiles((prev) => [...prev, ...filesWithQuality]);
  }

  function removeFile(index: number) {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  }

  function updateFileQuality(index: number, quality: CompressionLevel) {
    setFiles((prev) => {
      const updated = [...prev];
      updated[index].quality = quality;
      return updated;
    });
  }

  function handleCompress() {
    const filesToCompress = files.map((fw) => fw.file);
    const perFileQuality = files.map((fw) => fw.quality);

    // Calculate target size in bytes if specified
    let targetSizeInBytes: number | undefined = undefined;
    if (useTargetSize && targetSize) {
      const sizeValue = parseFloat(targetSize);
      if (!isNaN(sizeValue) && sizeValue > 0) {
        targetSizeInBytes =
          sizeUnit === "MB" ? sizeValue * 1024 * 1024 : sizeValue * 1024;
      }
    }

    run(filesToCompress, qualityLevel, perFileQuality, targetSizeInBytes, useAI);
  }

  const totalSize = files.reduce((sum, fw) => sum + fw.file.size, 0);
  const formatBytes = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + " " + sizes[i];
  };

  return (
    <section className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 py-20 px-4 sm:px-6">
      {/* Animated background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute top-20 left-10 w-72 h-72 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20"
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
          className="absolute top-40 right-10 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20"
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
            title="Compress PDF"
            subtitle="Reduce file size while maintaining quality with advanced compression"
            icon="🗜️"
          />
        </motion.div>

        {/* Quality Level Selector */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="mt-12 bg-gradient-to-r from-slate-800 to-slate-700 rounded-2xl p-8 border border-slate-700 shadow-xl backdrop-blur-xl"
        >
          <h2 className="text-white text-lg font-semibold mb-6">
            Select Compression Level
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {(["low", "medium", "high"] as CompressionLevel[]).map((level) => (
              <motion.button
                key={level}
                onClick={() => setQualityLevel(level)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={`relative p-6 rounded-xl border-2 transition-all duration-300 ${
                  qualityLevel === level
                    ? "border-blue-400 bg-gradient-to-br " +
                      qualityColors[level] +
                      " shadow-lg shadow-blue-500/50"
                    : "border-slate-600 bg-slate-700 hover:border-slate-500"
                }`}
              >
                <div
                  className={`text-sm font-semibold capitalize ${
                    qualityLevel === level ? "text-white" : "text-slate-300"
                  }`}
                >
                  {level}
                </div>
                <div
                  className={`text-xs mt-2 ${
                    qualityLevel === level ? "text-white/90" : "text-slate-400"
                  }`}
                >
                  {qualityDescriptions[level]}
                </div>

                {/* Animated checkmark */}
                {qualityLevel === level && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute top-2 right-2 w-6 h-6 bg-white rounded-full flex items-center justify-center"
                  >
                    <span className="text-blue-600 font-bold">✓</span>
                  </motion.div>
                )}
              </motion.button>
            ))}
          </div>
        </motion.div>

        {/* Target Size Selector */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="mt-8 bg-gradient-to-r from-slate-800 to-slate-700 rounded-2xl p-8 border border-slate-700 shadow-xl backdrop-blur-xl"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-white text-lg font-semibold">
              Target File Size (Optional)
            </h2>
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={useTargetSize}
                onChange={(e) => setUseTargetSize(e.target.checked)}
                className="w-5 h-5 rounded border-slate-500 bg-slate-600 cursor-pointer"
              />
              <span className="text-slate-300 text-sm font-medium">
                Set target size
              </span>
            </label>
          </div>

          {useTargetSize && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 text-sm font-medium mb-2">
                    Size Value
                  </label>
                  <input
                    type="number"
                    value={targetSize}
                    onChange={(e) => setTargetSize(e.target.value)}
                    placeholder="Enter target size"
                    min="0"
                    step="0.1"
                    className="w-full bg-slate-600 text-white rounded-lg px-4 py-3 border border-slate-500 focus:border-blue-400 focus:outline-none transition placeholder-slate-400"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 text-sm font-medium mb-2">
                    Unit
                  </label>
                  <select
                    value={sizeUnit}
                    onChange={(e) => setSizeUnit(e.target.value as SizeUnit)}
                    className="w-full bg-slate-600 text-white rounded-lg px-4 py-3 border border-slate-500 focus:border-blue-400 focus:outline-none transition"
                  >
                    <option value="KB">Kilobytes (KB)</option>
                    <option value="MB">Megabytes (MB)</option>
                  </select>
                </div>
              </div>

              <div className="bg-slate-700/50 rounded-lg p-4 border border-slate-600">
                <p className="text-slate-300 text-sm">
                  <span className="font-semibold">💡 Tip:</span> The compression will automatically adjust to meet your target size. The system will reduce quality and image resolution as needed.
                </p>
              </div>
              <div className="mt-4 flex items-center gap-4">
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={useAI} onChange={(e) => setUseAI(e.target.checked)} className="w-4 h-4" />
                  <span className="text-slate-300">AI Smart Compression</span>
                </label>
                <p className="text-slate-400 text-sm">AI mode analyzes images and reduces resolution intelligently.</p>
              </div>
            </motion.div>
          )}

          {!useTargetSize && (
            <p className="text-slate-400 text-sm italic">
              Use quality level above to control compression, or enable target size mode for automatic optimization.
            </p>
          )}
        </motion.div>

        {/* Dropzone */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-10"
        >
          <FileDropzone multiple onFiles={addFiles} />
        </motion.div>

        {/* File List with Quality Controls */}
        <AnimatePresence>
          {files.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              transition={{ delay: 0.1 }}
              className="mt-10"
            >
              <div className="bg-gradient-to-r from-slate-800 to-slate-700 rounded-2xl p-8 border border-slate-700 shadow-xl backdrop-blur-xl">
                <h3 className="text-white text-lg font-semibold mb-6">
                  Files to Compress ({files.length})
                </h3>

                <div className="space-y-4 max-h-96 overflow-y-auto">
                  {files.map((fw, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      className="flex items-center justify-between bg-slate-700/50 rounded-xl p-4 border border-slate-600 hover:border-slate-500 transition"
                    >
                      <div className="flex items-center gap-3 flex-1">
                        <motion.div
                          whileHover={{ rotate: 360 }}
                          transition={{ duration: 0.6 }}
                          className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-red-500 to-orange-500 rounded-lg flex items-center justify-center text-white text-lg"
                        >
                          📄
                        </motion.div>
                        <div className="flex-1 min-w-0">
                          <p className="text-white font-medium truncate">
                            {fw.file.name}
                          </p>
                          <p className="text-slate-400 text-sm">
                            {formatBytes(fw.file.size)}
                          </p>
                        </div>
                      </div>

                      {/* Quality selector for individual file */}
                      <div className="flex items-center gap-2 ml-4">
                        <select
                          value={fw.quality}
                          onChange={(e) =>
                            updateFileQuality(
                              index,
                              e.target.value as CompressionLevel
                            )
                          }
                          className="bg-slate-600 text-white text-sm rounded-lg px-3 py-2 border border-slate-500 focus:border-blue-400 focus:outline-none transition"
                        >
                          <option value="low">Low</option>
                          <option value="medium">Medium</option>
                          <option value="high">High</option>
                        </select>

                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => removeFile(index)}
                          className="flex-shrink-0 w-10 h-10 bg-red-500/20 hover:bg-red-500/40 text-red-400 rounded-lg flex items-center justify-center transition"
                        >
                          ✕
                        </motion.button>
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* Info Section */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="mt-6 pt-6 border-t border-slate-600"
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-slate-400 text-sm">Total Size</p>
                      <p className="text-white text-lg font-semibold">
                        {formatBytes(totalSize)}
                      </p>
                    </div>

                    <div>
                      <p className="text-slate-400 text-sm">After (download)</p>
                      <p className="text-white text-lg font-semibold">
                        {downloadSize ? formatBytes(downloadSize) : "—"}
                      </p>
                    </div>

                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={handleCompress}
                      disabled={
                        status === "uploading" ||
                        status === "processing" ||
                        files.length === 0
                      }
                      className="relative px-8 py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl transition-all overflow-hidden"
                    >
                      <motion.span
                        className="absolute inset-0 bg-white/20"
                        initial={{ x: "-100%" }}
                        whileHover={{ x: "100%" }}
                        transition={{ duration: 0.5 }}
                      />
                      <span className="relative flex items-center gap-2">
                        {status === "idle" && "Compress PDFs"}
                        {status === "uploading" && (
                          <>
                            <motion.span
                              animate={{ rotate: 360 }}
                              transition={{
                                duration: 1,
                                repeat: Infinity,
                              }}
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
                              transition={{
                                duration: 1,
                                repeat: Infinity,
                              }}
                            >
                              🔄
                            </motion.span>
                            Compressing...
                          </>
                        )}
                        {status === "done" && (
                          <>
                            <motion.span
                              animate={{ scale: [1, 1.2, 1] }}
                              transition={{
                                duration: 0.5,
                                repeat: Infinity,
                              }}
                            >
                              ✓
                            </motion.span>
                            Completed
                          </>
                        )}
                      </span>
                    </motion.button>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Progress Bar */}
        <AnimatePresence>
          {status !== "idle" && (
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
              {error}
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
                download="compressed.pdf"
                whileHover={{ scale: 1.02, boxShadow: "0 0 30px rgba(34, 197, 94, 0.5)" }}
                whileTap={{ scale: 0.98 }}
                className="block text-center rounded-2xl bg-gradient-to-r from-green-600 to-green-500 text-white py-4 text-lg font-semibold shadow-lg transition-all"
              >
                <motion.span
                  animate={{
                    y: [0, -5, 0],
                  }}
                  transition={{
                    duration: 1.5,
                    repeat: Infinity,
                  }}
                  className="inline-block"
                >
                  ⬇️
                </motion.span>{" "}
                Download Compressed PDF
              </motion.a>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
