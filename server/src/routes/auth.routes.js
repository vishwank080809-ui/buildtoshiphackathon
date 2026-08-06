import { Router } from "express";
import { register, login, getMe } from "../controllers/auth.controller.js";
import { validateBody } from "../middleware/validateBody.js";
import { authenticate } from "../middleware/authenticate.js";
import { authRateLimiter } from "../middleware/rateLimiter.js";
import { registerSchema, loginSchema } from "../schemas/index.js";

const router = Router();

router.post("/register", authRateLimiter, validateBody(registerSchema), register);
router.post("/login", authRateLimiter, validateBody(loginSchema), login);
router.get("/me", authenticate, getMe);

export default router;
