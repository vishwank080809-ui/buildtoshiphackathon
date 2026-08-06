/**
 * Tier 1 Regex Detection Engine for SentinelPII
 * Fast, deterministic, sub-100ms PII & Secret scanner.
 */

// Luhn Algorithm for Credit Card Validation
export function isValidLuhn(numberString) {
  const digits = numberString.replace(/\D/g, "");
  if (digits.length < 13 || digits.length > 19) return false;
  
  let sum = 0;
  let shouldDouble = false;
  
  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = parseInt(digits.charAt(i), 10);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }
  
  return sum % 10 === 0;
}

// Regex Patterns
const PATTERNS = [
  {
    category: "email",
    regex: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,
    explanation: "Explicit email address structural match."
  },
  {
    category: "phone_number",
    regex: /(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}\b/g,
    explanation: "Phone number pattern detected."
  },
  {
    category: "api_key",
    regex: /\b(?:sk-[a-zA-Z0-9]{20,}|AKIA[0-9A-Z]{16}|ghp_[a-zA-Z0-9]{36}|[a-zA-Z0-9_-]{32,64})\b/g,
    explanation: "API key, token, or high-entropy secret structural match."
  },
  {
    category: "ip_address",
    regex: /\b(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\b|\b(?:[0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}\b/g,
    explanation: "IPv4 or IPv6 network address match."
  },
  {
    category: "credit_card",
    regex: /\b(?:\d[ -]*?){13,19}\b/g,
    explanation: "Luhn-validated credit card number pattern match.",
    validator: (matchText) => isValidLuhn(matchText)
  }
];

export function runTier1Scan(text) {
  if (!text || typeof text !== "string") return [];

  const findings = [];

  for (const patternDef of PATTERNS) {
    // Reset regex index
    patternDef.regex.lastIndex = 0;
    let match;

    while ((match = patternDef.regex.exec(text)) !== null) {
      const matchedValue = match[0];
      const spanStart = match.index;
      const spanEnd = spanStart + matchedValue.length;

      // Optional validator (e.g., Luhn check for credit cards)
      if (patternDef.validator && !patternDef.validator(matchedValue)) {
        continue;
      }

      // Generate redacted preview string for safe storage
      const preview = generateRedactedPreview(matchedValue, patternDef.category);

      findings.push({
        category: patternDef.category,
        tier: "tier1_regex",
        matched_text_preview: preview,
        raw_match: matchedValue,
        confidence: 1.0,
        explanation: patternDef.explanation,
        span_start: spanStart,
        span_end: spanEnd
      });
    }
  }

  // Deduplicate overlapping findings if any
  return deduplicateFindings(findings);
}

function generateRedactedPreview(value, category) {
  if (category === "email") {
    const parts = value.split("@");
    const user = parts[0];
    const domain = parts[1] || "";
    const maskedUser = user.length > 2 ? user.slice(0, 2) + "***" : "***";
    return `${maskedUser}@${domain}`;
  }
  if (category === "phone_number" || category === "credit_card") {
    const clean = value.replace(/\D/g, "");
    const last4 = clean.slice(-4);
    return `***-***-${last4 || "1234"}`;
  }
  if (category === "api_key") {
    return `${value.slice(0, 4)}***${value.slice(-4)}`;
  }
  if (category === "ip_address") {
    return `${value.slice(0, 3)}.***.***.***`;
  }
  return "***[REDACTED]***";
}

function deduplicateFindings(findings) {
  // Sort by start position
  findings.sort((a, b) => a.span_start - b.span_start);
  const result = [];
  
  for (const f of findings) {
    const last = result[result.length - 1];
    if (last && f.span_start === last.span_start && f.span_end === last.span_end) {
      continue; // Duplicate span
    }
    result.push(f);
  }

  return result;
}
