"use client";

import { useState, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PDFDocument, degrees } from "pdf-lib";
import * as pdfjs from "pdfjs-dist";
import { DndContext, closestCenter, DragEndEvent } from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  rectSortingStrategy,
} from "@dnd-kit/sortable";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import FileDropzone from "../components/FileDropzone";
import ToolHeader from "../components/ToolHeader";

/* ✅ IMPORTANT: Disable worker completely (no more CDN errors) */
pdfjs.GlobalWorkerOptions.workerSrc = "";

/* ---------------- Types ---------------- */

type PageItem = {
  id: string;
  pageIndex: number;
  rotation: number;
  thumbnail: string;
};

/* ---------------- Sortable Page ---------------- */

function SortablePage({
  id,
  page,
  onRemove,
  onRotate,
  onDuplicate,
}: {
  id: string;
  page: PageItem;
  onRemove: () => void;
  onRotate: () => void;
  onDuplicate: () => void;
}) {
  const { setNodeRef, transform, transition, listeners, attributes, isDragging } =
    useSortable({ id });

  return (
    <motion.div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
      {...listeners}
      {...attributes}
      className={`group relative rounded-xl overflow-hidden border-2 cursor-grab active:cursor-grabbing ${
        isDragging
          ? "border-amber-500 shadow-2xl scale-105 opacity-50"
          : "border-slate-600 hover:border-amber-400 shadow-lg"
      }`}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
    >
      <div className="aspect-[3/4] bg-slate-900 relative flex items-center justify-center">
        {page.thumbnail ? (
          <img
            src={page.thumbnail}
            alt={`Page ${page.pageIndex + 1}`}
            className="w-full h-full object-contain bg-slate-950"
            style={{ transform: `rotate(${page.rotation}deg)` }}
          />
        ) : (
          <span className="text-4xl">📄</span>
        )}

        {page.rotation > 0 && (
          <div className="absolute top-2 right-2 bg-amber-500 text-white text-xs font-bold px-2 py-1 rounded-full">
            {page.rotation}°
          </div>
        )}
      </div>

      {/* Hover Actions */}
      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/50 transition flex items-center justify-center opacity-0 group-hover:opacity-100 gap-2">
        <button
          onClick={(e) => {
            e.stopPropagation();
            onRotate();
          }}
          className="p-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg"
        >
          ↻
        </button>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onDuplicate();
          }}
          className="p-2 bg-green-500 hover:bg-green-600 text-white rounded-lg"
        >
          📋
        </button>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="p-2 bg-red-500 hover:bg-red-600 text-white rounded-lg"
        >
          🗑️
        </button>
      </div>

      <div className="py-2 text-center bg-slate-800 text-sm font-semibold">
        Page {page.pageIndex + 1}
      </div>
    </motion.div>
  );
}

/* ---------------- Main Component ---------------- */

