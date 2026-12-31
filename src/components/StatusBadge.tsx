const colors: Record<string, string> = {
  pending: "bg-amber-100 text-amber-900",
  confirmed: "bg-green-100 text-green-900",
  attended: "bg-sky-100 text-sky-900",
};

export default function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-sm ${colors[status] ?? "bg-stone-100 text-stone-700"}`}>{status}</span>
  );
}
