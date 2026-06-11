"use client";

import { motion } from "framer-motion";

interface FileListProps {
  files: File[];
  onRemove: (index: number) => void;
}

export default function FileList({ files, onRemove }: FileListProps) {
  return (
    <div className="mt-6 space-y-3">
      {files.map((file, index) => (
        <motion.div
          key={index}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between bg-white rounded-xl p-4 shadow"
        >
          <span className="text-sm font-medium truncate">
            {file.name}
          </span>

          <button
            onClick={() => onRemove(index)}
            className="text-red-500 hover:text-red-700 font-semibold"
          >
            Remove
          </button>
        </motion.div>
      ))}
    </div>
  );
}
