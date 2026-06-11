import * as pdfjsLib from "pdfjs-dist";

// Set up the worker from node_modules (local, not CDN)
if (typeof window !== "undefined") {
  // Use the worker from pdfjs-dist package in node_modules
  pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
    "pdfjs-dist/build/pdf.worker.min.mjs",
    import.meta.url
  ).toString();
}

export default pdfjsLib;

