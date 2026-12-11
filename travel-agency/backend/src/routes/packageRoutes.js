import { Router } from "express";
import { 
  getPackages, 
  createPackage, 
  deletePackage, 
  getPackageById // <-- Added this
} from "../controllers/packageController.js"; 
import { protect, adminOnly } from "../middleware/authMiddleware.js";
import multer from "multer";

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "src/uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});
const upload = multer({ storage });

const router = Router();

router.get("/", getPackages);
router.get("/:id", getPackageById); // <-- Added route to get single package details

// Updated to use upload.fields for multiple image uploads
router.post("/", protect, adminOnly, upload.fields([
  { name: "mainImage", maxCount: 1 },
  { name: "galleryImages", maxCount: 5 }
]), createPackage);

router.delete("/:id", protect, adminOnly, deletePackage);

export default router;