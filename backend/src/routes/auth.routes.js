import { Router } from "express";
import { signup, signin, signout } from "../controllers/auth.controller.js";
import { protect } from "../middlewares/authMiddleware.js";

const router = Router();

router.post("/signup", signup);
router.post("/signin", signin);
router.get("/signout", signout);

router.get("/me", protect, (req, res) => {
  res.status(200).json({ success: true, data: req.user });
});

export default router;
