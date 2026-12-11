import { Router } from "express";
import { getPackageReviews, createReview, deleteReview, getAllReviews } from "../controllers/reviewController.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/package/:packageId", getPackageReviews); // Public
router.post("/", protect, createReview);             // Logged in
router.delete("/:id", protect, adminOnly, deleteReview); // Admin
router.get("/all", protect, adminOnly, getAllReviews); // Admin

export default router;