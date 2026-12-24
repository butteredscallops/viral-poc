// Preload: stubs Gemini SDK network calls so the CLIs can run without an API key.
import { Models, Files } from "@google/genai";
const analysis = {
  why_it_went_viral: "Shocking visual hook and emotional payoff.",
  virality_factors: [{ factor: "Curiosity", explanation: "Open loop in first second" }],
  psychological_triggers: [{ trigger: "curiosity gap", evidence: "teaser", timestamp: "00:01" }],
  hook: { first2s_verbal: "Wait for it", first2s_visual: "Close-up", hook_type: "pattern interrupt" },
  structure: [{ timestamp: "00:00", beat: "hook" }],
  is_ai_generated: true,
  ai_style: { likely_tool_or_style: "Veo-like cinematic", consistency_tricks: ["same character"], why_ai_look_worked: "novelty" },
  replicable_formula: "Hook, tension, payoff",
};
const prompt = {
  concept_title: "Why Farmers Plant Cover Crops",
  hook_line: "This field looks empty, but it's making money.",
  narration_script: "This field looks empty. It is not.",
  scenes: [{ n: 1, seconds: 8, visual_prompt: "Drone shot of green field at dawn", narration: "This field looks empty.", on_screen_text: "EMPTY?" }],
  condensed_prompt: "A cinematic vertical 9:16 video of a farm at dawn...",
  style_guide: "warm golden light", caption: "Cover crops 101", hashtags: ["farming", "#agribusiness"],
};
const brand = { script: "s", shot_list: ["a"], on_screen_text: ["t"], cta: "c" };
const breakdown = {
  summary: "s", hook: { first2s_verbal: "v", first2s_visual: "x", hook_type: "h", effectiveness_1to10: 7 },
  editing: { cuts_per_10s: 5, techniques: ["cuts"], text_popups: ["A"], pacing: "fast" },
  psychological_triggers: [{ trigger: "t", evidence: "e", timestamp: "00:01" }],
  structure: [{ timestamp: "00:00", beat: "b" }], replicable_formula: "f",
};
(Files.prototype as any).upload = async () => ({ name: "files/x", uri: "uri://x", mimeType: "video/mp4", state: "ACTIVE" });
(Files.prototype as any).delete = async () => ({});
let n = 0;
const realFetch = globalThis.fetch;
globalThis.fetch = (async (url: any, init: any) => {
  if (!String(url).includes(":generateContent")) return realFetch(url, init);
  const text = String(init?.body ?? "");
  n++;
  if (process.env.MOCK_503_FIRST && n === 1) {
    return new Response('{"error":{"code":503,"message":"high demand","status":"UNAVAILABLE"}}', { status: 503 });
  }
  const pick = text.includes("Create an ORIGINAL") ? prompt
    : text.includes("write a tailored") ? brand
    : text.includes("explain why it went viral") ? analysis : breakdown;
  return new Response(
    JSON.stringify({ candidates: [{ content: { role: "model", parts: [{ text: JSON.stringify(pick) }] }, finishReason: "STOP" }] }),
    { status: 200, headers: { "content-type": "application/json" } },
  );
}) as any;
