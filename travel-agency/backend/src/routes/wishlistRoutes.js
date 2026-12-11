import { Router } from "express";
import { toggleWishlist, getWishlist, getSavedPackages } from "../controllers/wishlistController.js"; // <-- Added getSavedPackages
import { protect } from "../middleware/authMiddleware.js";

const router = Router();
router.get("/", protect, getWishlist);
router.get("/saved", protect, getSavedPackages); // <-- NEW ROUTE
router.post("/:packageId", protect, toggleWishlist);

export default router;