import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: {
    default: "PDF Tools – Fast, Secure & Free",
    template: "%s | PDF Tools",
  },
  description:
    "Merge, split, compress, convert and manage PDFs online with fast and secure tools.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="scroll-smooth">
      <body
        className={`${inter.variable} font-sans antialiased bg-gradient-to-br from-indigo-50 via-white to-cyan-50 dark:from-black dark:via-zinc-900 dark:to-black text-gray-900 dark:text-gray-100 transition-colors`}
      >
        {/* Navbar */}
        <header className="sticky top-0 z-50 backdrop-blur-xl bg-white/70 dark:bg-black/60 border-b border-black/5 dark:border-white/10">
          <nav className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
            <Link href="/" className="text-2xl font-extrabold">
              <span className="bg-gradient-to-r from-indigo-600 to-cyan-600 bg-clip-text text-transparent">
                PDF Tools
              </span>
            </Link>

            <div className="hidden sm:flex items-center gap-8 text-sm font-medium">
              <Link
                href="/merge-pdf"
                className="hover:text-indigo-600 transition"
              >
                Merge
              </Link>
              <Link
                href="/split-pdf"
                className="hover:text-indigo-600 transition"
              >
                Split
              </Link>
              <Link
                href="/compress-pdf"
                className="hover:text-indigo-600 transition"
              >
                Compress
              </Link>
              <Link
                href="/to-pdf/word"
                className="hover:text-indigo-600 transition"
              >
                To PDF
              </Link>
            </div>
          </nav>
        </header>

        {/* Page content */}
        <main className="min-h-[calc(100vh-64px)]">{children}</main>

        {/* Footer */}
        <footer className="border-t border-black/5 dark:border-white/10 mt-20">
          <div className="max-w-7xl mx-auto px-6 py-8 text-center text-sm text-gray-500 dark:text-gray-400">
            © {new Date().getFullYear()} PDF Tools. All rights reserved.
          </div>
        </footer>
      </body>
    </html>
  );
}
