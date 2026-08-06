import express from "express";
import helmet from "helmet";
import cors from "cors";
import morgan from "morgan";
import dotenv from "dotenv";

import authRoutes from "./routes/auth.routes.js";
import scanRoutes from "./routes/scan.routes.js";
import submissionsRoutes from "./routes/submissions.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import { errorHandler } from "./middleware/errorHandler.js";

dotenv.config();

const app = express();

// Security Headers
app.use(helmet());

// CORS configuration
const frontendOrigin = process.env.FRONTEND_ORIGIN || "http://localhost:5173";
app.use(cors({
  origin: frontendOrigin,
  credentials: true,
  methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

// Request Body Parser (Limit 256kb)
app.use(express.json({ limit: "256kb" }));

// HTTP Request Logger
app.use(morgan("dev"));

// Healthcheck Route
app.get("/health", (req, res) => {
  res.json({ status: "ok", service: "SentinelPII API", timestamp: new Date().toISOString() });
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/scan", scanRoutes);
app.use("/api/submissions", submissionsRoutes);
app.use("/api/admin", adminRoutes);

// 404 Route Handler
app.use((req, res) => {
  res.status(404).json({ error: `Cannot ${req.method} ${req.path}` });
});

// Global Error Handler
app.use(errorHandler);

export default app;
