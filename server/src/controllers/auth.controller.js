import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import { supabase } from "../config/supabaseClient.js";

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET || "super-secret-jwt-key-minimum-256-bits-length-for-sentinelpii-security";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";
const BCRYPT_SALT_ROUNDS = parseInt(process.env.BCRYPT_SALT_ROUNDS || "10", 10);

export async function register(req, res, next) {
  try {
    const { email, password } = req.body;
    const normalizedEmail = email.trim().toLowerCase();

    // Check if user already exists
    const { data: existingUser } = await supabase
      .from("users")
      .select("id")
      .eq("email", normalizedEmail)
      .maybeSingle();

    if (existingUser) {
      return res.status(400).json({ error: "Email is already registered." });
    }

    // Hash password
    const password_hash = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);

    // Insert user
    const { data: newUser, error } = await supabase
      .from("users")
      .insert({
        email: normalizedEmail,
        password_hash,
        role: "user",
        is_active: true
      })
      .select("id, email, role, is_active, created_at")
      .single();

    if (error) {
      console.error("[Auth Register DB Error]:", error);
      return res.status(500).json({ error: "Failed to create user account." });
    }

    // Issue JWT token
    const token = jwt.sign(
      { id: newUser.id, email: newUser.email, role: newUser.role },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    res.status(201).json({
      message: "Registration successful",
      token,
      user: newUser
    });
  } catch (error) {
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const normalizedEmail = email.trim().toLowerCase();

    const { data: user, error } = await supabase
      .from("users")
      .select("id, email, password_hash, role, is_active, created_at")
      .eq("email", normalizedEmail)
      .maybeSingle();

    if (error || !user) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    if (!user.is_active) {
      return res.status(403).json({ error: "Account is deactivated. Please contact support." });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    const safeUser = {
      id: user.id,
      email: user.email,
      role: user.role,
      is_active: user.is_active,
      created_at: user.created_at
    };

    res.json({
      message: "Login successful",
      token,
      user: safeUser
    });
  } catch (error) {
    next(error);
  }
}

export async function getMe(req, res, next) {
  try {
    res.json({
      user: req.user
    });
  } catch (error) {
    next(error);
  }
}
