"use client";

import { useState } from "react";
import FileDropzone from "@/app/components/FileDropzone";
import ActionButton from "@/app/components/ActionButton";
import ToolHeader from "@/app/components/ToolHeader";

export default function UnlockPDFPage() {
  const [file, setFile] = useState<File | null>(null);
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function unlock() {
    if (!file || !password) return;

    setLoading(true);
    setError("");

    const formData = new FormData();
    formData.append("file", file);
    formData.append("password", password);

    const res = await fetch("/api/unlock", {
      method: "POST",
      body: formData,
    });

    if (!res.ok) {
      setError("Wrong password or unable to unlock PDF");
      setLoading(false);
      return;
    }

    const blob = await res.blob();
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "unlocked.pdf";
    a.click();

    URL.revokeObjectURL(url);
    setLoading(false);
  }

  return (
    <div className="max-w-3xl mx-auto py-12 px-4">
      <ToolHeader
        title="Unlock PDF"
        subtitle="Remove password protection from your PDF securely"
      />

      {!file && (
        <FileDropzone
          multiple={false}
          onFiles={(files) => setFile(files[0])}
        />
      )}

      {file && (
        <div className="mt-6 bg-white shadow-xl rounded-2xl p-6 space-y-4">
          <p className="font-semibold">{file.name}</p>

          <input
            type="password"
            placeholder="Enter PDF password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          <ActionButton
            label="Unlock PDF"
            onClick={unlock}
            disabled={!password || loading}
            loading={loading}
          />

          {error && (
            <p className="text-red-600 text-sm font-medium">{error}</p>
          )}
        </div>
      )}
    </div>
  );
}
