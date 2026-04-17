import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import AppLayout from "../layouts/AppLayout";
import {
  validateProductName,
  validatePurchaseDate,
  validateWarrantyMonths,
  validateRequirement,
} from "../utils/validation";
import { useAdminUi } from "../hooks/useAdminUi";

const AddProductPage = () => {
  const navigate = useNavigate();
  const ui = useAdminUi();
  const [form, setForm] = useState({
    productName: "",
    purchaseDate: "",
    warrantyPeriod: "",
    currentRequirement: "",
  });
  const [invoiceFile, setInvoiceFile] = useState(null);
  const [error, setError] = useState("");

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const errs = [
      validateProductName(form.productName),
      validatePurchaseDate(form.purchaseDate),
      validateWarrantyMonths(form.warrantyPeriod),
      validateRequirement(form.currentRequirement),
    ];
    const first = errs.find(Boolean);
    if (first) {
      setError(first);
      return;
    }
    try {
      const data = new FormData();
      data.append("productName", form.productName.trim());
      data.append("purchaseDate", form.purchaseDate);
      data.append("warrantyPeriod", form.warrantyPeriod);
      data.append("currentRequirement", form.currentRequirement.trim());
      if (invoiceFile) data.append("invoiceFile", invoiceFile);

      await api.post("/products", data, { headers: { "Content-Type": "multipart/form-data" } });
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Could not save product");
    }
  };

  return (
    <AppLayout>
      <form onSubmit={onSubmit} className={`max-w-xl ${ui.panelMuted}`}>
        <h1 className={`${ui.heading} mb-4`}>Add Product</h1>
        {error && <p className={`mb-3 text-sm ${ui.dark ? "text-rose-400" : "text-red-600"}`}>{error}</p>}
        <input
          className={`${ui.input} mb-3`}
          placeholder="Product Name"
          value={form.productName}
          onChange={(e) => setForm({ ...form, productName: e.target.value })}
        />
        <input className={`${ui.input} mb-3`} type="date" value={form.purchaseDate} onChange={(e) => setForm({ ...form, purchaseDate: e.target.value })} />
        <input
          className={`${ui.input} mb-3`}
          type="text"
          inputMode="numeric"
          placeholder="Warranty period (1–24 months)"
          value={form.warrantyPeriod}
          onChange={(e) => setForm({ ...form, warrantyPeriod: e.target.value })}
        />
        <label className={ui.label}>Current requirement</label>
        <textarea
          className={`${ui.textarea} mb-3 min-h-[100px]`}
          placeholder="Describe warranty / support expectations (1–500 characters)"
          value={form.currentRequirement}
          onChange={(e) => setForm({ ...form, currentRequirement: e.target.value })}
        />
        <input className={`${ui.input} mb-4`} type="file" accept=".pdf,.png,.jpg,.jpeg,.webp" onChange={(e) => setInvoiceFile(e.target.files?.[0] || null)} />
        <button type="submit" className={ui.btnPrimary}>
          Save Product
        </button>
      </form>
    </AppLayout>
  );
};

export default AddProductPage;
