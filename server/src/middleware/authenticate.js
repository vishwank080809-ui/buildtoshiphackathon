import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import { supabase } from "../config/supabaseClient.js";

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET || "super-secret-jwt-key-minimum-256-bits-length-for-sentinelpii-security";

export async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Unauthorized. Token missing or invalid header format." });
    }

    const token = authHeader.split(" ")[1];
    if (!token) {
      return res.status(401).json({ error: "Unauthorized. Bearer token missing." });
    }

    const decoded = jwt.verify(token, JWT_SECRET);

    // Verify user exists and is active in DB
    const { data: user, error } = await supabase
      .from("users")
      .select("id, email, role, is_active")
      .eq("id", decoded.id)
      .single();

    if (error || !user) {
      return res.status(401).json({ error: "Unauthorized. User account not found." });
    }

    if (!user.is_active) {
      return res.status(403).json({ error: "Forbidden. Account has been deactivated." });
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({ error: "Unauthorized. Token has expired." });
    }
    return res.status(401).json({ error: "Unauthorized. Invalid access token." });
  }
}
