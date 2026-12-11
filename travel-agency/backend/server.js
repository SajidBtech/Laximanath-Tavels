import app from "./src/app.js";
import { testConnection } from "./src/config/db.js";
import dotenv from "dotenv";
dotenv.config();

const PORT = process.env.PORT || 5000;

const start = async () => {
  await testConnection();
  app.listen(PORT, () => console.log(`🚀 API running on http://localhost:${PORT}`));
};

start();