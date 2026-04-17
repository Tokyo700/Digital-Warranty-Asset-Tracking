const express = require("express");
const {
  getAllUsers,
  getAllProducts,
  patchUserRole,
  deleteUser,
  patchAdminProduct,
  deleteAdminProduct,
} = require("../controllers/adminController");
const { protect, authorizeRoles } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/users", protect, authorizeRoles("admin"), getAllUsers);
router.patch("/users/:id", protect, authorizeRoles("admin"), patchUserRole);
router.delete("/users/:id", protect, authorizeRoles("admin"), deleteUser);
router.get("/products", protect, authorizeRoles("admin"), getAllProducts);
router.patch("/products/:id", protect, authorizeRoles("admin"), patchAdminProduct);
router.delete("/products/:id", protect, authorizeRoles("admin"), deleteAdminProduct);

module.exports = router;
