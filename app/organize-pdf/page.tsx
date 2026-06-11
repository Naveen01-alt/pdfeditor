"use client";

import { useState } from "react";
import { PDFDocument, degrees } from "pdf-lib";
import {
  DndContext,
  closestCenter,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  rectSortingStrategy,
} from "@dnd-kit/sortable";

import FileDropzone from "@/app/components/FileDropzone";
import ActionButton from "@/app/components/ActionButton";
import SortablePage from "@/app/components/SortablePage";

type PageItem = {
  id: string;
  index: number;
  rotation: number;
};

export default function OrganizePDFPage() {
  const [pdfDoc, setPdfDoc] = useState<PDFDocument | null>(null);
  const [pages, setPages] = useState<PageItem[]>([]);
  const [saving, setSaving] = useState(false);

  // ✅ Load PDF
  async function loadPdf(file: File) {
    try {
      const bytes = await file.arrayBuffer();
      const pdf = await PDFDocument.load(bytes, {
        ignoreEncryption: true,
      });

      setPdfDoc(pdf);

      const pageItems: PageItem[] = pdf.getPages().map((_, i) => ({
        id: crypto.randomUUID(),
        index: i,
        rotation: 0,
      }));

      setPages(pageItems);
    } catch (err) {
      console.error("Failed to load PDF:", err);
      alert("Invalid or corrupted PDF.");
    }
  }

  // ✅ Drag reorder
  function onDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    setPages((items) => {
      const oldIndex = items.findIndex((i) => i.id === active.id);
      const newIndex = items.findIndex((i) => i.id === over.id);
      return arrayMove(items, oldIndex, newIndex);
    });
  }

  // ✅ Delete page
  function removePage(id: string) {
    setPages((prev) => prev.filter((p) => p.id !== id));
  }

  // ✅ Rotate page
  function rotatePage(id: string) {
    setPages((prev) =>
      prev.map((p) =>
        p.id === id
          ? { ...p, rotation: (p.rotation + 90) % 360 }
          : p
      )
    );
  }

  // ✅ Save PDF
  async function savePdf() {
    if (!pdfDoc || pages.length === 0) return;

    try {
      setSaving(true);

      const newPdf = await PDFDocument.create();

      const copiedPages = await newPdf.copyPages(
        pdfDoc,
        pages.map((p) => p.index)
      );

      copiedPages.forEach((page, i) => {
        page.setRotation(degrees(pages[i].rotation));
        newPdf.addPage(page);
      });

      const outBytes = await newPdf.save();
      const blob = new Blob([outBytes], {
        type: "application/pdf",
      });

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "organized.pdf";
      a.click();

      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Save failed:", err);
      alert("Failed to save PDF.");
    } finally {
      setSaving(false);
    }
  }

  function resetAll() {
    setPdfDoc(null);
    setPages([]);
  }

  return (
    <div className="max-w-6xl mx-auto py-12 px-4">
      <h1 className="text-4xl font-bold mb-8 text-center">
        Organize PDF
      </h1>

      {/* Upload */}
      {pages.length === 0 && (
        <FileDropzone
          multiple={false}
          onFiles={(files) => loadPdf(files[0])}
        />
      )}

      {/* Editor */}
      {pages.length > 0 && (
        <>
          <div className="mb-6 flex justify-between items-center">
            <p className="text-gray-600">
              Total Pages:{" "}
              <span className="font-semibold">
                {pages.length}
              </span>
            </p>

            <button
              onClick={resetAll}
              className="text-sm text-red-600 hover:underline"
            >
              Start Over
            </button>
          </div>

          <DndContext
            collisionDetection={closestCenter}
            onDragEnd={onDragEnd}
          >
            <SortableContext
              items={pages.map((p) => p.id)}
              strategy={rectSortingStrategy}
            >
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {pages.map((page, i) => (
                  <SortablePage
                    key={page.id}
                    id={page.id}
                    pageNumber={i + 1}
                    thumbnail="/pdf-placeholder.png"
                    rotation={page.rotation}
                    onRemove={() => removePage(page.id)}
                    onRotate={() => rotatePage(page.id)}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>

          <div className="mt-10 flex justify-center">
            <ActionButton
              label={
                saving ? "Saving..." : "Download Organized PDF"
              }
              onClick={savePdf}
              disabled={saving || pages.length === 0}
            />
          </div>
        </>
      )}
    </div>
  );
}
