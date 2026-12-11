import { Router } from "express";
import { 
  signup, 
  login, 
  me, 
  forgotPassword, 
  resetPassword,
  getProfileController,    // <-- ADDED
  updateProfileController  // <-- ADDED
} from "../controllers/authController.js";
import { validateSignup, validateLogin } from "../middleware/validate.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();

// Auth Routes
router.post("/signup", validateSignup, signup);
router.post("/login", validateLogin, login);
router.get("/me", protect, me);

// Password Reset Routes
router.post("/forgot-password", forgotPassword);
router.post("/reset-password/:token", resetPassword);

// Profile Routes
router.get("/profile", protect, getProfileController);
router.put("/profile", protect, updateProfileController);

export default router;