export default function OrganizePDFContent() {
  const [pdfDoc, setPdfDoc] = useState<PDFDocument | null>(null);
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pages, setPages] = useState<PageItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const stats = useMemo(
    () => ({
      total: pages.length,
      removed: pdfDoc ? pdfDoc.getPageCount() - pages.length : 0,
    }),
    [pages, pdfDoc]
  );

  /* -------- Generate Thumbnails (NO WORKER) -------- */

  const renderThumbnails = useCallback(async (file: File) => {
    try {
      const buffer = await file.arrayBuffer();
      const pdf = await pdfjs.getDocument({ data: buffer }).promise;

      const thumbs: string[] = [];

      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 0.7 });

        const canvas = document.createElement("canvas");
        canvas.width = viewport.width;
        canvas.height = viewport.height;

        const ctx = canvas.getContext("2d");
        if (!ctx) {
          thumbs.push("");
          continue;
        }

        await page.render({
          canvasContext: ctx,
          viewport,
        }).promise;

        thumbs.push(canvas.toDataURL("image/png"));
      }

      return thumbs;
    } catch (err) {
      console.error("Thumbnail error:", err);
      return [];
    }
  }, []);

  /* -------- Load PDF -------- */

  async function loadPdf(file: File) {
    setLoading(true);
    try {
      const bytes = await file.arrayBuffer();
      const doc = await PDFDocument.load(bytes, {
        ignoreEncryption: true,
      });

      const thumbs = await renderThumbnails(file);

      setPdfDoc(doc);
      setPdfFile(file);

      setPages(
        doc.getPages().map((_, i) => ({
          id: crypto.randomUUID(),
          pageIndex: i,
          rotation: 0,
          thumbnail: thumbs[i] || "",
        }))
      );
    } catch (err) {
      console.error(err);
      alert("Failed to load PDF.");
    } finally {
      setLoading(false);
    }
  }

  /* -------- Drag Reorder -------- */

  function onDragEnd(e: DragEndEvent) {
    if (!e.over) return;

    setPages((items) => {
      const oldIndex = items.findIndex((i) => i.id === e.active.id);
      const newIndex = items.findIndex((i) => i.id === e.over!.id);
      return arrayMove(items, oldIndex, newIndex);
    });
  }

  /* -------- Save -------- */

  async function savePdf() {
    if (!pdfDoc) return;

    setSaving(true);
    try {
      const newPdf = await PDFDocument.create();

      const copied = await newPdf.copyPages(
        pdfDoc,
        pages.map((p) => p.pageIndex)
      );

      copied.forEach((p, i) => {
        p.setRotation(degrees(pages[i].rotation));
        newPdf.addPage(p);
      });

      const bytes = await newPdf.save();

      /* ✅ FIXED (no Buffer) */
      const blob = new Blob([bytes], { type: "application/pdf" });

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download =
        pdfFile?.name.replace(".pdf", "-organized.pdf") ||
        "organized.pdf";
      a.click();

      URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      alert("Save failed.");
    } finally {
      setSaving(false);
    }
  }

  function resetAll() {
    setPdfDoc(null);
    setPdfFile(null);
    setPages([]);
  }

  /* ---------------- UI ---------------- */

  return (
    <div className="min-h-screen bg-slate-900 text-white px-6 py-12">
      <div className="max-w-7xl mx-auto">
        <ToolHeader
          title="Organize PDF"
          subtitle="Reorder, rotate & delete pages in real-time"
          icon="📋"
        />

        {pages.length === 0 && (
          <div className="mt-8">
            {loading ? (
              <div className="text-center text-4xl animate-spin">⏳</div>
            ) : (
              <FileDropzone
                multiple={false}
                onFiles={(f) => loadPdf(f[0])}
              />
            )}
          </div>
        )}

        {pages.length > 0 && (
          <div className="mt-10 space-y-8">
            {/* Stats */}
            <div className="flex justify-between bg-slate-800 p-4 rounded-xl">
              <div>
                Total Pages:{" "}
                <span className="font-bold text-blue-400">
                  {stats.total}
                </span>
              </div>

              <button
                onClick={resetAll}
                className="text-red-400 hover:underline"
              >
                Start Over
              </button>
            </div>

            {/* Grid */}
            <DndContext
              collisionDetection={closestCenter}
              onDragEnd={onDragEnd}
            >
              <SortableContext
                items={pages.map((p) => p.id)}
                strategy={rectSortingStrategy}
              >
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                  {pages.map((p) => (
                    <SortablePage
                      key={p.id}
                      id={p.id}
                      page={p}
                      onRemove={() =>
                        setPages((x) =>
                          x.filter((i) => i.id !== p.id)
                        )
                      }
                      onRotate={() =>
                        setPages((x) =>
                          x.map((i) =>
                            i.id === p.id
                              ? {
                                  ...i,
                                  rotation:
                                    (i.rotation + 90) % 360,
                                }
                              : i
                          )
                        )
                      }
                      onDuplicate={() =>
                        setPages((x) => {
                          const idx = x.findIndex(
                            (i) => i.id === p.id
                          );
                          return [
                            ...x.slice(0, idx + 1),
                            { ...p, id: crypto.randomUUID() },
                            ...x.slice(idx + 1),
                          ];
                        })
                      }
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>

            {/* Download */}
            <div className="text-center">
              <button
                onClick={savePdf}
                disabled={saving}
                className="px-8 py-4 bg-green-600 hover:bg-green-700 rounded-xl font-bold"
              >
                {saving ? "Saving..." : "Download Organized PDF"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
