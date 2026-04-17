import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../api/axios";
import AppLayout from "../layouts/AppLayout";
import {
  validateProductName,
  validatePurchaseDate,
  validateWarrantyMonths,
  validateRequirement,
  validateEditedRequirement,
} from "../utils/validation";
import { useAdminUi } from "../hooks/useAdminUi";

const EditProductPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const ui = useAdminUi();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    productName: "",
    purchaseDate: "",
    warrantyPeriod: "",
    currentRequirement: "",
    editedRequirement: "",
    clearEdited: false,
  });

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await api.get(`/products/${id}`);
        const p = res.data.product;
        const pd = p.purchaseDate ? String(p.purchaseDate).slice(0, 10) : "";
        setForm({
          productName: p.productName || "",
          purchaseDate: pd,
          warrantyPeriod: String(p.warrantyPeriod ?? ""),
          currentRequirement: p.currentRequirement || "",
          editedRequirement: p.editedRequirement || "",
          clearEdited: false,
        });
      } catch (e) {
        setError(e.response?.data?.message || "Failed to load product");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const errs = [
      validateProductName(form.productName),
      validatePurchaseDate(form.purchaseDate),
      validateWarrantyMonths(form.warrantyPeriod),
    ];
    const crTrim = form.currentRequirement.trim();
    if (crTrim) errs.push(validateRequirement(form.currentRequirement));
    if (!form.clearEdited && form.editedRequirement.trim()) {
      errs.push(validateEditedRequirement(form.editedRequirement));
    }
    const first = errs.find(Boolean);
    if (first) {
      setError(first);
      return;
    }
    try {
      const body = {
        productName: form.productName.trim(),
        purchaseDate: form.purchaseDate,
        warrantyPeriod: form.warrantyPeriod,
      };
      if (crTrim) body.currentRequirement = crTrim;
      if (form.clearEdited) body.clearEdited = true;
      else if (form.editedRequirement.trim()) body.editedRequirement = form.editedRequirement.trim();

      await api.patch(`/products/${id}`, body);
      navigate(`/products/${id}`);
    } catch (err) {
      setError(err.response?.data?.message || "Update failed");
    }
  };

  if (loading) {
    return (
      <AppLayout>
        <p className={ui.muted}>Loading…</p>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="max-w-xl">
        <Link to={`/products/${id}`} className={`${ui.link} mb-4 inline-block`}>
          ← Back to product
        </Link>
        <form onSubmit={onSubmit} className={ui.panelMuted}>
          <h1 className={`${ui.heading} mb-1`}>Edit product</h1>
          <p className={`${ui.formIntro} mb-6`}>All fields are validated before save.</p>
          {error && <p className={`mb-4 text-sm ${ui.dark ? "text-rose-400" : "text-red-600"}`}>{error}</p>}
          <label className={ui.label}>Product name</label>
          <input className={`${ui.input} mb-3`} value={form.productName} onChange={(e) => setForm({ ...form, productName: e.target.value })} />
          <label className={ui.label}>Purchase date</label>
          <input className={`${ui.input} mb-3`} type="date" value={form.purchaseDate} onChange={(e) => setForm({ ...form, purchaseDate: e.target.value })} />
          <label className={ui.label}>Warranty (months)</label>
          <input className={`${ui.input} mb-3`} value={form.warrantyPeriod} onChange={(e) => setForm({ ...form, warrantyPeriod: e.target.value })} />
          <label className={ui.label}>Current requirement</label>
          <textarea className={`${ui.textarea} mb-3 min-h-[100px]`} value={form.currentRequirement} onChange={(e) => setForm({ ...form, currentRequirement: e.target.value })} />
          <label className={ui.label}>Edited requirement (optional)</label>
          <textarea
            className={`${ui.textarea} mb-2 min-h-[80px]`}
            placeholder="Shows beside current requirement when set"
            value={form.editedRequirement}
            onChange={(e) => setForm({ ...form, editedRequirement: e.target.value, clearEdited: false })}
            disabled={form.clearEdited}
          />
          <label className={`flex items-center gap-2 text-sm mb-4 ${ui.dark ? "text-zinc-300" : "text-slate-700"}`}>
            <input type="checkbox" checked={form.clearEdited} onChange={(e) => setForm({ ...form, clearEdited: e.target.checked })} />
            Clear edited requirement
          </label>
          <div className="flex gap-3">
            <button type="submit" className={ui.btnPrimary}>
              Save changes
            </button>
            <Link to={`/products/${id}`} className={ui.btnSecondary}>
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </AppLayout>
  );
};

export default EditProductPage;
