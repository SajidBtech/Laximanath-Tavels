import { pool } from "../config/db.js";

// Get all packages (for customers)
export const getPackages = async (req, res) => {
  try {
    const [packages] = await pool.query("SELECT * FROM travel_packages ORDER BY created_at DESC");
    res.status(200).json(packages);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error fetching packages" });
  }
};

// Get a single package by ID (includes gallery and parsed itinerary)
export const getPackageById = async (req, res) => {
  try {
    const [packages] = await pool.query("SELECT * FROM travel_packages WHERE id = ?", [req.params.id]);
    if (packages.length === 0) return res.status(404).json({ message: "Package not found" });
    
    const pkg = packages[0];
    
    // Fetch gallery
    const [gallery] = await pool.query("SELECT image_url FROM package_gallery WHERE package_id = ?", [pkg.id]);
    pkg.gallery = gallery.map(img => img.image_url);
    
    // Parse JSON itinerary back into an object
    if (pkg.itinerary) {
      pkg.itinerary = typeof pkg.itinerary === 'string' ? JSON.parse(pkg.itinerary) : pkg.itinerary;
    }

    res.status(200).json(pkg);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Create a new package (for admins)
export const createPackage = async (req, res) => {
  try {
    const { 
      title, destination, description, price, duration_days, category, rating,
      original_price, price_per_person, flight_included, breakfast_included, free_cancellation,
      inclusions, exclusions, itinerary
    } = req.body;
    
    // Handle multiple images from multer fields
    const image_url = req.files && req.files['mainImage'] 
      ? `http://localhost:5000/uploads/${req.files['mainImage'][0].filename}` 
      : 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&q=80&w=800';

    // Convert string "true"/"false" to 1/0 for MySQL
    const perPerson = price_per_person === "true" || price_per_person === true ? 1 : 0;
    const flights = flight_included === "true" || flight_included === true ? 1 : 0;
    const breakfast = breakfast_included === "true" || breakfast_included === true ? 1 : 0;
    const cancellation = free_cancellation === "true" || free_cancellation === true ? 1 : 0;

    // Parse itinerary if it exists
    let parsedItinerary = [];
    if (itinerary) {
      try {
        parsedItinerary = JSON.parse(itinerary);
      } catch (e) {
        console.error("Failed to parse itinerary JSON");
      }
    }

    // Insert Package
    const [result] = await pool.query(
      `INSERT INTO travel_packages (
        title, destination, description, price, duration_days, image_url, category, rating,
        original_price, price_per_person, flight_included, breakfast_included, free_cancellation,
        inclusions, exclusions, itinerary
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        title, destination, description, price, duration_days, image_url, category, rating || 4.5,
        original_price || null, perPerson, flights, breakfast, cancellation,
        inclusions || "", exclusions || "", JSON.stringify(parsedItinerary)
      ]
    );

    const packageId = result.insertId;

    // Insert Gallery Images
    if (req.files && req.files['galleryImages']) {
      for (const file of req.files['galleryImages']) {
        const galleryUrl = `http://localhost:5000/uploads/${file.filename}`;
        await pool.query(
          `INSERT INTO package_gallery (package_id, image_url) VALUES (?, ?)`,
          [packageId, galleryUrl]
        );
      }
    }

    res.status(201).json({ message: "Package created successfully", image_url });
  } catch (err) {
    console.error("CREATE PACKAGE ERROR:", err);
    res.status(500).json({ message: "Server error creating package" });
  }
};

// Delete a package (for admins)
export const deletePackage = async (req, res) => {
  try {
    const { id } = req.params;
    
    const [result] = await pool.query("DELETE FROM travel_packages WHERE id = ?", [id]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Package not found" });
    }

    res.status(200).json({ message: "Package deleted successfully" });
  } catch (err) {
    console.error("DELETE PACKAGE ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
};