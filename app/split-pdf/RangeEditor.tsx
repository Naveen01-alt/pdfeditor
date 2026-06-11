"use client";

type Range = {
  id: number;
  from: number;
  to: number;
};

export default function RangeEditor({
  range,
  index,
  onChange,
}: {
  range: Range;
  index: number;
  onChange: (range: Range) => void;
}) {
  return (
    <div className="border rounded-lg p-3 mb-3">
      <p className="text-sm font-medium mb-2 text-indigo-600">Range {index + 1}</p>

      <div className="flex gap-2">
        <input
          type="number"
          min={1}
          value={range.from}
          onChange={(e) =>
            onChange({ ...range, from: +e.target.value })
          }
          className="w-full border rounded px-2 py-1 text-black border-indigo-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-100"
          placeholder="From"
        />
        <input
          type="number"
          min={range.from}
          value={range.to}
          onChange={(e) =>
            onChange({ ...range, to: +e.target.value })
          }
          className="w-full border rounded px-2 py-1 text-black border-indigo-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-100"
          placeholder="To"
        />
      </div>
    </div>
  );
}
