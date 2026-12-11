import { pool } from "../config/db.js";

// 1. Get all reviews for a package
export const getPackageReviews = async (req, res) => {
  try {
    const { packageId } = req.params;
    const [reviews] = await pool.query(
      `SELECT r.*, u.full_name 
       FROM reviews r 
       JOIN users u ON r.user_id = u.user_id 
       WHERE r.package_id = ? ORDER BY r.created_at DESC`,
      [packageId]
    );
    res.status(200).json(reviews);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// 2. Create a review (Only if verified booking)
export const createReview = async (req, res) => {
  try {
    const userId = req.user.id;
    const { package_id, booking_id, rating, comment } = req.body;

    // Verify the booking belongs to the user, is for this package, and is confirmed
    const [bookings] = await pool.query(
      "SELECT id FROM bookings WHERE id = ? AND user_id = ? AND package_id = ? AND status = 'confirmed'",
      [booking_id, userId, package_id]
    );

    if (bookings.length === 0) {
      return res.status(403).json({ message: "You can only review packages you have booked." });
    }

    // Check if already reviewed
    const [existing] = await pool.query("SELECT id FROM reviews WHERE booking_id = ?", [booking_id]);
    if (existing.length > 0) {
      return res.status(400).json({ message: "You have already reviewed this booking." });
    }

    // Insert the review
    await pool.query(
      "INSERT INTO reviews (package_id, user_id, booking_id, rating, comment) VALUES (?, ?, ?, ?, ?)",
      [package_id, userId, booking_id, rating, comment]
    );

    // DYNAMIC RATING CALCULATION:
    // Fetch the new average rating for this package
    const [avgResult] = await pool.query(
      "SELECT AVG(rating) as avg_rating FROM reviews WHERE package_id = ?", 
      [package_id]
    );
    
    // Default to 4.5 if something goes wrong
    const newAvg = avgResult[0].avg_rating || 4.5; 
    
    // Update the travel_packages table with the new average
    await pool.query(
      "UPDATE travel_packages SET rating = ? WHERE id = ?", 
      [parseFloat(newAvg).toFixed(1), package_id]
    );

    res.status(201).json({ message: "Review submitted successfully!" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// 3. Delete a review (Admin only)
export const deleteReview = async (req, res) => {
  try {
    const reviewId = req.params.id;

    // First, find the package_id so we can update the rating after deletion
    const [reviews] = await pool.query("SELECT package_id FROM reviews WHERE id = ?", [reviewId]);
    
    if (reviews.length > 0) {
      const packageId = reviews[0].package_id;

      // Delete the review
      await pool.query("DELETE FROM reviews WHERE id = ?", [reviewId]);

      // Recalculate average
      const [avgResult] = await pool.query(
        "SELECT AVG(rating) as avg_rating FROM reviews WHERE package_id = ?", 
        [packageId]
      );
      
      const newAvg = avgResult[0].avg_rating || 4.5; 
      
      await pool.query(
        "UPDATE travel_packages SET rating = ? WHERE id = ?", 
        [parseFloat(newAvg).toFixed(1), packageId]
      );
    }

    res.status(200).json({ message: "Review deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// 4. Get all reviews (Admin view)
export const getAllReviews = async (req, res) => {
  try {
    const [reviews] = await pool.query(
      `SELECT r.*, u.full_name, p.title as package_title 
       FROM reviews r 
       JOIN users u ON r.user_id = u.user_id 
       JOIN travel_packages p ON r.package_id = p.id
       ORDER BY r.created_at DESC`
    );
    res.status(200).json(reviews);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};