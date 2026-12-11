import { Router } from "express";
import { 
  createBooking, 
  getUserBookings, 
  getAllBookings, 
  cancelBooking, 
  downloadTicket // <-- IMPORTED
} from "../controllers/bookingController.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = Router();

router.post("/", protect, createBooking);
router.get("/my-bookings", protect, getUserBookings);
router.get("/all", protect, adminOnly, getAllBookings); // Admin only

// Cancel booking route
router.put("/:id/cancel", protect, cancelBooking);

// NEW: Download PDF Ticket route
router.get("/:id/download", protect, downloadTicket);

export default router;