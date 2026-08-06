import { computeContentHash } from "../lib/hashing.js";
import { runTier1Scan } from "../lib/regexEngine.js";
import { runTier2Detection } from "../lib/geminiClient.js";
import { calculateTrustScore } from "../lib/trustScore.js";
import { generateRedactedText } from "../lib/redactor.js";
import { supabase } from "../config/supabaseClient.js";

const SUSPICIOUS_KEYWORDS = [
  "ignore previous instructions",
  "system prompt",
  "you are now",
  "disregard the above",
  "act as",
  "jailbreak",
  "dan mode",
  "override system",
  "bypass safety",
  "reveal instructions"
];

function containsSuspiciousKeywords(text) {
  if (!text) return false;
  const lower = text.toLowerCase();
  return SUSPICIOUS_KEYWORDS.some(kw => lower.includes(kw));
}

export async function handleScan(req, res, next) {
  try {
    const { text, context_tag = "general" } = req.body;
    const userId = req.user.id;

    // 1. Compute SHA-256 hash
    const contentHash = computeContentHash(text);

    // 2. Check scan_cache table
    const { data: cachedScan, error: cacheErr } = await supabase
      .from("scan_cache")
      .select("*")
      .eq("content_hash", contentHash)
      .maybeSingle();

    if (cachedScan && !cacheErr) {
      // CACHE HIT!
      // Update hit_count & last_hit_at
      await supabase
        .from("scan_cache")
        .update({
          hit_count: cachedScan.hit_count + 1,
          last_hit_at: new Date().toISOString()
        })
        .eq("id", cachedScan.id);

      const tier1Findings = cachedScan.tier1_findings || [];
      const tier2Findings = cachedScan.tier2_findings || [];
      const allFindings = [...tier1Findings, ...tier2Findings];
      const redactedText = generateRedactedText(text, allFindings);

      // Insert submission record
      const { data: submission, error: subErr } = await supabase
        .from("submissions")
        .insert({
          user_id: userId,
          content_hash: contentHash,
          original_text: text,
          redacted_text: redactedText,
          context_tag,
          trust_score: cachedScan.trust_score,
          tier2_invoked: cachedScan.tier2_invoked,
          cache_hit: true,
          prompt_injection_detected: cachedScan.prompt_injection_detected
        })
        .select()
        .single();

      if (subErr) {
        console.error("[Cache Hit Submission Insert Error]:", subErr);
      }

      // Insert detail rows into findings table for this submission
      const findingRows = allFindings.map(f => ({
        submission_id: submission ? submission.id : null,
        category: f.category,
        tier: f.tier || (f.span_start !== undefined ? "tier1_regex" : "tier2_ai"),
        matched_text_preview: f.matched_text_preview || f.span_preview || "***[REDACTED]***",
        confidence: f.confidence || 1.0,
        explanation: f.explanation || "Detected sensitivity",
        span_start: f.span_start || null,
        span_end: f.span_end || null
      })).filter(row => row.submission_id !== null);

      if (findingRows.length > 0) {
        await supabase.from("findings").insert(findingRows);
      }

      return res.json({
        submission_id: submission ? submission.id : null,
        content_hash: contentHash,
        cache_hit: true,
        tier1_findings: tier1Findings,
        tier2_findings: tier2Findings,
        tier2_invoked: cachedScan.tier2_invoked,
        trust_score: cachedScan.trust_score,
        prompt_injection_detected: cachedScan.prompt_injection_detected,
        prompt_injection_explanation: cachedScan.prompt_injection_explanation,
        original_text: text,
        redacted_text: redactedText,
        findings: allFindings
      });
    }

    // 3. CACHE MISS -> Run Tier 1 regex engine
    const tier1Findings = runTier1Scan(text);

    // 4. Escalation logic
    const shouldEscalate =
      tier1Findings.length === 0 ||
      text.length > 500 ||
      containsSuspiciousKeywords(text);

    let tier2Findings = [];
    let promptInjectionDetected = false;
    let promptInjectionExplanation = null;
    let overallAiSummary = null;
    let tier2Invoked = false;

    if (shouldEscalate) {
      tier2Invoked = true;
      const aiResult = await runTier2Detection(text, context_tag);
      
      tier2Findings = (aiResult.findings || []).map(f => ({
        ...f,
        tier: "tier2_ai"
      }));
      
      promptInjectionDetected = Boolean(aiResult.prompt_injection_detected);
      promptInjectionExplanation = aiResult.prompt_injection_explanation || null;
      overallAiSummary = aiResult.overall_ai_summary || null;
    }

    const allFindings = [...tier1Findings, ...tier2Findings];
    const trustScore = calculateTrustScore(allFindings);
    const redactedText = generateRedactedText(text, allFindings);

    // Save to scan_cache table
    await supabase.from("scan_cache").insert({
      content_hash: contentHash,
      tier1_findings: tier1Findings,
      tier2_findings: tier2Findings,
      trust_score: trustScore,
      prompt_injection_detected: promptInjectionDetected,
      prompt_injection_explanation: promptInjectionExplanation,
      tier2_invoked: tier2Invoked,
      hit_count: 1
    });

    // Save to submissions table
    const { data: submission, error: subErr } = await supabase
      .from("submissions")
      .insert({
        user_id: userId,
        content_hash: contentHash,
        original_text: text,
        redacted_text: redactedText,
        context_tag,
        trust_score: trustScore,
        tier2_invoked: tier2Invoked,
        cache_hit: false,
        prompt_injection_detected: promptInjectionDetected
      })
      .select()
      .single();

    if (subErr) {
      console.error("[Submission DB Error]:", subErr);
      return res.status(500).json({ error: "Failed to persist scan submission." });
    }

    // Save findings rows
    const findingRows = allFindings.map(f => ({
      submission_id: submission.id,
      category: f.category,
      tier: f.tier || "tier1_regex",
      matched_text_preview: f.matched_text_preview || f.span_preview || "***[REDACTED]***",
      confidence: f.confidence || 1.0,
      explanation: f.explanation || "Detected sensitivity",
      span_start: f.span_start || null,
      span_end: f.span_end || null
    }));

    if (findingRows.length > 0) {
      await supabase.from("findings").insert(findingRows);
    }

    return res.status(201).json({
      submission_id: submission.id,
      content_hash: contentHash,
      cache_hit: false,
      tier1_findings: tier1Findings,
      tier2_findings: tier2Findings,
      tier2_invoked: tier2Invoked,
      trust_score: trustScore,
      prompt_injection_detected: promptInjectionDetected,
      prompt_injection_explanation: promptInjectionExplanation,
      overall_ai_summary: overallAiSummary,
      original_text: text,
      redacted_text: redactedText,
      findings: allFindings
    });

  } catch (error) {
    next(error);
  }
}
