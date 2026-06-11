"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

export default function SortablePage({
  id,
  image,
  pageNumber,
  onDelete,
  onRotate,
}: any) {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="relative group bg-white rounded-lg shadow hover:shadow-lg border border-gray-200"
    >
      <img
        src={image}
        alt={`Page ${pageNumber}`}
        className="rounded-lg w-full"
      />

      {/* Page number */}
      <div className="absolute bottom-2 left-2 text-xs bg-black/70 text-white px-2 py-1 rounded">
        {pageNumber}
      </div>

      {/* Hover actions */}
      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-3 transition">
        <button
          onClick={onRotate}
          className="bg-white p-2 rounded shadow hover:bg-gray-100"
        >
          🔄
        </button>
        <button
          onClick={onDelete}
          className="bg-red-600 text-white p-2 rounded shadow hover:bg-red-700"
        >
          🗑
        </button>
      </div>
    </div>
  );
}
