import rateLimit from "express-rate-limit";
import dotenv from "dotenv";

dotenv.config();

const windowMs = parseInt(process.env.SCAN_RATE_LIMIT_WINDOW_MS || "900000", 10);
const maxScanRequests = parseInt(process.env.SCAN_RATE_LIMIT_MAX || "20", 10);

export const scanRateLimiter = rateLimit({
  windowMs,
  max: maxScanRequests,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: "Too many scan requests from this IP. Please try again in 15 minutes."
  }
});

export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: "Too many authentication requests. Please try again later."
  }
});
