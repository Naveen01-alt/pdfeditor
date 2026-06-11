"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import FileDropzone from "@/app/components/FileDropzone";
import FileList from "@/app/components/FileList";
import ToolHeader from "@/app/components/ToolHeader";
import ActionButton from "@/app/components/ActionButton";
import ProgressBar from "@/app/components/ProgressBar";
import { usePdfTool } from "@/app/hooks/usePdfTool";

export default function MergePDFPage() {
  const [files, setFiles] = useState<File[]>([]);
  const { run, status, progress, downloadUrl, error } =
    usePdfTool("/api/merge");

  function addFiles(newFiles: File[]) {
    setFiles((prev) => [...prev, ...newFiles]);
  }

  function removeFile(index: number) {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  }

  function moveFile(from: number, to: number) {
    setFiles((prev) => {
      const updated = [...prev];
      const [moved] = updated.splice(from, 1);
      updated.splice(to, 0, moved);
      return updated;
    });
  }

  return (
    <section className="max-w-4xl mx-auto px-6 pt-20 pb-28">
      {/* Header */}
      <ToolHeader
        title="Merge PDF"
        subtitle="Combine multiple PDF files into one document"
        icon="📎"
      />

      {/* Dropzone */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mt-10"
      >
        <FileDropzone multiple onFiles={addFiles} />
      </motion.div>

      {/* File List */}
      {files.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="mt-8"
        >
          <FileList
            files={files}
            onRemove={removeFile}
          />

          <div className="mt-8">
            <ActionButton
              onClick={() => run(files)}
              disabled={status === "uploading" || status === "processing"}
            >
              {status === "idle" && "Merge PDFs"}
              {status === "uploading" && "Uploading..."}
              {status === "processing" && "Merging..."}
              {status === "done" && "Completed"}
            </ActionButton>
          </div>
        </motion.div>
      )}

      {/* Progress */}
      {status !== "idle" && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-6"
        >
          <ProgressBar progress={progress} />
        </motion.div>
      )}

      {/* Download */}
      {downloadUrl && (
        <motion.a
          href={downloadUrl}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring" }}
          className="mt-10 block text-center rounded-2xl bg-green-600 text-white py-4 text-lg font-semibold shadow-lg hover:bg-green-700 transition"
        >
          Download Merged PDF
        </motion.a>
      )}

      {/* Error */}
      {error && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-6 text-center text-red-600 font-medium"
        >
          {error}
        </motion.p>
      )}
    </section>
  );
}
