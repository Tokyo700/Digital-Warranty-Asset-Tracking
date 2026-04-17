import { useCallback, useEffect, useMemo, useState } from "react";
import api from "../api/axios";
import AppLayout from "../layouts/AppLayout";
import StatusBadge from "../components/StatusBadge";
import { formatDate } from "../utils/date";
import {
  validateProductName,
  validatePurchaseDate,
  validateWarrantyMonths,
  validateRequirement,
  validateEditedRequirement,
} from "../utils/validation";
import { Download, Package, RefreshCw, Search, Shield, Users } from "lucide-react";

const emptyProductForm = () => ({
  productName: "",
  purchaseDate: "",
  warrantyPeriod: "",
  currentRequirement: "",
  editedRequirement: "",
  clearEdited: false,
});

const StatCard = ({ icon: Icon, label, value, sub }) => (
  <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 shadow-inner shadow-black/20">
    <div className="flex items-start justify-between gap-2">
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">{label}</p>
        <p className="mt-1 text-2xl font-semibold tabular-nums text-zinc-50">{value}</p>
        {sub && <p className="mt-1 text-xs text-zinc-500">{sub}</p>}
      </div>
      {Icon && (
        <span className="rounded-lg bg-zinc-800 p-2 text-violet-400 ring-1 ring-zinc-700">
          <Icon size={18} />
        </span>
      )}
    </div>
  </div>
);

