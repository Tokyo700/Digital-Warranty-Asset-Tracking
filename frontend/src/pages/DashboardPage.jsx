import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Box, ShieldAlert, ShieldCheck, ShieldEllipsis } from "lucide-react";
import api from "../api/axios";
import AppLayout from "../layouts/AppLayout";
import DashboardCard from "../components/DashboardCard";
import StatusBadge from "../components/StatusBadge";
import { formatDate } from "../utils/date";
import { useAdminUi } from "../hooks/useAdminUi";

const DashboardPage = () => {
  const navigate = useNavigate();
  const ui = useAdminUi();
  const [stats, setStats] = useState({ total: 0, active: 0, expiring: 0, expired: 0 });
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState("all");

  const onDelete = async (productId) => {
    if (!window.confirm("Delete this product? This cannot be undone.")) return;
    try {
      await api.delete(`/products/${productId}`);
      load();
    } catch {
      /* optional toast */
    }
  };

  const load = async () => {
    const [statsRes, productsRes] = await Promise.all([
      api.get("/products/dashboard/stats"),
      api.get(`/products${status === "all" ? "" : `?status=${status}`}`),
    ]);
    setStats(statsRes.data);
    setItems(productsRes.data);
  };

  useEffect(() => {
    load();
  }, [status]);

  const reminders = useMemo(() => items.filter((i) => i.warrantyRecord?.status === "expiring").length, [items]);

  return (
    <AppLayout>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <DashboardCard title="Total Products" value={stats.total} icon={<Box size={18} />} color="bg-slate-100" />
        <DashboardCard title="Active" value={stats.active} icon={<ShieldCheck size={18} />} color="bg-emerald-100" />
        <DashboardCard title="Expiring Soon" value={stats.expiring} icon={<ShieldEllipsis size={18} />} color="bg-yellow-100" />
        <DashboardCard title="Expired" value={stats.expired} icon={<ShieldAlert size={18} />} color="bg-red-100" />
      </div>

      <div className={ui.reminder}>
        {reminders} product(s) nearing warranty expiry.
      </div>

      <div className={ui.panel}>
        <div className="flex justify-between mb-4 flex-wrap gap-3">
          <h2 className={ui.panelHeading}>My Products</h2>
          <select className={ui.select} value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="all">All</option>
            <option value="active">Active</option>
            <option value="expiring">Nearing Expiry</option>
            <option value="expired">Expired</option>
          </select>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className={ui.tableHead}>
                <th className="py-2">Product</th>
                <th>Requirement</th>
                <th>Purchase</th>
                <th>Expiry</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map(({ product, warrantyRecord }) => (
                <tr key={product._id} className={ui.tableRow}>
                  <td className={`py-2 font-medium ${ui.tableCell}`}>{product.productName}</td>
                  <td className="max-w-[220px]">
                    <div className={`flex flex-wrap gap-x-2 gap-y-1 text-xs ${ui.tableCellMuted}`}>
                      <span>
                        <span className={`font-medium ${ui.dark ? "text-zinc-500" : "text-slate-500"}`}>Current:</span>{" "}
                        {(product.currentRequirement || "—").slice(0, 80)}
                        {(product.currentRequirement || "").length > 80 ? "…" : ""}
                      </span>
                      {product.editedRequirement ? (
                        <span className={ui.dark ? "text-violet-300" : "text-violet-700"}>
                          <span className={`font-medium ${ui.dark ? "text-violet-200" : "text-violet-900"}`}>Edited:</span>{" "}
                          {product.editedRequirement.slice(0, 80)}
                          {product.editedRequirement.length > 80 ? "…" : ""}
                        </span>
                      ) : null}
                    </div>
                  </td>
                  <td className={ui.tableCellMuted}>{formatDate(product.purchaseDate)}</td>
                  <td className={ui.tableCellMuted}>{formatDate(warrantyRecord.expiryDate)}</td>
                  <td>
                    <StatusBadge status={warrantyRecord.status} variant={ui.dark ? "dark" : "light"} />
                  </td>
                  <td className="text-right whitespace-nowrap">
                    <Link className={`${ui.link} mr-3`} to={`/products/${product._id}`}>
                      Details
                    </Link>
                    <button
                      type="button"
                      className={`${ui.linkSubtle} mr-3`}
                      onClick={() => navigate(`/products/${product._id}/edit`)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className={`text-sm ${ui.dark ? "text-rose-400 hover:text-rose-300" : "text-red-600 hover:underline"}`}
                      onClick={() => onDelete(product._id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppLayout>
  );
};

export default DashboardPage;
