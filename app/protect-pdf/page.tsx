"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import FileDropzone from "@/app/components/FileDropzone";
import ToolHeader from "@/app/components/ToolHeader";

export default function ProtectPDFPage() {
  const [file, setFile] = useState<File | null>(null);
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  // Memoized Password Strength Logic
  const passwordStrength = useMemo(() => {
    let strength = 0;
    if (password.length >= 8) strength += 1;
    if (password.match(/[A-Z]/)) strength += 1;
    if (password.match(/[a-z]/)) strength += 1;
    if (password.match(/[0-9]/)) strength += 1;
    if (password.match(/[^A-Za-z0-9]/)) strength += 1;

    const mapping = [
      { threshold: 4.5, level: "Very Strong", color: "emerald" },
      { threshold: 3.5, level: "Strong", color: "green" },
      { threshold: 2, level: "Fair", color: "yellow" },
      { threshold: 0, level: "Weak", color: "red" },
    ];

    const result = mapping.find(m => strength >= m.threshold) || mapping[3];
    return { ...result, strength: Math.min(strength, 5) };
  }, [password]);

  async function handleProtect() {
    if (!file || password.length < 8) return;

    setLoading(true);
    const fd = new FormData();
    fd.append("file", file);
    fd.append("password", password);

    try {
      const res = await fetch("/api/protect", {
        method: "POST",
        body: fd,
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to protect PDF");
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      setDownloadUrl(url);
    } catch (err) {
      alert(err instanceof Error ? err.message : "An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  }

  function handleDownload() {
    if (!downloadUrl || !file) return;
    const link = document.createElement("a");
    link.href = downloadUrl;
    link.download = `protected_${file.name}`;
    link.click();
  }

  function handleReset() {
    if (downloadUrl) URL.revokeObjectURL(downloadUrl);
    setFile(null);
    setPassword("");
    setDownloadUrl(null);
    setLoading(false);
  }

  return (
    <div className="min-h-screen bg-slate-900 text-white p-4">
      <ToolHeader icon="🔐" title="Protect PDF" subtitle="Secure documents instantly" />
      
      <div className="max-w-2xl mx-auto mt-10">
        <AnimatePresence mode="wait">
          {!file && !downloadUrl && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <FileDropzone multiple={false} onFiles={(files) => setFile(files[0])} />
            </motion.div>
          )}

          {file && !downloadUrl && (
            <motion.div className="space-y-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div className="p-4 bg-slate-800 rounded-xl flex justify-between items-center">
                <span>{file.name}</span>
                <button onClick={handleReset} className="text-red-400 text-sm">Remove</button>
              </div>

              <div className="p-6 bg-slate-800 rounded-xl space-y-4">
                <label className="block text-sm font-medium">Set Password (min 8 chars)</label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-slate-700 p-3 rounded-lg border border-slate-600 focus:ring-2 focus:ring-amber-500 outline-none"
                    placeholder="Enter password..."
                  />
                  <button 
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3"
                  >
                    {showPassword ? "👁️" : "👁️‍🗨️"}
                  </button>
                </div>

                {/* Strength Meter */}
                {password.length > 0 && (
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span>Strength: {passwordStrength.level}</span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-700 rounded-full">
                      <motion.div 
                        className={`h-full rounded-full bg-${passwordStrength.color}-500`}
                        initial={{ width: 0 }}
                        animate={{ width: `${(passwordStrength.strength / 5) * 100}%` }}
                      />
                    </div>
                  </div>
                )}

                <button
                  onClick={handleProtect}
                  disabled={loading || password.length < 8}
                  className="w-full py-3 bg-amber-600 hover:bg-amber-700 disabled:opacity-50 rounded-lg font-bold transition-all"
                >
                  {loading ? "Processing..." : "Protect PDF Now"}
                </button>
              </div>
            </motion.div>
          )}

          {downloadUrl && (
            <motion.div className="text-center space-y-4" initial={{ scale: 0.9 }} animate={{ scale: 1 }}>
              <div className="p-10 bg-emerald-900/30 border border-emerald-500/50 rounded-2xl">
                <h2 className="text-2xl font-bold text-emerald-400">Success!</h2>
                <p className="text-slate-300 mt-2">Your file is encrypted and ready.</p>
                <button
                  onClick={handleDownload}
                  className="mt-6 px-8 py-3 bg-emerald-600 hover:bg-emerald-700 rounded-xl font-bold w-full"
                >
                  Download Protected PDF
                </button>
                <button onClick={handleReset} className="mt-4 text-sm text-slate-400 underline">
                  Protect another file
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}