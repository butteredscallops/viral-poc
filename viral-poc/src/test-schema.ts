import { Breakdown, breakdownJsonSchema } from "./schema.js";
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
console.log("schema ok");
