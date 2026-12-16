import { Router } from "express";
import { protect, requireRole } from "../middlewares/authMiddleware.js";
import {
  getSuppliers,
  getSupplierById,
  createSupplier,
  updateSupplier,
  deleteSupplier,
} from "../controllers/supplier.controller.js";

const router = Router();

router.use(protect);

router.get("/", requireRole("admin", "manager", "cashier"), getSuppliers);
router.get("/:id", requireRole("admin", "manager", "cashier"), getSupplierById);
router.post("/", requireRole("admin"), createSupplier);
router.put("/:id", requireRole("admin"), updateSupplier);
router.delete("/:id", requireRole("admin"), deleteSupplier);

export default router;
