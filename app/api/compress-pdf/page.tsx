"use client";

import { useState } from "react";
import FileDropzone from "@/app/components/FileDropzone";
import ActionButton from "@/app/components/ActionButton";
import ProgressBar from "@/app/components/ProgressBar";

const LEVELS = [
  { id: "low", label: "Extreme Compression", desc: "Smallest file, lower quality" },
  { id: "medium", label: "Recommended", desc: "Balanced quality & size" },
  { id: "high", label: "Less Compression", desc: "Best quality" },
];

export default function CompressPDFPage() {
  const [file, setFile] = useState<File | null>(null);
  const [level, setLevel] = useState("medium");
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  async function compressPdf() {
    if (!file) return;

    setLoading(true);
    setProgress(30);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("level", level);

    const res = await fetch("/api/compress", {
      method: "POST",
      body: formData,
    });

    const blob = await res.blob();
    const url = URL.createObjectURL(blob);

    setProgress(100);
    setLoading(false);

    const a = document.createElement("a");
    a.href = url;
    a.download = "compressed.pdf";
    a.click();
  }

  return (
    <div className="max-w-4xl mx-auto py-12 px-4">
      <h1 className="text-4xl font-bold mb-2">Compress PDF</h1>
      <p className="text-zinc-500 mb-8">
        Reduce file size while optimizing for maximum quality
      </p>

      {!file && (
        <FileDropzone multiple={false} onFiles={(f) => setFile(f[0])} />
      )}

      {file && (
        <div className="bg-white rounded-2xl shadow p-6 mt-6">
          <p className="font-semibold mb-4">{file.name}</p>

          <div className="grid md:grid-cols-3 gap-4">
            {LEVELS.map((l) => (
              <button
                key={l.id}
                onClick={() => setLevel(l.id)}
                className={`p-4 rounded-xl border text-left transition
                  ${
                    level === l.id
                      ? "border-blue-600 bg-blue-50"
                      : "border-zinc-200 hover:border-blue-400"
                  }`}
              >
                <h3 className="font-semibold">{l.label}</h3>
                <p className="text-sm text-zinc-500">{l.desc}</p>
              </button>
            ))}
          </div>

          <ActionButton
            label="Compress PDF"
            onClick={compressPdf}
            disabled={loading}
            loading={loading}
          />

          {loading && <ProgressBar progress={progress} />}
        </div>
      )}
    </div>
  );
}
