const fs = require("fs");
const path = require("path");
const User = require("../models/User");
const Product = require("../models/Product");
const WarrantyRecord = require("../models/WarrantyRecord");
const MaintenanceHistory = require("../models/MaintenanceHistory");
const { calculateWarranty } = require("../utils/warranty");
const {
  validateObjectId,
  validateProductUpdate,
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

const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    return res.json(users);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const getAllProducts = async (req, res) => {
  try {
    const products = await Product.find().populate("userId", "name email role").sort({ createdAt: -1 });
    const payload = [];

    for (const product of products) {
      let warrantyRecord = await WarrantyRecord.findOne({ productId: product._id });
      if (warrantyRecord) {
        warrantyRecord = await recalculateStatus(warrantyRecord);
      }
      payload.push({ product, warrantyRecord });
    }

    return res.json(payload);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const patchUserRole = async (req, res) => {
  try {
    const idErr = validateObjectId(req.params.id);
    if (idErr) return res.status(400).json({ message: idErr });
    const { role } = req.body;
    if (!role || !/^(user|admin)$/.test(String(role))) return res.status(400).json({ message: "Invalid role" });

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    user.role = role;
    await user.save();
    return res.json({ _id: user._id, name: user.name, email: user.email, role: user.role, createdAt: user.createdAt });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const deleteUser = async (req, res) => {
  try {
    const idErr = validateObjectId(req.params.id);
    if (idErr) return res.status(400).json({ message: idErr });
    if (String(req.params.id) === String(req.user._id)) {
      return res.status(400).json({ message: "Cannot delete your own account" });
    }

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    const products = await Product.find({ userId: user._id });
    for (const product of products) {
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
    }

    await User.deleteOne({ _id: user._id });
    return res.json({ success: true, message: "User deleted" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const patchAdminProduct = async (req, res) => {
  try {
    const idErr = validateObjectId(req.params.id);
    if (idErr) return res.status(400).json({ message: idErr });
    const updErr = validateProductUpdate(req.body);
    if (updErr) return res.status(400).json({ message: updErr });

    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });

    const { productName, purchaseDate, warrantyPeriod, currentRequirement, editedRequirement, clearEdited } = req.body;

    if (productName != null && String(productName).trim() !== "") product.productName = String(productName).trim();
    if (purchaseDate != null && String(purchaseDate).trim() !== "") product.purchaseDate = purchaseDate;
    if (warrantyPeriod != null && String(warrantyPeriod).trim() !== "") {
      product.warrantyPeriod = Number(warrantyPeriod);
    }
    if (currentRequirement != null && String(currentRequirement).trim() !== "") {
      product.currentRequirement = String(currentRequirement).trim();
    }
    if (clearEdited === true || clearEdited === "true") product.editedRequirement = null;
    else if (editedRequirement != null && String(editedRequirement).trim() !== "") {
      product.editedRequirement = String(editedRequirement).trim();
    }

    await product.save();

    const warrantyRecord = await WarrantyRecord.findOne({ productId: product._id });
    if (warrantyRecord) {
      const { expiryDate, status } = calculateWarranty(product.purchaseDate, product.warrantyPeriod);
      warrantyRecord.expiryDate = expiryDate;
      warrantyRecord.status = status;
      await warrantyRecord.save();
      await recalculateStatus(warrantyRecord);
    }

    return res.json({ product, warrantyRecord });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const deleteAdminProduct = async (req, res) => {
  try {
    const idErr = validateObjectId(req.params.id);
    if (idErr) return res.status(400).json({ message: idErr });

    const product = await Product.findById(req.params.id);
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
  getAllUsers,
  getAllProducts,
  patchUserRole,
  deleteUser,
  patchAdminProduct,
  deleteAdminProduct,
};
