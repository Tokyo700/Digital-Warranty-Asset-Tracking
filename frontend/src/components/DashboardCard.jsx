import { useAdminUi } from "../hooks/useAdminUi";

const iconWellLight = {
  "bg-slate-100": "bg-slate-100 text-slate-700",
  "bg-emerald-100": "bg-emerald-100 text-emerald-700",
  "bg-yellow-100": "bg-yellow-100 text-yellow-800",
  "bg-red-100": "bg-red-100 text-red-700",
};

const iconWellDark = {
  "bg-slate-100": "bg-zinc-800 text-zinc-300 ring-1 ring-zinc-700",
  "bg-emerald-100": "bg-emerald-950/80 text-emerald-300 ring-1 ring-emerald-800",
  "bg-yellow-100": "bg-amber-950/80 text-amber-200 ring-1 ring-amber-800",
  "bg-red-100": "bg-rose-950/80 text-rose-200 ring-1 ring-rose-800",
};

const DashboardCard = ({ title, value, icon, color }) => {
  const { dark } = useAdminUi();
  const iconClass = dark ? iconWellDark[color] || iconWellDark["bg-slate-100"] : iconWellLight[color] || iconWellLight["bg-slate-100"];

  return (
    <div
      className={
        dark
          ? "rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 shadow-lg shadow-black/20"
          : "rounded-xl bg-white p-4 shadow-sm border border-slate-200"
      }
    >
      <div className="flex items-center justify-between">
        <p className={`text-sm ${dark ? "text-zinc-400" : "text-slate-500"}`}>{title}</p>
        <div className={`rounded-lg p-2 ${iconClass}`}>{icon}</div>
      </div>
      <p className={`mt-3 text-2xl font-bold ${dark ? "text-zinc-50" : "text-slate-800"}`}>{value}</p>
    </div>
  );
};

export default DashboardCard;
