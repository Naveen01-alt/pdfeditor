"use client";

import { useDropzone } from "react-dropzone";
import { motion } from "framer-motion";

export default function FileDropzone({
  onFiles,
  multiple = false,
}: {
  onFiles: (files: File[]) => void;
  multiple?: boolean;
}) {
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { "application/pdf": [] },
    multiple,
    onDrop: onFiles,
  });

  return (
    <div
      {...getRootProps()}
      className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all duration-300 backdrop-blur-xl
        ${
          isDragActive
            ? "border-blue-400 bg-blue-500/20 shadow-lg shadow-blue-500/50"
            : "border-slate-600 bg-slate-700/50 hover:border-blue-400 hover:bg-slate-700"
        }`}
    >
      <input {...getInputProps()} />

      <motion.div
        animate={{
          y: isDragActive ? -5 : 0,
        }}
        transition={{ duration: 0.3 }}
        className="flex justify-center mb-4"
      >
        <span className="text-5xl">📁</span>
      </motion.div>

      <p className="text-lg font-semibold text-white">
        {isDragActive ? "Drop PDF here" : "Select or drop a PDF"}
      </p>

      <p className="text-sm text-slate-400 mt-2">
        {multiple ? "Multiple PDFs allowed" : "Only one PDF allowed"}
      </p>

      <motion.div
        animate={{
          opacity: isDragActive ? 1 : 0.5,
        }}
        className="mt-4 text-xs text-slate-500"
      >
        Supported format: PDF
      </motion.div>
    </div>
  );
}
