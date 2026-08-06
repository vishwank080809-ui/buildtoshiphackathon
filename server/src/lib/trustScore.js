/**
 * Penalty map per finding category
 */
export const PENALTY_MAP = {
  email: 8,
  phone_number: 8,
  ip_address: 6,
  credit_card: 30,
  api_key: 35,
  ssn_or_gov_id: 35,
  physical_address: 15,
  personal_name_context: 10,
  financial_context: 20,
  prompt_injection: 40,
  other_sensitive: 15
};

/**
 * Computes trust score from array of findings.
 * Base score = 100. Subtracts penalties for each finding. Clamped between 0 and 100.
 * @param {Array} findings 
 * @returns {number} integer trust score between 0 and 100
 */
export function calculateTrustScore(findings = []) {
  let totalPenalty = 0;

  for (const finding of findings) {
    const penalty = PENALTY_MAP[finding.category] || 10;
    totalPenalty += penalty;
  }

  const baseScore = 100;
  const score = baseScore - totalPenalty;
  return Math.max(0, Math.min(100, Math.round(score)));
}
