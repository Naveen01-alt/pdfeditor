"use client";

import { motion } from "framer-motion";
import { ReactNode } from "react";

interface ActionButtonProps {
  children?: ReactNode;
  label?: string;
  onClick: () => void;
  disabled?: boolean;
  loading?: boolean;
  className?: string;
}

export default function ActionButton({
  label,
  children,
  onClick,
  disabled,
  loading,
  className,
}: ActionButtonProps) {
  return (
    <motion.button
      whileTap={{ scale: 0.96 }}
      onClick={onClick}
      disabled={disabled}
      className={`mt-6 w-full py-3 rounded-xl bg-blue-600 text-white font-semibold
                 disabled:opacity-50 disabled:cursor-not-allowed
                 hover:bg-blue-700 transition ${className ?? ""}`}
    >
      {loading ? "Processing..." : children ?? label}
    </motion.button>
  );
}
