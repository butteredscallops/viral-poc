import { Breakdown, breakdownJsonSchema, ViralAnalysis, NichePrompt } from "./schema.js";
const fx = {
  summary: "s",
  hook: { first2s_verbal: "Stop scrolling", first2s_visual: "Close-up", hook_type: "pattern interrupt", effectiveness_1to10: 8 },
  editing: { cuts_per_10s: 6, techniques: ["jump cuts"], text_popups: ["WAIT"], pacing: "fast" },
  psychological_triggers: [{ trigger: "curiosity gap", evidence: "teaser", timestamp: "00:01" }],
  structure: [{ timestamp: "00:00", beat: "hook" }],
  replicable_formula: "f",
};
Breakdown.parse(fx);
if (!breakdownJsonSchema) throw new Error("no schema");
const va = {
  why_it_went_viral: "w", virality_factors: [{ factor: "f", explanation: "e" }],
  psychological_triggers: [{ trigger: "t", evidence: "e", timestamp: "00:01" }],
  hook: { first2s_verbal: "v", first2s_visual: "x", hook_type: "h" },
  structure: [{ timestamp: "00:00", beat: "b" }], is_ai_generated: false, ai_style: null, replicable_formula: "f",
};
ViralAnalysis.parse(va);
ViralAnalysis.parse({ ...va, is_ai_generated: true, ai_style: { likely_tool_or_style: "x", consistency_tricks: ["a"], why_ai_look_worked: "w" } });
NichePrompt.parse({
  concept_title: "c", hook_line: "h", narration_script: "n",
  scenes: [{ n: 1, seconds: 8, visual_prompt: "v", narration: "n", on_screen_text: "t" }],
  condensed_prompt: "p", style_guide: "s", caption: "c", hashtags: ["a"],
});
console.log("schema ok");
