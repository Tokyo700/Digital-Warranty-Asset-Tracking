const express = require("express");
const upload = require("../middleware/uploadMiddleware");
const { protect } = require("../middleware/authMiddleware");
const {
  addProduct,
  getMyProducts,
  getProductDetails,
  addMaintenance,
  getDashboardStats,
  updateProduct,
  deleteProduct,
} = require("../controllers/productController");

const router = express.Router();

router.get("/dashboard/stats", protect, getDashboardStats);
router.post("/", protect, upload.single("invoiceFile"), addProduct);
router.get("/", protect, getMyProducts);
router.get("/:id", protect, getProductDetails);
router.patch("/:id", protect, updateProduct);
router.delete("/:id", protect, deleteProduct);
router.post("/:id/maintenance", protect, addMaintenance);

module.exports = router;
