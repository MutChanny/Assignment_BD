import { Router } from "express";
import { protect, requireRole } from "../middlewares/authMiddleware.js";
import {
  getCustomers,
  getCustomerById,
  createCustomer,
  updateCustomer,
  deleteCustomer,
} from "../controllers/customer.controller.js";

const router = Router();

router.use(protect);

router.get("/", requireRole("admin", "manager", "cashier"), getCustomers);
router.get("/:id", requireRole("admin", "manager", "cashier"), getCustomerById);
router.post("/", requireRole("admin", "cashier"), createCustomer);
router.put("/:id", requireRole("admin", "cashier"), updateCustomer);
router.delete("/:id", requireRole("admin"), deleteCustomer);

export default router;
