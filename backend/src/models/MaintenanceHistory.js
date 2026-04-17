const mongoose = require("mongoose");

const maintenanceHistorySchema = new mongoose.Schema(
  {
    productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    serviceDate: { type: Date, required: true },
    description: { type: String, required: true, trim: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

module.exports = mongoose.model("MaintenanceHistory", maintenanceHistorySchema);
