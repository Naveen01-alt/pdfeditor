"use client";

export default function SplitSidebar({ mode, setMode }: any) {
  return (
    <aside className="w-64 bg-zinc-900 text-white p-6 rounded-xl">
      <h2 className="text-lg font-semibold mb-4">Split mode</h2>

      {[
        ["range", "Custom Range"],
        ["each", "Every Page"],
        ["multi", "Multiple Ranges"],
      ].map(([id, label]) => (
        <label key={id} className="flex gap-3 mb-3 cursor-pointer">
          <input
            type="radio"
            checked={mode === id}
            onChange={() => setMode(id)}
          />
          {label}
        </label>
      ))}
    </aside>
  );
}
