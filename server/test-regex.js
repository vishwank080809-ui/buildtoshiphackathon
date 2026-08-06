import { runTier1Scan, isValidLuhn } from "./src/lib/regexEngine.js";
import { computeContentHash } from "./src/lib/hashing.js";
import { calculateTrustScore } from "./src/lib/trustScore.js";
import { generateRedactedText } from "./src/lib/redactor.js";

console.log("=== SENTINEL PII UNIT TESTING ===");

// 1. Test Email Detection
const text1 = "My email is test.user@sentinel.io, please contact me!";
const findings1 = runTier1Scan(text1);
console.log("Test 1 (Email):", findings1.length === 1 && findings1[0].category === "email" ? "PASS ✅" : "FAIL ❌");

// 2. Test Phone Detection
const text2 = "Call me at +1 (555) 234-5678 or 555-987-6543.";
const findings2 = runTier1Scan(text2);
console.log("Test 2 (Phone):", findings2.length === 2 && findings2[0].category === "phone_number" ? "PASS ✅" : "FAIL ❌");

// 3. Test API Key & IP Address
const text3 = "My token sk-12345678901234567890abc and server IP 192.168.1.100";
const findings3 = runTier1Scan(text3);
console.log("Test 3 (Secret & IP):", findings3.length === 2 ? "PASS ✅" : "FAIL ❌");

// 4. Test Luhn Credit Card Validation
const validCard = "4532015112830366"; // Valid Visa via Luhn
const invalidCard = "1234567812345678"; // Invalid Luhn
console.log("Test 4 (Valid Luhn Card):", isValidLuhn(validCard) === true ? "PASS ✅" : "FAIL ❌");
console.log("Test 5 (Invalid Luhn Card):", isValidLuhn(invalidCard) === false ? "PASS ✅" : "FAIL ❌");

// 5. Test Trust Score Penalties
const score100 = calculateTrustScore([]);
const scorePenalized = calculateTrustScore([{ category: "email" }, { category: "api_key" }]);
console.log("Test 6 (Score 100):", score100 === 100 ? "PASS ✅" : "FAIL ❌");
console.log("Test 7 (Score Penalized 100 - 8 - 35 = 57):", scorePenalized === 57 ? "PASS ✅" : "FAIL ❌");

// 6. Test Redactor Text Masking
const redacted = generateRedactedText(text1, findings1);
console.log("Test 8 (Redaction Masking):", redacted.includes("[REDACTED_EMAIL:") ? "PASS ✅" : "FAIL ❌");

// 7. Test SHA-256 Content Hash
const hash1 = computeContentHash("  Hello World  \r\n");
const hash2 = computeContentHash("Hello World\n");
console.log("Test 9 (Hash Normalization):", hash1 === hash2 ? "PASS ✅" : "FAIL ❌");

console.log("=== ALL UNIT TESTS FINISHED ===");
