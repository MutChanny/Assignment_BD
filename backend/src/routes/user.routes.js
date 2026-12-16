import { Router } from "express";
import { protect, requireRole } from "../middlewares/authMiddleware.js";
import {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
} from "../controllers/user.controller.js";

const router = Router();

router.use(protect);

router.get("/", requireRole("admin"), getUsers);
router.post("/", requireRole("admin", "manager"), createUser);
router.get("/:id", requireRole("admin"), getUserById);
router.put("/:id", requireRole("admin"), updateUser);
router.delete("/:id", requireRole("admin"), deleteUser);

export default router;
