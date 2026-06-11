"use client";

import Link from "next/link";
import { motion } from "framer-motion";

const tools = [
  { name: "Merge PDF", href: "/merge-pdf", icon: "📎" },
  { name: "Split PDF", href: "/split-pdf", icon: "✂️" },
  { name: "Compress PDF", href: "/compress-pdf", icon: "🗜️" },
  { name: "PDF to Word", href: "/pdf-to-word", icon: "📄" },
  { name: "PDF to Excel", href: "/pdf-to-excel", icon: "📊" },
  { name: "PDF to PPT", href: "/pdf-to-ppt", icon: "📽️" },
  { name: "Word / Image to PDF", href: "/to-pdf/word", icon: "🖼️" },
  { name: "Rotate PDF", href: "/rotate-pdf", icon: "🔄" },
  { name: "Protect PDF", href: "/protect-pdf", icon: "🔐" },
  { name: "Unlock PDF", href: "/unlock-pdf", icon: "🔓" },
  { name: "Organize PDF", href: "/organize-pdf", icon: "📑" },
  { name: "Delete PDF Pages", href: "/delete-pdf-page", icon: "�️" },
  
];

export default function HomePage() {
  return (
    <div className="relative overflow-hidden">
      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 pt-24 pb-20 text-center">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-4xl sm:text-5xl font-extrabold tracking-tight"
        >
          All Your{" "}
          <span className="bg-gradient-to-r from-indigo-600 to-cyan-600 bg-clip-text text-transparent">
            PDF Tools
          </span>{" "}
          in One Place
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="mt-6 max-w-2xl mx-auto text-lg text-gray-600 dark:text-gray-400"
        >
          Merge, split, compress and convert PDFs instantly — fast, secure and
          beautifully simple.
        </motion.p>
      </section>

      {/* Tools Grid */}
      <section className="max-w-7xl mx-auto px-6 pb-24">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {tools.map((tool, index) => (
            <motion.div
              key={tool.href}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Link
                href={tool.href}
                className="group relative block rounded-3xl p-[2px] bg-gradient-to-br from-indigo-500 to-cyan-500 hover:from-indigo-600 hover:to-cyan-600 transition"
              >
                {/* Glow */}
                <div className="absolute inset-0 rounded-3xl opacity-0 group-hover:opacity-100 blur-xl bg-gradient-to-br from-indigo-500 to-cyan-500 transition" />

                <div className="relative z-10 h-full rounded-3xl bg-white dark:bg-zinc-900 p-8 shadow-lg group-hover:shadow-2xl transition-all duration-300 transform group-hover:-translate-y-2">
                  <div className="flex flex-col items-center text-center">
                    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-cyan-500 text-white text-2xl shadow-lg">
                      {tool.icon}
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                      {tool.name}
                    </h3>
                    <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                      Click to start
                    </p>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}
