import { Router } from "express";
import { handleScan } from "../controllers/scan.controller.js";
import { authenticate } from "../middleware/authenticate.js";
import { scanRateLimiter } from "../middleware/rateLimiter.js";
import { validateBody } from "../middleware/validateBody.js";
import { scanRequestSchema } from "../schemas/index.js";

const router = Router();

router.post("/", authenticate, scanRateLimiter, validateBody(scanRequestSchema), handleScan);

export default router;
