const fs = require("fs");
const path = require("path");
const Product = require("../models/Product");
const WarrantyRecord = require("../models/WarrantyRecord");
const MaintenanceHistory = require("../models/MaintenanceHistory");
const { calculateWarranty } = require("../utils/warranty");
const {
  validateObjectId,
  validateProductCreate,
  validateProductUpdate,
  validateMaintenanceBody,
} = require("../utils/validators");

const recalculateStatus = async (record) => {
  const now = new Date();
  const diffDays = Math.ceil((new Date(record.expiryDate) - now) / (1000 * 60 * 60 * 24));

  let status = "active";
  if (diffDays < 0) status = "expired";
  else if (diffDays <= 30) status = "expiring";

  if (record.status !== status) {
    record.status = status;
    await record.save();
  }

  return record;
};

const addProduct = async (req, res) => {
  try {
    const { productName, purchaseDate, warrantyPeriod, currentRequirement } = req.body;

    const createErr = validateProductCreate({ productName, purchaseDate, warrantyPeriod, currentRequirement });
    if (createErr) return res.status(400).json({ message: createErr });

    const invoiceFile = req.file ? req.file.filename : "";

    const product = await Product.create({
      userId: req.user._id,
      productName: String(productName).trim(),
      purchaseDate,
      warrantyPeriod: Number(warrantyPeriod),
      invoiceFile,
      currentRequirement: String(currentRequirement).trim(),
      editedRequirement: null,
    });

    const { expiryDate, status } = calculateWarranty(purchaseDate, warrantyPeriod);
    const warrantyRecord = await WarrantyRecord.create({
      productId: product._id,
      expiryDate,
      status,
    });

    return res.status(201).json({ product, warrantyRecord });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const getMyProducts = async (req, res) => {
  try {
    const filterStatus = req.query.status;

    const products = await Product.find({ userId: req.user._id }).sort({ createdAt: -1 });
    const payload = [];

    for (const product of products) {
      const warrantyRecord = await WarrantyRecord.findOne({ productId: product._id });
      if (!warrantyRecord) continue;

      await recalculateStatus(warrantyRecord);

      if (filterStatus && filterStatus !== "all" && warrantyRecord.status !== filterStatus) {
        continue;
      }

      payload.push({ product, warrantyRecord });
    }

    return res.json(payload);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const getProductDetails = async (req, res) => {
  try {
    const idErr = validateObjectId(req.params.id);
    if (idErr) return res.status(400).json({ message: idErr });

    const product = await Product.findOne({ _id: req.params.id, userId: req.user._id });
    if (!product) return res.status(404).json({ message: "Product not found" });

    const warrantyRecord = await WarrantyRecord.findOne({ productId: product._id });
    if (warrantyRecord) await recalculateStatus(warrantyRecord);

    const maintenanceHistory = await MaintenanceHistory.find({ productId: product._id }).sort({ serviceDate: -1 });

    return res.json({ product, warrantyRecord, maintenanceHistory });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const addMaintenance = async (req, res) => {
  try {
    const idErr = validateObjectId(req.params.id);
    if (idErr) return res.status(400).json({ message: idErr });

    const { serviceDate, description } = req.body;
    const mErr = validateMaintenanceBody({ serviceDate, description });
    if (mErr) return res.status(400).json({ message: mErr });

    const product = await Product.findOne({ _id: req.params.id, userId: req.user._id });
    if (!product) return res.status(404).json({ message: "Product not found" });

    const maintenance = await MaintenanceHistory.create({
      productId: product._id,
      serviceDate,
      description: String(description).trim(),
    });

    return res.status(201).json(maintenance);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const getDashboardStats = async (req, res) => {
  try {
    const products = await Product.find({ userId: req.user._id });

    let active = 0;
    let expiring = 0;
    let expired = 0;

    for (const product of products) {
      const warrantyRecord = await WarrantyRecord.findOne({ productId: product._id });
      if (!warrantyRecord) continue;
      await recalculateStatus(warrantyRecord);

      if (warrantyRecord.status === "active") active += 1;
      if (warrantyRecord.status === "expiring") expiring += 1;
      if (warrantyRecord.status === "expired") expired += 1;
    }

    return res.json({ total: products.length, active, expiring, expired });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const updateProduct = async (req, res) => {
  try {
    const idErr = validateObjectId(req.params.id);
    if (idErr) return res.status(400).json({ message: idErr });

    const updErr = validateProductUpdate(req.body);
    if (updErr) return res.status(400).json({ message: updErr });

    const product = await Product.findOne({ _id: req.params.id, userId: req.user._id });
    if (!product) return res.status(404).json({ message: "Product not found" });

    const {
      productName,
      purchaseDate,
      warrantyPeriod,
      currentRequirement,
      editedRequirement,
      clearEdited,
    } = req.body;

    if (productName != null && String(productName).trim() !== "") {
      product.productName = String(productName).trim();
    }
    if (purchaseDate != null && String(purchaseDate).trim() !== "") {
      product.purchaseDate = purchaseDate;
    }
    if (warrantyPeriod != null && String(warrantyPeriod).trim() !== "") {
      product.warrantyPeriod = Number(warrantyPeriod);
    }
    if (currentRequirement != null && String(currentRequirement).trim() !== "") {
      product.currentRequirement = String(currentRequirement).trim();
    }
    if (clearEdited === true || clearEdited === "true") {
      product.editedRequirement = null;
    } else if (editedRequirement != null && String(editedRequirement).trim() !== "") {
      product.editedRequirement = String(editedRequirement).trim();
    }

    await product.save();

    let warrantyRecord = await WarrantyRecord.findOne({ productId: product._id });
    if (warrantyRecord) {
      const { expiryDate, status } = calculateWarranty(product.purchaseDate, product.warrantyPeriod);
      warrantyRecord.expiryDate = expiryDate;
      warrantyRecord.status = status;
      await warrantyRecord.save();
      warrantyRecord = await recalculateStatus(warrantyRecord);
    }

    return res.json({ product, warrantyRecord });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const idErr = validateObjectId(req.params.id);
    if (idErr) return res.status(400).json({ message: idErr });

    const product = await Product.findOne({ _id: req.params.id, userId: req.user._id });
    if (!product) return res.status(404).json({ message: "Product not found" });

    if (product.invoiceFile) {
      const filePath = path.join(__dirname, "..", "..", "uploads", product.invoiceFile);
      try {
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
      } catch {
        /* ignore */
      }
    }

    await MaintenanceHistory.deleteMany({ productId: product._id });
    await WarrantyRecord.deleteOne({ productId: product._id });
    await Product.deleteOne({ _id: product._id });

    return res.json({ success: true, message: "Product deleted" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

module.exports = {
  addProduct,
  getMyProducts,
  getProductDetails,
  addMaintenance,
  getDashboardStats,
  updateProduct,
  deleteProduct,
};
