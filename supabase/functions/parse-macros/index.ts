import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import OpenAI from "https://deno.land/x/openai@v4.20.1/mod.ts";
import { corsHeaders } from "../_shared/cors.ts";
import type { ParsedMacros } from "../_shared/types.ts";

const MACRO_SCHEMA = {
  type: "object",
  properties: {
    calories: { type: "number", description: "Total calories (kcal)" },
    protein: { type: "number", description: "Protein in grams" },
    carbs: { type: "number", description: "Carbs in grams" },
    fat: { type: "number", description: "Fat in grams" },
    fiber: { type: "number", description: "Fiber in grams" },
  },
  required: ["calories", "protein", "carbs", "fat", "fiber"],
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

    const { text_input, date } = (await req.json()) as {
      text_input: string;
      date: string;
    };
    if (!text_input?.trim()) {
      return new Response(
        JSON.stringify({ error: "text_input required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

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

    const openai = new OpenAI({ apiKey: Deno.env.get("OPENAI_API_KEY")! });
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `You are a nutrition parser. Given a food description or meal, output ONLY the estimated macros as JSON: calories (kcal), protein (g), carbs (g), fat (g), fiber (g). Use reasonable estimates for common foods. Numbers only, no text.`,
        },
        {
          role: "user",
          content: text_input.trim(),
        },
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "macros",
          strict: true,
          schema: MACRO_SCHEMA,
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

    const macros = JSON.parse(content) as ParsedMacros;
    const logDate = date || new Date().toISOString().slice(0, 10);

    const { data: existing } = await supabase
      .from("daily_logs")
      .select("*")
      .eq("user_id", user.id)
      .eq("date", logDate)
      .single();

    const nextCal = (existing?.calories ?? 0) + macros.calories;
    const nextProtein = (existing?.protein ?? 0) + macros.protein;
    const nextCarbs = (existing?.carbs ?? 0) + macros.carbs;
    const nextFat = (existing?.fat ?? 0) + macros.fat;
    const nextFiber = (existing?.fiber ?? 0) + macros.fiber;

    const limits = {
      limit_calories: existing?.limit_calories ?? 2000,
      limit_protein: existing?.limit_protein ?? 150,
      limit_carbs: existing?.limit_carbs ?? 250,
      limit_fat: existing?.limit_fat ?? 65,
    };

    const { error: upsertError } = await supabase.from("daily_logs").upsert(
      {
        user_id: user.id,
        date: logDate,
        calories: nextCal,
        protein: nextProtein,
        carbs: nextCarbs,
        fat: nextFat,
        fiber: nextFiber,
        ...limits,
      },
      { onConflict: "user_id,date" }
    );

    if (upsertError) {
      return new Response(
        JSON.stringify({ error: upsertError.message }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    await supabase.from("entries").insert({
      user_id: user.id,
      date: logDate,
      text_input: text_input.trim(),
      macros_json: macros,
    });

    return new Response(
      JSON.stringify({
        macros,
        daily_totals: {
          calories: nextCal,
          protein: nextProtein,
          carbs: nextCarbs,
          fat: nextFat,
          fiber: nextFiber,
        },
      }),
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
