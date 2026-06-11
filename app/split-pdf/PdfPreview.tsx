"use client";

import { useEffect, useState } from "react";
import * as pdfjs from "pdfjs-dist";

pdfjs.GlobalWorkerOptions.workerSrc =
  "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.0.379/pdf.worker.min.js";

export default function PdfPreview({ file, onSelect }: any) {
  const [pages, setPages] = useState<number[]>([]);

  useEffect(() => {
    const load = async () => {
      const pdf = await pdfjs.getDocument(
        URL.createObjectURL(file)
      ).promise;

      setPages([...Array(pdf.numPages)].map((_, i) => i + 1));
    };
    load();
  }, [file]);

  return (
    <div className="grid grid-cols-4 gap-3">
      {pages.map((p) => (
        <button
          key={p}
          onClick={() => onSelect(p)}
          className="border rounded-lg p-3 hover:ring-2 ring-blue-500"
        >
          Page {p}
        </button>
      ))}
    </div>
  );
}
