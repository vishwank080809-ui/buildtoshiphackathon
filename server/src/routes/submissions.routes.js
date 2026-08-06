import { Router } from "express";
import { getUserSubmissions, getSubmissionById } from "../controllers/submissions.controller.js";
import { authenticate } from "../middleware/authenticate.js";

const router = Router();

router.get("/", authenticate, getUserSubmissions);
router.get("/:id", authenticate, getSubmissionById);

export default router;
