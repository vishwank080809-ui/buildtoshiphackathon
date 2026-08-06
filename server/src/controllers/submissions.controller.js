import { supabase } from "../config/supabaseClient.js";

export async function getUserSubmissions(req, res, next) {
  try {
    const userId = req.user.id;
    const page = parseInt(req.query.page || "1", 10);
    const limit = parseInt(req.query.limit || "10", 10);
    const offset = (page - 1) * limit;

    // Get total count
    const { count, error: countErr } = await supabase
      .from("submissions")
      .select("*", { count: "exact", head: true })
      .eq("user_id", userId);

    if (countErr) {
      console.error("[GetSubmissions Count Error]:", countErr);
    }

    // Get paginated submissions
    const { data: submissions, error } = await supabase
      .from("submissions")
      .select("id, content_hash, context_tag, trust_score, tier2_invoked, cache_hit, prompt_injection_detected, created_at, redacted_text")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      console.error("[GetSubmissions Fetch Error]:", error);
      return res.status(500).json({ error: "Failed to retrieve user submissions." });
    }

    const total = count || 0;
    const totalPages = Math.ceil(total / limit) || 1;

    res.json({
      submissions: submissions || [],
      pagination: {
        page,
        limit,
        total,
        totalPages
      }
    });
  } catch (error) {
    next(error);
  }
}

export async function getSubmissionById(req, res, next) {
  try {
    const userId = req.user.id;
    const submissionId = req.params.id;

    const { data: submission, error: subErr } = await supabase
      .from("submissions")
      .select("*")
      .eq("id", submissionId)
      .eq("user_id", userId)
      .maybeSingle();

    if (subErr || !submission) {
      // 404 to avoid leaking existence of other users' submissions
      return res.status(404).json({ error: "Submission not found." });
    }

    // Fetch findings for this submission
    const { data: findings, error: findErr } = await supabase
      .from("findings")
      .select("*")
      .eq("submission_id", submissionId)
      .order("created_at", { ascending: true });

    if (findErr) {
      console.error("[GetSubmissionById Findings Error]:", findErr);
    }

    // Fetch cache info if available
    const { data: cacheData } = await supabase
      .from("scan_cache")
      .select("prompt_injection_explanation")
      .eq("content_hash", submission.content_hash)
      .maybeSingle();

    res.json({
      ...submission,
      prompt_injection_explanation: cacheData?.prompt_injection_explanation || null,
      findings: findings || []
    });
  } catch (error) {
    next(error);
  }
}
