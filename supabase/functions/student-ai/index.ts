import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "https://hildahmwale03-maker.github.io",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
};
const json = (body: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: corsHeaders });

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Use POST for tutor questions." }, 405);
  try {
    const authHeader = req.headers.get("Authorization") || "";
    const token = authHeader.replace(/^Bearer\s+/i, "");
    if (!token || token === authHeader) return json({ error: "Please sign in to use the AI Study Tutor." }, 401);

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    let supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY");
    if (!supabaseAnonKey) {
      try {
        const keySet = JSON.parse(Deno.env.get("SUPABASE_PUBLISHABLE_KEYS") || "{}");
        supabaseAnonKey = keySet.default || Object.values(keySet)[0] as string;
      } catch { /* handled by the configuration check below */ }
    }
    const openAiKey = Deno.env.get("OPENAI_API_KEY");
    if (!supabaseUrl || !supabaseAnonKey) return json({ error: "The tutor authentication service is not configured yet." }, 503);
    if (!openAiKey) return json({ error: "The AI tutor is not connected yet. Add the OpenAI API key to Supabase Secrets." }, 503);

    const supabase = createClient(supabaseUrl, supabaseAnonKey, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) return json({ error: "Your session could not be verified. Please sign in again." }, 401);

    const body = await req.json();
    const incoming = Array.isArray(body?.messages) ? body.messages : [];
    if (!incoming.length || incoming.length > 12) return json({ error: "Send between 1 and 12 chat messages." }, 400);
    const messages = incoming.map((m: any) => {
      const role = m?.role === "assistant" ? "assistant" : m?.role === "user" ? "user" : "";
      const content = typeof m?.content === "string" ? m.content.trim().slice(0, 2000) : "";
      if (!role || !content) throw new Error("One of the chat messages is invalid.");
      return { role, content };
    });
    if (messages[messages.length - 1].role !== "user") return json({ error: "Your latest message must be a student question." }, 400);

    const aiResponse = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { "Authorization": "Bearer " + openAiKey, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "gpt-6-luna",
        store: false,
        max_output_tokens: 700,
        instructions: "You are Student Hub's friendly, patient study tutor. Help secondary-school and college students learn. Explain ideas in clear, simple steps, use examples, check understanding, and encourage the student without doing dishonest academic work for them. Adapt to the student's level. If asked for a quiz, ask one question at a time. If asked for flashcards, format concise question-and-answer cards. Do not invent scholarship deadlines or official facts; tell students to verify them with the official provider. Keep answers focused and safe.",
        input: messages,
      }),
    });
    const result = await aiResponse.json();
    if (!aiResponse.ok) {
      const apiError = result?.error || {};
      const safeMessage = typeof apiError.message === "string"
        ? apiError.message.slice(0, 300)
        : "No error message was provided by the AI service.";
      console.error("OpenAI tutor request failed:", aiResponse.status, apiError.type || "unknown", apiError.code || "unknown", safeMessage);
      if (aiResponse.status === 429) return json({ error: "The AI tutor is temporarily busy or its usage limit has been reached. Please try again later." }, 429);
      if (aiResponse.status === 401) return json({ error: "The AI service key was rejected. Check the key in Supabase Secrets." }, 502);
      return json({ error: `AI service error (HTTP ${aiResponse.status}): ${safeMessage}` }, 502);
    }
    // The raw Responses API returns generated text inside output[].content[].
    // Also accept output_text if a future response wrapper provides that convenience field.
    const answer = (
      typeof result?.output_text === "string"
        ? result.output_text
        : Array.isArray(result?.output)
          ? result.output
              .filter((item: any) => item?.type === "message" && item?.role === "assistant")
              .flatMap((item: any) => Array.isArray(item.content) ? item.content : [])
              .filter((part: any) => part?.type === "output_text" && typeof part.text === "string")
              .map((part: any) => part.text)
              .join("\n")
          : ""
    ).trim();
    if (!answer) return json({ error: "The tutor returned an empty answer. Please try asking in a different way." }, 502);
    return json({ answer });
  } catch (error) {
    console.error("Student AI function error:", error);
    return json({ error: error instanceof Error ? error.message : "Something went wrong. Please try again." }, 500);
  }
});
