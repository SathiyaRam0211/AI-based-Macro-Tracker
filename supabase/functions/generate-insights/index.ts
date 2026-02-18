import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import OpenAI from "https://deno.land/x/openai@v4.20.1/mod.ts";
import { corsHeaders } from "../_shared/cors.ts";

interface InsightPayload {
  summary: string;
  warning?: string;
  praise?: string;
}

const INSIGHT_SCHEMA = {
  type: "object",
  properties: {
    summary: { type: "string", description: "Brief daily/weekly nutrition summary" },
    warning: { type: "string", description: "Optional warning (protein/fiber ratio, over/under)" },
    praise: { type: "string", description: "Optional positive feedback" },
  },
  required: ["summary"],
  additionalProperties: false,
} as const;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: "Missing authorization" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { scope = "daily" } = (await req.json().catch(() => ({}))) as { scope?: "daily" | "weekly" };

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } }
    );

    const { data: { user }, error: userError } = await supabase.auth.getUser(
      authHeader.replace("Bearer ", "")
    );
    if (userError || !user) {
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const today = new Date().toISOString().slice(0, 10);
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

    const { data: logs } = await supabase
      .from("daily_logs")
      .select("date, calories, protein, carbs, fat, fiber, limit_calories, limit_protein, limit_carbs, limit_fat")
      .eq("user_id", user.id)
      .gte("date", scope === "weekly" ? weekAgo : today)
      .lte("date", today)
      .order("date", { ascending: true });

    const logsText = JSON.stringify(logs ?? [], null, 2);
    const openai = new OpenAI({ apiKey: Deno.env.get("OPENAI_API_KEY")! });

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `You are an AI nutrition coach. Given ${scope} macro log data, return a JSON object with: "summary" (required, 1-2 sentences), optional "warning" (e.g. low protein/fiber ratio, over limits), optional "praise" (positive reinforcement). Be concise and actionable.`,
        },
        {
          role: "user",
          content: `Scope: ${scope}. Data:\n${logsText}`,
        },
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "insight",
          strict: true,
          schema: INSIGHT_SCHEMA,
        },
      },
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) {
      return new Response(
        JSON.stringify({ error: "No response from AI" }),
        { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const payload = JSON.parse(content) as InsightPayload;

    await supabase.from("ai_insights").upsert(
      {
        user_id: user.id,
        scope,
        summary: payload.summary,
        warning: payload.warning ?? null,
        praise: payload.praise ?? null,
        payload: { logs: logs?.length ?? 0 },
      },
      { onConflict: "user_id,scope" }
    );

    return new Response(
      JSON.stringify(payload),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (e) {
    console.error(e);
    return new Response(
      JSON.stringify({ error: String(e) }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
