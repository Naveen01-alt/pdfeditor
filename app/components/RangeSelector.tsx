export default function RangeEditor({ ranges, setRanges }: any) {
  return (
    <input
      className="w-full border rounded-lg p-3"
      placeholder="e.g. 1-3,5,7-9"
      onChange={(e) => setRanges(e.target.value)}
    />
  );
}
