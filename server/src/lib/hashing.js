import crypto from "crypto";

/**
 * Normalizes text and computes SHA-256 content hash.
 * @param {string} text 
 * @returns {string} sha256 hex string
 */
export function computeContentHash(text) {
  if (!text) return "";
  // Trim whitespace and convert CRLF to LF for consistent hashing
  const normalized = text.trim().replace(/\r\n/g, "\n");
  return crypto.createHash("sha256").update(normalized, "utf8").digest("hex");
}