const csvEscape = (s) => {
  const t = String(s ?? "");
  if (/[",\n]/.test(t)) return `"${t.replace(/"/g, '""')}"`;
  return t;
};

const AdminPage = () => {
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [editingProductId, setEditingProductId] = useState(null);
  const [productForm, setProductForm] = useState(emptyProductForm());
  const [loading, setLoading] = useState(true);
  const [userQuery, setUserQuery] = useState("");
  const [productQuery, setProductQuery] = useState("");
  const [productStatusFilter, setProductStatusFilter] = useState("all");
  const [apiOk, setApiOk] = useState(null);
  const [lastLoadedAt, setLastLoadedAt] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [usersRes, productsRes] = await Promise.all([api.get("/admin/users"), api.get("/admin/products")]);
      setUsers(usersRes.data);
      setProducts(productsRes.data);
      setLastLoadedAt(new Date());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load().catch(() => setMsg({ type: "err", text: "Failed to load admin data" }));
  }, [load]);

  useEffect(() => {
    const base = import.meta.env.VITE_API_URL?.replace(/\/api\/?$/, "") || "http://localhost:5000";
    fetch(`${base}/api/health`)
      .then((r) => r.json())
      .then((j) => setApiOk(Boolean(j?.success)))
      .catch(() => setApiOk(false));
  }, []);

  const productCountByUserId = useMemo(() => {
    const m = {};
    for (const { product: p } of products) {
      const uid = p.userId?._id != null ? String(p.userId._id) : p.userId != null ? String(p.userId) : "";
      if (!uid) continue;
      m[uid] = (m[uid] || 0) + 1;
    }
    return m;
  }, [products]);

  const stats = useMemo(() => {
    const admins = users.filter((u) => u.role === "admin").length;
    const regular = users.length - admins;
    let active = 0;
    let expiring = 0;
    let expired = 0;
    let none = 0;
    let withEditedReq = 0;
    for (const { product: p, warrantyRecord: w } of products) {
      if (p.editedRequirement) withEditedReq += 1;
      if (!w) {
        none += 1;
        continue;
      }
      if (w.status === "active") active += 1;
      else if (w.status === "expiring") expiring += 1;
      else if (w.status === "expired") expired += 1;
    }
    return {
      usersTotal: users.length,
      admins,
      regular,
      productsTotal: products.length,
      warranty: { active, expiring, expired, none },
      withEditedReq,
    };
  }, [users, products]);

  const filteredUsers = useMemo(() => {
    const q = userQuery.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        (u.name || "").toLowerCase().includes(q) ||
        (u.email || "").toLowerCase().includes(q) ||
        (u.role || "").toLowerCase().includes(q)
    );
  }, [users, userQuery]);

  const filteredProducts = useMemo(() => {
    let rows = products;
    const q = productQuery.trim().toLowerCase();
    if (q) {
      rows = rows.filter(({ product: p }) => {
        const ownerName = (p.userId?.name || "").toLowerCase();
        const ownerEmail = (p.userId?.email || "").toLowerCase();
        return (
          (p.productName || "").toLowerCase().includes(q) ||
          ownerName.includes(q) ||
          ownerEmail.includes(q) ||
          (p.currentRequirement || "").toLowerCase().includes(q) ||
          (p.editedRequirement || "").toLowerCase().includes(q)
        );
      });
    }
    if (productStatusFilter !== "all") {
      rows = rows.filter(({ warrantyRecord: w }) => {
        if (productStatusFilter === "none") return !w;
        return w?.status === productStatusFilter;
      });
    }
    return rows;
  }, [products, productQuery, productStatusFilter]);

  const flash = (type, text) => {
    setMsg({ type, text });
    if (text) setTimeout(() => setMsg((m) => (m.text === text ? { type: "", text: "" } : m)), 4000);
  };

  const onRoleChange = async (userId, role) => {
    try {
      await api.patch(`/admin/users/${userId}`, { role });
      flash("ok", "User role updated");
      load();
    } catch (e) {
      flash("err", e.response?.data?.message || "Update failed");
    }
  };

  const onDeleteUser = async (userId) => {
    if (!window.confirm("Delete this user and all their products?")) return;
    try {
      await api.delete(`/admin/users/${userId}`);
      flash("ok", "User deleted");
      load();
    } catch (e) {
      flash("err", e.response?.data?.message || "Delete failed");
    }
  };

  const openEditProduct = (row) => {
    const p = row.product;
    const pd = p.purchaseDate ? String(p.purchaseDate).slice(0, 10) : "";
    setEditingProductId(p._id);
    setProductForm({
      productName: p.productName || "",
      purchaseDate: pd,
      warrantyPeriod: String(p.warrantyPeriod ?? ""),
      currentRequirement: p.currentRequirement || "",
      editedRequirement: p.editedRequirement || "",
      clearEdited: false,
    });
  };

  const saveProduct = async (e) => {
    e.preventDefault();
    const errs = [
      validateProductName(productForm.productName),
      validatePurchaseDate(productForm.purchaseDate),
      validateWarrantyMonths(productForm.warrantyPeriod),
    ];
    const cr = productForm.currentRequirement.trim();
    if (cr) errs.push(validateRequirement(productForm.currentRequirement));
    if (!productForm.clearEdited && productForm.editedRequirement.trim()) {
      errs.push(validateEditedRequirement(productForm.editedRequirement));
    }
    const first = errs.find(Boolean);
    if (first) {
      flash("err", first);
      return;
    }
    try {
      const body = {
        productName: productForm.productName.trim(),
        purchaseDate: productForm.purchaseDate,
        warrantyPeriod: productForm.warrantyPeriod,
      };
      if (cr) body.currentRequirement = cr;
      if (productForm.clearEdited) body.clearEdited = true;
      else if (productForm.editedRequirement.trim()) body.editedRequirement = productForm.editedRequirement.trim();

      await api.patch(`/admin/products/${editingProductId}`, body);
      flash("ok", "Product updated");
      setEditingProductId(null);
      setProductForm(emptyProductForm());
      load();
    } catch (e) {
      flash("err", e.response?.data?.message || "Save failed");
    }
  };

  const onDeleteProduct = async (id) => {
    if (!window.confirm("Delete this product permanently?")) return;
    try {
      await api.delete(`/admin/products/${id}`);
      flash("ok", "Product deleted");
      if (editingProductId === id) {
        setEditingProductId(null);
        setProductForm(emptyProductForm());
      }
      load();
    } catch (e) {
      flash("err", e.response?.data?.message || "Delete failed");
    }
  };

  const exportProductsCsv = () => {
    const headers = ["Product", "Owner email", "Owner name", "Purchase", "Expiry", "Status", "Has edited req"];
    const lines = [
      headers.map(csvEscape).join(","),
      ...filteredProducts.map(({ product: p, warrantyRecord: w }) =>
        [
          p.productName,
          p.userId?.email ?? "",
          p.userId?.name ?? "",
          p.purchaseDate ? String(p.purchaseDate).slice(0, 10) : "",
          w?.expiryDate ? String(w.expiryDate).slice(0, 10) : "",
          w?.status ?? "none",
          p.editedRequirement ? "yes" : "no",
        ]
          .map(csvEscape)
          .join(",")
      ),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `admin-products-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    flash("ok", "Exported filtered products to CSV");
  };

  const copyText = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      flash("ok", "Copied to clipboard");
    } catch {
      flash("err", "Could not copy");
    }
  };

  return (
    <AppLayout>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold text-zinc-50">Overview</h1>
          <p className="text-sm text-zinc-500 mt-0.5">
            {lastLoadedAt ? `Last refreshed ${lastLoadedAt.toLocaleTimeString()}` : "Loading…"}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ${
              apiOk === null
                ? "bg-zinc-800 text-zinc-400 ring-zinc-700"
                : apiOk
                  ? "bg-emerald-950/80 text-emerald-300 ring-emerald-800"
                  : "bg-rose-950/80 text-rose-300 ring-rose-800"
            }`}
          >
            API {apiOk === null ? "…" : apiOk ? "healthy" : "unreachable"}
          </span>
          <button
            type="button"
            onClick={() => load().catch(() => flash("err", "Refresh failed"))}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-200 hover:bg-zinc-800 disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>
      </div>

      {msg.text && (
        <div
          className={`mb-6 rounded-lg border px-4 py-3 text-sm ${
            msg.type === "ok"
              ? "border-emerald-800 bg-emerald-950/50 text-emerald-200"
              : "border-rose-900 bg-rose-950/40 text-rose-200"
          }`}
        >
          {msg.text}
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
        <StatCard icon={Users} label="Users" value={stats.usersTotal} sub={`${stats.admins} admin · ${stats.regular} user`} />
        <StatCard icon={Package} label="Products" value={stats.productsTotal} sub={`${stats.withEditedReq} with edited req`} />
        <StatCard
          icon={Shield}
          label="Warranties"
          value={stats.warranty.active + stats.warranty.expiring + stats.warranty.expired}
          sub={`${stats.warranty.active} active · ${stats.warranty.expiring} expiring · ${stats.warranty.expired} expired`}
        />
        <StatCard label="No warranty row" value={stats.warranty.none} sub="Orphan / data issue" />
      </div>

      <div className="grid gap-8">
        <section className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6 shadow-xl shadow-black/20">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-4">
            <h2 className="text-lg font-semibold text-zinc-100">Users</h2>
            <div className="relative w-full sm:max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={16} />
              <input
                type="search"
                placeholder="Search name, email, role…"
                value={userQuery}
                onChange={(e) => setUserQuery(e.target.value)}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-950 py-2 pl-9 pr-3 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-violet-500/40"
              />
            </div>
          </div>
          <div className="flex justify-between text-xs text-zinc-500 mb-2">
            <span>
              Showing {filteredUsers.length} of {users.length}
            </span>
          </div>
          <div className="overflow-x-auto rounded-xl border border-zinc-800">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-zinc-800 bg-zinc-900/80 text-zinc-400 text-xs uppercase tracking-wide">
                  <th className="px-4 py-3 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium">Email</th>
                  <th className="px-4 py-3 font-medium">Joined</th>
                  <th className="px-4 py-3 font-medium text-center">Products</th>
                  <th className="px-4 py-3 font-medium">Role</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800">
                {loading && (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-zinc-500">
                      Loading users…
                    </td>
                  </tr>
                )}
                {!loading &&
                  filteredUsers.map((u) => (
                    <tr key={u._id} className="hover:bg-zinc-800/30">
                      <td className="px-4 py-3 text-zinc-200">{u.name}</td>
                      <td className="px-4 py-3 text-zinc-400">
                        <span className="break-all">{u.email}</span>
                        <button
                          type="button"
                          onClick={() => copyText(u.email)}
                          className="ml-2 text-xs text-violet-400 hover:text-violet-300"
                        >
                          Copy
                        </button>
                      </td>
                      <td className="px-4 py-3 text-zinc-500 whitespace-nowrap">
                        {u.createdAt ? formatDate(u.createdAt) : "—"}
                      </td>
                      <td className="px-4 py-3 text-center tabular-nums text-zinc-300">
                        {productCountByUserId[String(u._id)] ?? 0}
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={u.role}
                          onChange={(e) => onRoleChange(u._id, e.target.value)}
                          className="rounded-lg border border-zinc-700 bg-zinc-950 px-2 py-1.5 text-zinc-200 text-xs focus:outline-none focus:ring-2 focus:ring-violet-500/50"
                        >
                          <option value="user">user</option>
                          <option value="admin">admin</option>
                        </select>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => onDeleteUser(u._id)}
                          className="text-xs font-medium text-rose-400 hover:text-rose-300"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                {!loading && filteredUsers.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-zinc-500">
                      No users match your search.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6 shadow-xl shadow-black/20">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between mb-4">
            <h2 className="text-lg font-semibold text-zinc-100">Products</h2>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:flex-wrap">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={16} />
                <input
                  type="search"
                  placeholder="Search product, owner, requirements…"
                  value={productQuery}
                  onChange={(e) => setProductQuery(e.target.value)}
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-950 py-2 pl-9 pr-3 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-violet-500/40"
                />
              </div>
              <select
                value={productStatusFilter}
                onChange={(e) => setProductStatusFilter(e.target.value)}
                className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-200 focus:outline-none focus:ring-2 focus:ring-violet-500/40"
              >
                <option value="all">All statuses</option>
                <option value="active">Active</option>
                <option value="expiring">Expiring</option>
                <option value="expired">Expired</option>
                <option value="none">No warranty record</option>
              </select>
              <button
                type="button"
                onClick={exportProductsCsv}
                disabled={filteredProducts.length === 0}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-zinc-600 bg-zinc-900 px-3 py-2 text-sm text-zinc-200 hover:bg-zinc-800 disabled:opacity-40"
              >
                <Download size={16} />
                Export CSV
              </button>
            </div>
          </div>
          <div className="flex justify-between text-xs text-zinc-500 mb-2">
            <span>
              Showing {filteredProducts.length} of {products.length}
            </span>
          </div>
          <div className="overflow-x-auto rounded-xl border border-zinc-800">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-zinc-800 bg-zinc-900/80 text-zinc-400 text-xs uppercase tracking-wide">
                  <th className="px-4 py-3 font-medium">Product</th>
                  <th className="px-4 py-3 font-medium">Owner</th>
                  <th className="px-4 py-3 font-medium whitespace-nowrap">Purchase</th>
                  <th className="px-4 py-3 font-medium whitespace-nowrap">Expiry</th>
                  <th className="px-4 py-3 font-medium">Requirement</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800">
                {loading && (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-zinc-500">
                      Loading products…
                    </td>
                  </tr>
                )}
                {!loading &&
                  filteredProducts.map((row) => {
                    const p = row.product;
                    const reqPreview = (p.currentRequirement || "—").slice(0, 36);
                    const edited = p.editedRequirement ? " (edited)" : "";
                    return (
                      <tr key={p._id} className="hover:bg-zinc-800/30">
                        <td className="px-4 py-3 text-zinc-200 font-medium">{p.productName}</td>
                        <td className="px-4 py-3 text-zinc-400">
                          <div>{p.userId?.name}</div>
                          <div className="text-xs text-zinc-500 break-all">{p.userId?.email}</div>
                        </td>
                        <td className="px-4 py-3 text-zinc-400 whitespace-nowrap">{formatDate(p.purchaseDate)}</td>
                        <td className="px-4 py-3 text-zinc-400 whitespace-nowrap">
                          {row.warrantyRecord ? formatDate(row.warrantyRecord.expiryDate) : "—"}
                        </td>
                        <td className="px-4 py-3 text-zinc-400 max-w-[180px] truncate" title={p.currentRequirement}>
                          {reqPreview}
                          {edited && <span className="text-violet-400">{edited}</span>}
                        </td>
                        <td className="px-4 py-3">
                          {row.warrantyRecord ? (
                            <StatusBadge status={row.warrantyRecord.status} variant="dark" />
                          ) : (
                            <span className="text-zinc-600">—</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => openEditProduct(row)}
                            className="text-xs font-medium text-violet-400 hover:text-violet-300 mr-3"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteProduct(p._id)}
                            className="text-xs font-medium text-rose-400 hover:text-rose-300"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                {!loading && filteredProducts.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-zinc-500">
                      No products match filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {editingProductId && (
            <form
              onSubmit={saveProduct}
              className="mt-6 rounded-xl border border-violet-500/30 bg-zinc-950/60 p-5 space-y-3"
            >
              <h3 className="text-sm font-semibold text-violet-200">Edit product (admin)</h3>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="text-xs text-zinc-500">Name</label>
                  <input
                    className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100"
                    value={productForm.productName}
                    onChange={(e) => setProductForm({ ...productForm, productName: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-xs text-zinc-500">Warranty (months)</label>
                  <input
                    className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100"
                    value={productForm.warrantyPeriod}
                    onChange={(e) => setProductForm({ ...productForm, warrantyPeriod: e.target.value })}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs text-zinc-500">Purchase date</label>
                  <input
                    type="date"
                    className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100"
                    value={productForm.purchaseDate}
                    onChange={(e) => setProductForm({ ...productForm, purchaseDate: e.target.value })}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs text-zinc-500">Current requirement</label>
                  <textarea
                    className="mt-1 w-full min-h-[80px] rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100"
                    value={productForm.currentRequirement}
                    onChange={(e) => setProductForm({ ...productForm, currentRequirement: e.target.value })}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs text-zinc-500">Edited requirement</label>
                  <textarea
                    className="mt-1 w-full min-h-[60px] rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100"
                    value={productForm.editedRequirement}
                    onChange={(e) => setProductForm({ ...productForm, editedRequirement: e.target.value, clearEdited: false })}
                    disabled={productForm.clearEdited}
                  />
                </div>
                <label className="sm:col-span-2 flex items-center gap-2 text-xs text-zinc-400">
                  <input
                    type="checkbox"
                    checked={productForm.clearEdited}
                    onChange={(e) => setProductForm({ ...productForm, clearEdited: e.target.checked })}
                  />
                  Clear edited requirement
                </label>
              </div>
              <div className="flex gap-2 pt-2">
                <button type="submit" className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-500">
                  Save
                </button>
                <button
                  type="button"
                  className="rounded-lg border border-zinc-600 px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-800"
                  onClick={() => {
                    setEditingProductId(null);
                    setProductForm(emptyProductForm());
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </section>
      </div>
    </AppLayout>
  );
};

export default AdminPage;
