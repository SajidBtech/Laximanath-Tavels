import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import authRoutes from "./routes/authRoutes.js";
import packageRoutes from "./routes/packageRoutes.js";
import wishlistRoutes from "./routes/wishlistRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";
import reviewRoutes from "./routes/reviewRoutes.js";



// Get the directory name for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors({ origin: "http://localhost:5173", credentials: true }));
app.use(express.json());

// Serve the uploaded images statically at http://localhost:5000/uploads/...
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.get("/", (_, res) => res.json({ ok: true, service: "travel-agency-api" }));
app.use("/api/auth", authRoutes);
app.use("/api/packages", packageRoutes);
app.use("/api/wishlist", wishlistRoutes); // <-- ADD THIS LINE
app.use("/api/bookings", bookingRoutes);
app.use("/api/reviews", reviewRoutes);



export default app;