"use client";

import { useState } from "react";

type Status = "idle" | "uploading" | "processing" | "done" | "error";
type CompressionLevel = "low" | "medium" | "high";

export function usePdfTool(endpoint: string) {
  const [status, setStatus] = useState<Status>("idle");
  const [progress, setProgress] = useState(0);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [originalSize, setOriginalSize] = useState<number | null>(null);
  const [downloadSize, setDownloadSize] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function run(
    files: File[],
    qualityLevel?: CompressionLevel,
    qualityLevels?: CompressionLevel[],
    targetSize?: number,
    useAI?: boolean
  ) {
    try {
      setError(null);
      setStatus("uploading");
      setProgress(30);

      const formData = new FormData();
      // original total size for before/after comparison
      const total = files.reduce((s, f) => s + f.size, 0);
      setOriginalSize(total);
      setDownloadSize(null);
      files.forEach((file, index) => {
        formData.append("files", file);
        if (qualityLevels && qualityLevels[index]) {
          formData.append(`quality_${index}`, qualityLevels[index]);
        } else if (qualityLevel) {
          formData.append("level", qualityLevel);
        }
      });

      // Add target size if specified
      if (targetSize) {
        formData.append("targetSize", targetSize.toString());
      }

      if (useAI) formData.append("use_ai", "1");

      setStatus("processing");
      setProgress(60);

      const res = await fetch(endpoint, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(errorText || "Processing failed");
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);

      setDownloadUrl(url);
      setDownloadSize(blob.size);
      setProgress(100);
      setStatus("done");
    } catch (err) {
      setStatus("error");
      setError(
        err instanceof Error ? err.message : "Failed to process PDF"
      );
      console.error("PDF Tool Error:", err);
    }
  }

  function reset() {
    setStatus("idle");
    setProgress(0);
    setDownloadUrl(null);
    setError(null);
  }

  return { run, status, progress, downloadUrl, error, reset, originalSize, downloadSize };
}
