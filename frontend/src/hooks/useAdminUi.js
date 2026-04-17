import { useAuth } from "../context/AuthContext";

/**
 * When the logged-in user is an admin, the whole in-app shell (AppLayout pages) uses dark UI.
 */
export const useAdminUi = () => {
  const { user } = useAuth();
  const dark = user?.role === "admin";

  return {
    dark,
    shell: dark ? "min-h-screen bg-zinc-950 text-zinc-100" : "min-h-screen bg-slate-50",
    header: dark
      ? "border-b border-zinc-800 bg-zinc-900/90 backdrop-blur supports-[backdrop-filter]:bg-zinc-900/75"
      : "bg-white border-b border-slate-200",
    brand: dark ? "font-bold text-zinc-100 flex items-center gap-2" : "font-bold text-slate-800 flex items-center gap-2",
    navLink: ({ isActive }) =>
      dark
        ? `rounded-lg px-2.5 py-1.5 text-sm transition ${isActive ? "bg-zinc-800 text-white" : "text-zinc-400 hover:bg-zinc-800/60 hover:text-zinc-100"}`
        : `text-sm text-slate-700 ${isActive ? "font-semibold text-slate-900" : ""}`,
    logout: dark ? "flex items-center gap-1 text-sm text-rose-400 hover:text-rose-300" : "flex items-center gap-1 text-sm text-red-600",
    panelHeading: dark ? "font-semibold text-zinc-100" : "font-semibold text-slate-900",
    panel: dark
      ? "rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 text-zinc-100 shadow-lg shadow-black/20"
      : "rounded-xl border border-slate-200 bg-white p-4 text-slate-900 shadow-sm",
    panelMuted: dark
      ? "rounded-xl border border-zinc-800 bg-zinc-900/50 p-6 text-zinc-100"
      : "rounded-xl border border-slate-200 bg-white p-6 text-slate-900",
    heading: dark ? "text-xl font-bold text-zinc-50" : "text-xl font-bold text-slate-900",
    headingLg: dark ? "text-2xl font-bold text-zinc-50" : "text-2xl font-bold text-slate-900",
    formIntro: dark ? "text-sm text-zinc-400" : "text-sm text-slate-500",
    label: dark ? "block text-xs font-medium text-zinc-400 mb-1" : "block text-xs font-medium text-slate-600 mb-1",
    subtext: dark ? "text-sm text-zinc-400" : "text-sm text-slate-600",
    muted: dark ? "text-zinc-500" : "text-slate-500",
    tableHead: dark ? "text-left border-b border-zinc-700 text-zinc-400" : "text-left border-b text-slate-600",
    tableRow: dark ? "border-b border-zinc-800" : "border-b",
    tableCell: dark ? "text-zinc-200" : "text-slate-800",
    tableCellMuted: dark ? "text-zinc-400" : "text-slate-600",
    select: dark
      ? "rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:ring-2 focus:ring-violet-500/40"
      : "border p-2 rounded",
    input: dark
      ? "w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-violet-500/30"
      : "w-full border p-2 rounded",
    textarea: dark
      ? "w-full min-h-[80px] rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-violet-500/30"
      : "w-full border p-2 rounded min-h-[80px]",
    link: dark ? "text-sm font-medium text-violet-400 hover:text-violet-300" : "text-sm font-medium text-blue-600 hover:underline",
    linkSubtle: dark ? "text-sm text-violet-400/90 hover:text-violet-300" : "text-sm text-slate-700 hover:underline",
    btnPrimary: dark
      ? "inline-flex items-center justify-center rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-500"
      : "inline-flex items-center justify-center rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white",
    btnSecondary: dark
      ? "inline-flex items-center justify-center rounded-lg border border-zinc-600 px-4 py-2 text-sm text-zinc-200 hover:bg-zinc-800"
      : "inline-flex items-center justify-center rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50",
    reminder: dark
      ? "mb-4 rounded-lg border border-amber-900/60 bg-amber-950/30 p-3 text-sm text-amber-200"
      : "mb-4 p-3 rounded-lg bg-yellow-50 border border-yellow-200 text-yellow-800 text-sm",
    reqCurrentBox: dark
      ? "rounded-lg border border-zinc-700 bg-zinc-950/60 p-4"
      : "rounded-lg border border-slate-200 bg-slate-50/80 p-4",
    reqEditedBox: dark
      ? "rounded-lg border border-violet-800/60 bg-violet-950/40 p-4"
      : "rounded-lg border border-violet-200 bg-violet-50/60 p-4",
    maintenanceItem: dark ? "rounded-lg border border-zinc-800 bg-zinc-950/40 p-3" : "border rounded p-3",
  };
};
