function statusStyle(status: string) {
  const value = status.toLowerCase();

  if (value.includes("failure") || value.includes("hold")) {
    return "bg-red-500/20 text-red-300 border-red-500/30";
  }
  if (value.startsWith("go") || value.includes("success")) {
    return "bg-green-500/20 text-green-300 border-green-500/30";
  }
  return "bg-yellow-500/20 text-yellow-300 border-yellow-500/30";
}

export default function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-block rounded-full border px-4 py-2 text-sm font-semibold ${statusStyle(status)}`}
    >
      {status}
    </span>
  );
}
