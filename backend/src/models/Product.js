const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    productName: { type: String, required: true, trim: true },
    purchaseDate: { type: Date, required: true },
    warrantyPeriod: { type: Number, required: true },
    invoiceFile: { type: String, default: "" },
    currentRequirement: { type: String, default: "", trim: true, maxlength: 500 },
    editedRequirement: { type: String, default: null, trim: true, maxlength: 500 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Product", productSchema);
