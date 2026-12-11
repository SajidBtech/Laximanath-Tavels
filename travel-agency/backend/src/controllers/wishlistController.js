import { pool } from "../config/db.js";

export const toggleWishlist = async (req, res) => {
  try {
    const userId = req.user.id;
    const { packageId } = req.params;

    // Check if already in wishlist
    const [existing] = await pool.query(
      "SELECT id FROM wishlist WHERE user_id = ? AND package_id = ?", 
      [userId, packageId]
    );

    if (existing.length > 0) {
      // Remove it
      await pool.query("DELETE FROM wishlist WHERE user_id = ? AND package_id = ?", [userId, packageId]);
      return res.status(200).json({ message: "Removed from wishlist", saved: false });
    } else {
      // Add it
      await pool.query("INSERT INTO wishlist (user_id, package_id) VALUES (?, ?)", [userId, packageId]);
      return res.status(200).json({ message: "Added to wishlist", saved: true });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

export const getWishlist = async (req, res) => {
  try {
    const [wishlist] = await pool.query(
      `SELECT package_id FROM wishlist WHERE user_id = ?`, 
      [req.user.id]
    );
    // Return just an array of package IDs for easy checking on frontend
    const packageIds = wishlist.map(item => item.package_id);
    res.status(200).json(packageIds);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

// NEW FUNCTION: Fetch full package details for saved trips
export const getSavedPackages = async (req, res) => {
  try {
    const [savedPackages] = await pool.query(
      `SELECT p.* FROM travel_packages p
       JOIN wishlist w ON p.id = w.package_id
       WHERE w.user_id = ?`,
      [req.user.id]
    );
    res.status(200).json(savedPackages);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};