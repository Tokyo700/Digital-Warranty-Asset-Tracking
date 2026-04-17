const mongoose = require("mongoose");

const warrantyRecordSchema = new mongoose.Schema(
  {
    productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true, unique: true },
    expiryDate: { type: Date, required: true },
    status: { type: String, enum: ["active", "expiring", "expired"], required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

module.exports = mongoose.model("WarrantyRecord", warrantyRecordSchema);
