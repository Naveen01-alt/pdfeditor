"use client";

import { motion } from "framer-motion";

interface ToolHeaderProps {
  title: string;
  subtitle: string;
  icon?: string;
}

export default function ToolHeader({
  title,
  subtitle,
  icon,
}: ToolHeaderProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="text-center"
    >
      {icon && (
        <motion.div
          whileHover={{ scale: 1.1, rotate: 5 }}
          className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-cyan-600 text-white text-3xl shadow-lg"
        >
          {icon}
        </motion.div>
      )}
      <h1 className="text-4xl font-extrabold text-white">{title}</h1>
      <p className="mt-3 text-slate-300">{subtitle}</p>
    </motion.div>
  );
}
