import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../api/axios";
import AppLayout from "../layouts/AppLayout";
import StatusBadge from "../components/StatusBadge";
import { formatDate } from "../utils/date";
import {
  validatePurchaseDate,
  validateMaintenanceDescription,
  validateEditedRequirement,
} from "../utils/validation";
import { useAdminUi } from "../hooks/useAdminUi";

const ProductDetailsPage = () => {
  const { id } = useParams();
  const ui = useAdminUi();
  const [data, setData] = useState(null);
  const [form, setForm] = useState({ serviceDate: "", description: "" });
  const [editForm, setEditForm] = useState({ editedRequirement: "", clearEdited: false });
  const [reqError, setReqError] = useState("");
  const [maintError, setMaintError] = useState("");

  const load = async () => {
    const res = await api.get(`/products/${id}`);
    setData(res.data);
    setEditForm({
      editedRequirement: res.data.product?.editedRequirement || "",
      clearEdited: false,
    });
  };

  useEffect(() => {
    load();
  }, [id]);

  const addMaintenance = async (e) => {
    e.preventDefault();
    setMaintError("");
    const dErr = validatePurchaseDate(form.serviceDate);
    const descErr = validateMaintenanceDescription(form.description);
    const first = dErr || descErr;
    if (first) {
      setMaintError(first);
      return;
    }
    try {
      await api.post(`/products/${id}/maintenance`, {
        serviceDate: form.serviceDate,
        description: form.description.trim(),
      });
      setForm({ serviceDate: "", description: "" });
      load();
    } catch (err) {
      setMaintError(err.response?.data?.message || "Could not add maintenance");
    }
  };

  const saveEditedRequirement = async (e) => {
    e.preventDefault();
    setReqError("");
    if (editForm.clearEdited) {
      try {
        await api.patch(`/products/${id}`, { clearEdited: true });
        setEditForm({ editedRequirement: "", clearEdited: false });
        load();
      } catch (err) {
        setReqError(err.response?.data?.message || "Update failed");
      }
      return;
    }
    const err = validateEditedRequirement(editForm.editedRequirement);
    if (err) {
      setReqError(err);
      return;
    }
    try {
      await api.patch(`/products/${id}`, { editedRequirement: editForm.editedRequirement.trim() });
      load();
    } catch (err) {
      setReqError(err.response?.data?.message || "Update failed");
    }
  };

  if (!data)
    return (
      <AppLayout>
        <p className={ui.muted}>Loading…</p>
      </AppLayout>
    );

  const uploadsUrl = import.meta.env.VITE_UPLOADS_URL || "http://localhost:5000/uploads";
  const p = data.product;
  const reqLabel = ui.dark ? "text-xs font-semibold uppercase tracking-wide text-zinc-500 mb-2" : "text-xs font-semibold uppercase tracking-wide text-slate-500 mb-2";
  const sectionTitle = ui.dark ? "font-semibold text-zinc-100 mb-3" : "font-semibold mb-3";

  return (
    <AppLayout>
      <div className={`${ui.panelMuted} mb-6`}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className={`${ui.headingLg} mb-2`}>{p.productName}</h1>
            <p className={ui.subtext}>Purchase: {formatDate(p.purchaseDate)}</p>
            <p className={`${ui.subtext} mb-2`}>Expiry: {formatDate(data.warrantyRecord?.expiryDate)}</p>
            {data.warrantyRecord && <StatusBadge status={data.warrantyRecord.status} variant={ui.dark ? "dark" : "light"} />}
          </div>
          <Link to={`/products/${id}/edit`} className={ui.link}>
            Edit product
          </Link>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <div className={ui.reqCurrentBox}>
            <p className={reqLabel}>Current requirement</p>
            <p className={`text-sm whitespace-pre-wrap ${ui.dark ? "text-zinc-200" : "text-slate-800"}`}>{p.currentRequirement || "—"}</p>
          </div>
          <div className={ui.reqEditedBox}>
            <p className={ui.dark ? "text-xs font-semibold uppercase tracking-wide text-violet-300 mb-2" : "text-xs font-semibold uppercase tracking-wide text-violet-700 mb-2"}>
              Edited
            </p>
            {p.editedRequirement ? (
              <p className={`text-sm whitespace-pre-wrap ${ui.dark ? "text-violet-100" : "text-violet-950"}`}>{p.editedRequirement}</p>
            ) : (
              <p className={`text-sm ${ui.dark ? "text-violet-300/90" : "text-violet-700/80"}`}>No edited version yet — use the form below.</p>
            )}
          </div>
        </div>

        {p.invoiceFile && (
          <a className={`block mt-4 text-sm ${ui.link}`} href={`${uploadsUrl}/${p.invoiceFile}`} target="_blank" rel="noreferrer">
            View invoice
          </a>
        )}
      </div>

      <div className={`${ui.panelMuted} mb-6`}>
        <h2 className={`${sectionTitle} mb-2`}>Update edited requirement</h2>
        <p className={`${ui.formIntro} mb-4`}>
          Your original requirement stays in <strong>Current</strong>; changes appear under <strong>Edited</strong> beside it on the dashboard.
        </p>
        {reqError && <p className={`mb-3 text-sm ${ui.dark ? "text-rose-400" : "text-red-600"}`}>{reqError}</p>}
        <form onSubmit={saveEditedRequirement} className="space-y-3 max-w-2xl">
          <textarea
            className={ui.textarea}
            placeholder="1–500 characters"
            value={editForm.editedRequirement}
            onChange={(e) => setEditForm({ ...editForm, editedRequirement: e.target.value, clearEdited: false })}
            disabled={editForm.clearEdited}
          />
          <label className={`flex items-center gap-2 text-sm ${ui.dark ? "text-zinc-300" : "text-slate-700"}`}>
            <input
              type="checkbox"
              checked={editForm.clearEdited}
              onChange={(e) => setEditForm({ ...editForm, clearEdited: e.target.checked })}
            />
            Remove edited version (keep current only)
          </label>
          <button type="submit" className={ui.btnPrimary}>
            Save requirement changes
          </button>
        </form>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <form onSubmit={addMaintenance} className={ui.panelMuted}>
          <h2 className={sectionTitle}>Add maintenance</h2>
          {maintError && <p className={`mb-3 text-sm ${ui.dark ? "text-rose-400" : "text-red-600"}`}>{maintError}</p>}
          <input className={`${ui.input} mb-3`} type="date" value={form.serviceDate} onChange={(e) => setForm({ ...form, serviceDate: e.target.value })} />
          <textarea
            className={`${ui.textarea} mb-3`}
            placeholder="Description (5–2000 characters)"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <button type="submit" className={ui.btnPrimary}>
            Add entry
          </button>
        </form>

        <div className={ui.panelMuted}>
          <h2 className={sectionTitle}>Maintenance history</h2>
          <div className="space-y-3">
            {data.maintenanceHistory.map((item) => (
              <div key={item._id} className={ui.maintenanceItem}>
                <p className={`text-sm ${ui.muted}`}>{formatDate(item.serviceDate)}</p>
                <p className={`text-sm ${ui.dark ? "text-zinc-200" : ""}`}>{item.description}</p>
              </div>
            ))}
            {data.maintenanceHistory.length === 0 && <p className={ui.muted}>No maintenance entries yet.</p>}
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default ProductDetailsPage;
