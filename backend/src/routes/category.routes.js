import { Router } from "express";
import { protect, requireRole } from "../middlewares/authMiddleware.js";
import {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../controllers/category.controller.js";

const router = Router();

router.use(protect);

router.get("/", requireRole("admin", "manager", "cashier"), getCategories);
router.get("/:id", requireRole("admin", "manager", "cashier"), getCategoryById);
router.post("/", requireRole("admin"), createCategory);
router.put("/:id", requireRole("admin"), updateCategory);
router.delete("/:id", requireRole("admin"), deleteCategory);

export default router;
