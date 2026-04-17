const statusMap = {
  active: "bg-emerald-100 text-emerald-700",
  expiring: "bg-yellow-100 text-yellow-700",
  expired: "bg-red-100 text-red-700",
};

const statusMapDark = {
  active: "bg-emerald-950/80 text-emerald-300 ring-1 ring-emerald-800",
  expiring: "bg-amber-950/80 text-amber-200 ring-1 ring-amber-800",
  expired: "bg-rose-950/80 text-rose-200 ring-1 ring-rose-800",
};

const StatusBadge = ({ status, variant = "light" }) => {
  const map = variant === "dark" ? statusMapDark : statusMap;
  const fallback = variant === "dark" ? "bg-zinc-800 text-zinc-300 ring-1 ring-zinc-700" : "bg-slate-100 text-slate-700";
  return (
    <span className={`rounded-full px-2 py-1 text-xs font-semibold capitalize ${map[status] || fallback}`}>
      {status}
    </span>
  );
};

export default StatusBadge;
