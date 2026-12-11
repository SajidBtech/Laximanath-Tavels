import { pool } from "../config/db.js";
import { generateTicketPDF } from "../utils/pdfGenerator.js"; // <-- NEW IMPORT

// 1. Create a booking
export const createBooking = async (req, res) => {
  try {
    const userId = req.user.id;
    const { package_id, travel_date, guests, total_price } = req.body;

    await pool.query(
      `INSERT INTO bookings (user_id, package_id, travel_date, guests, total_price) 
       VALUES (?, ?, ?, ?, ?)`,
      [userId, package_id, travel_date, guests, total_price]
    );

    res.status(201).json({ message: "Booking confirmed successfully!" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// 2. Get all bookings for a specific user (Customer view)
export const getUserBookings = async (req, res) => {
  try {
    const [bookings] = await pool.query(
      `SELECT b.*, p.title, p.image_url, p.destination, p.free_cancellation 
       FROM bookings b 
       JOIN travel_packages p ON b.package_id = p.id 
       WHERE b.user_id = ? ORDER BY b.created_at DESC`,
      [req.user.id]
    );
    res.status(200).json(bookings);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// 3. Get ALL bookings (Admin view)
export const getAllBookings = async (req, res) => {
  try {
    const [bookings] = await pool.query(
      `SELECT b.*, p.title as package_title, u.full_name, u.email 
       FROM bookings b 
       JOIN travel_packages p ON b.package_id = p.id 
       JOIN users u ON b.user_id = u.user_id
       ORDER BY b.created_at DESC`
    );
    res.status(200).json(bookings);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// 4. Cancel a booking
export const cancelBooking = async (req, res) => {
  try {
    const bookingId = req.params.id;
    const userId = req.user.id;

    // Fetch booking and check if it belongs to this user
    const [bookings] = await pool.query(
      `SELECT b.*, p.free_cancellation 
       FROM bookings b 
       JOIN travel_packages p ON b.package_id = p.id 
       WHERE b.id = ? AND b.user_id = ?`,
      [bookingId, userId]
    );

    if (bookings.length === 0) {
      return res.status(404).json({ message: "Booking not found or unauthorized" });
    }

    const booking = bookings[0];

    // Check if it's already cancelled
    if (booking.status === 'cancelled') {
      return res.status(400).json({ message: "Booking is already cancelled" });
    }

    // Check if the package allows free cancellation
    if (booking.free_cancellation !== 1) {
      return res.status(403).json({ message: "This package does not allow free cancellation. Please contact support." });
    }

    // Update status to cancelled
    await pool.query("UPDATE bookings SET status = 'cancelled' WHERE id = ?", [bookingId]);

    res.status(200).json({ message: "Booking cancelled successfully" });
  } catch (err) {
    console.error("CANCEL BOOKING ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// 5. NEW: Download Ticket (PDF)
export const downloadTicket = async (req, res) => {
  try {
    const bookingId = req.params.id;
    const userId = req.user.id;

    // Fetch the booking with all necessary details
    const [bookings] = await pool.query(
      `SELECT b.*, p.title as package_title, p.destination, u.full_name, u.email 
       FROM bookings b 
       JOIN travel_packages p ON b.package_id = p.id 
       JOIN users u ON b.user_id = u.user_id
       WHERE b.id = ? AND b.user_id = ?`,
      [bookingId, userId]
    );

    if (bookings.length === 0) {
      return res.status(404).json({ message: "Booking not found" });
    }

    const booking = bookings[0];

    // Check if it's cancelled
    if (booking.status === 'cancelled') {
      return res.status(400).json({ message: "Cannot download ticket for a cancelled booking." });
    }

    // Generate and send PDF
    generateTicketPDF(booking, res);
  } catch (err) {
    console.error("PDF GENERATION ERROR:", err);
    res.status(500).json({ message: "Server error generating PDF" });
  }
};