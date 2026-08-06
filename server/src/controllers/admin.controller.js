import { supabase } from "../config/supabaseClient.js";

export async function getAdminStats(req, res, next) {
  try {
    const { count: totalSubmissions } = await supabase
      .from("submissions")
      .select("*", { count: "exact", head: true });

    const { count: totalAiInvocations } = await supabase
      .from("submissions")
      .select("*", { count: "exact", head: true })
      .eq("tier2_invoked", true);

    const { count: totalCacheHits } = await supabase
      .from("submissions")
      .select("*", { count: "exact", head: true })
      .eq("cache_hit", true);

    const { count: totalPromptInjections } = await supabase
      .from("submissions")
      .select("*", { count: "exact", head: true })
      .eq("prompt_injection_detected", true);

    // Calculate tokens saved estimate (approx. 550 tokens per cache hit)
    const cacheHitsCount = totalCacheHits || 0;
    const estimatedTokensSaved = cacheHitsCount * 550;

    // Average trust score
    const { data: scoreData } = await supabase
      .from("submissions")
      .select("trust_score");

    let averageTrustScore = 100;
    if (scoreData && scoreData.length > 0) {
      const sum = scoreData.reduce((acc, row) => acc + row.trust_score, 0);
      averageTrustScore = Math.round(sum / scoreData.length);
    }

    res.json({
      total_submissions: totalSubmissions || 0,
      total_ai_invocations: totalAiInvocations || 0,
      total_cache_hits: cacheHitsCount,
      estimated_tokens_saved: estimatedTokensSaved,
      total_prompt_injections: totalPromptInjections || 0,
      average_trust_score: averageTrustScore
    });
  } catch (error) {
    next(error);
  }
}

export async function getDetectionTrends(req, res, next) {
  try {
    const { data: submissions, error } = await supabase
      .from("submissions")
      .select("created_at, trust_score, tier2_invoked, cache_hit, prompt_injection_detected")
      .order("created_at", { ascending: true });

    if (error) {
      console.error("[Admin Trends Error]:", error);
      return res.status(500).json({ error: "Failed to fetch detection trends." });
    }

    // Group by date (YYYY-MM-DD)
    const trendsMap = {};
    for (const sub of submissions || []) {
      const dateStr = new Date(sub.created_at).toISOString().split("T")[0];
      if (!trendsMap[dateStr]) {
        trendsMap[dateStr] = {
          date: dateStr,
          submissions: 0,
          aiInvocations: 0,
          cacheHits: 0,
          injections: 0
        };
      }
      trendsMap[dateStr].submissions += 1;
      if (sub.tier2_invoked) trendsMap[dateStr].aiInvocations += 1;
      if (sub.cache_hit) trendsMap[dateStr].cacheHits += 1;
      if (sub.prompt_injection_detected) trendsMap[dateStr].injections += 1;
    }

    const trends = Object.values(trendsMap);
    res.json({ trends });
  } catch (error) {
    next(error);
  }
}

export async function getCategoryBreakdown(req, res, next) {
  try {
    const { data: findings, error } = await supabase
      .from("findings")
      .select("category");

    if (error) {
      console.error("[Admin Category Breakdown Error]:", error);
      return res.status(500).json({ error: "Failed to fetch category breakdown." });
    }

    const countsMap = {
      email: 0,
      phone_number: 0,
      credit_card: 0,
      api_key: 0,
      ip_address: 0,
      ssn_or_gov_id: 0,
      physical_address: 0,
      personal_name_context: 0,
      financial_context: 0,
      prompt_injection: 0,
      other_sensitive: 0
    };

    for (const f of findings || []) {
      if (countsMap[f.category] !== undefined) {
        countsMap[f.category] += 1;
      }
    }

    const categories = Object.entries(countsMap).map(([category, count]) => ({
      category,
      count
    }));

    res.json({ categories });
  } catch (error) {
    next(error);
  }
}

export async function getRecentSubmissionsAdmin(req, res, next) {
  try {
    const page = parseInt(req.query.page || "1", 10);
    const limit = parseInt(req.query.limit || "10", 10);
    const offset = (page - 1) * limit;

    // Fetch flagged submissions (trust_score < 100 or prompt_injection_detected = true)
    const { count } = await supabase
      .from("submissions")
      .select("*", { count: "exact", head: true });

    // IMPORTANT SECURITY RULE: Admin endpoint only returns redacted_text, NEVER raw original_text of other users
    const { data: submissions, error } = await supabase
      .from("submissions")
      .select("id, user_id, context_tag, trust_score, tier2_invoked, cache_hit, prompt_injection_detected, created_at, redacted_text")
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      console.error("[Admin Submissions Error]:", error);
      return res.status(500).json({ error: "Failed to fetch admin submissions." });
    }

    res.json({
      submissions: submissions || [],
      pagination: {
        page,
        limit,
        total: count || 0,
        totalPages: Math.ceil((count || 0) / limit) || 1
      }
    });
  } catch (error) {
    next(error);
  }
}

export async function getAllUsers(req, res, next) {
  try {
    const { data: users, error } = await supabase
      .from("users")
      .select("id, email, role, is_active, created_at, updated_at")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("[Admin Get Users Error]:", error);
      return res.status(500).json({ error: "Failed to fetch users list." });
    }

    res.json({ users: users || [] });
  } catch (error) {
    next(error);
  }
}

export async function updateUserRole(req, res, next) {
  try {
    const targetUserId = req.params.id;
    const { role } = req.body;

    const { data: updatedUser, error } = await supabase
      .from("users")
      .update({ role })
      .eq("id", targetUserId)
      .select("id, email, role, is_active, updated_at")
      .single();

    if (error) {
      console.error("[Admin Update Role Error]:", error);
      return res.status(500).json({ error: "Failed to update user role." });
    }

    res.json({
      message: `User role updated to ${role}`,
      user: updatedUser
    });
  } catch (error) {
    next(error);
  }
}

export async function updateUserStatus(req, res, next) {
  try {
    const targetUserId = req.params.id;
    const { is_active } = req.body;

    const { data: updatedUser, error } = await supabase
      .from("users")
      .update({ is_active })
      .eq("id", targetUserId)
      .select("id, email, role, is_active, updated_at")
      .single();

    if (error) {
      console.error("[Admin Update Status Error]:", error);
      return res.status(500).json({ error: "Failed to update user status." });
    }

    res.json({
      message: `User status updated to ${is_active ? "active" : "deactivated"}`,
      user: updatedUser
    });
  } catch (error) {
    next(error);
  }
}
