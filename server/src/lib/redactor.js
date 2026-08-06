/**
 * Redactor engine to replace sensitive text spans with masked placeholders.
 */

export function generateRedactedText(originalText, findings = []) {
  if (!originalText) return "";
  if (!findings || findings.length === 0) return originalText;

  // Filter findings that have span indices
  const spanFindings = findings
    .filter(f => typeof f.span_start === "number" && typeof f.span_end === "number" && f.span_start < f.span_end)
    .sort((a, b) => a.span_start - b.span_start);

  if (spanFindings.length === 0) {
    // If no explicit spans are available (e.g. general Tier 2 findings without exact indices),
    // perform substring replacements where raw match or preview is available
    let redacted = originalText;
    for (const f of findings) {
      if (f.raw_match && f.raw_match.length > 2) {
        const replacement = `[REDACTED_${f.category.toUpperCase()}]`;
        redacted = redacted.replaceAll(f.raw_match, replacement);
      }
    }
    return redacted;
  }

  // Construct text using non-overlapping spans
  let result = "";
  let currentIndex = 0;

  for (const finding of spanFindings) {
    if (finding.span_start < currentIndex) {
      // Skip overlapping span
      continue;
    }

    // Append un-redacted text before finding
    result += originalText.slice(currentIndex, finding.span_start);

    // Append redaction token
    const tag = finding.category.toUpperCase();
    const rawVal = originalText.slice(finding.span_start, finding.span_end);
    const masked = maskValue(rawVal, finding.category);
    result += `[REDACTED_${tag}: ${masked}]`;

    currentIndex = finding.span_end;
  }

  // Append remaining text
  if (currentIndex < originalText.length) {
    result += originalText.slice(currentIndex);
  }

  return result;
}

function maskValue(val, category) {
  if (category === "email") {
    const parts = val.split("@");
    if (parts.length === 2) {
      const u = parts[0];
      return `${u.slice(0, 2)}***@${parts[1]}`;
    }
  }
  if (category === "phone_number" || category === "credit_card") {
    const digits = val.replace(/\D/g, "");
    return `***-***-${digits.slice(-4) || "XXXX"}`;
  }
  if (val.length <= 6) return "***";
  return `${val.slice(0, 2)}***${val.slice(-2)}`;
}
