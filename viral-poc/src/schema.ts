import { z } from "zod";

export const Breakdown = z.object({
  summary: z.string(),
  hook: z.object({
    first2s_verbal: z.string().describe("Exact words spoken in 0-2s, or 'none'"),
    first2s_visual: z.string().describe("What is shown in 0-2s"),
    hook_type: z.string(),
    effectiveness_1to10: z.number(),
  }),
  editing: z.object({
    cuts_per_10s: z.number(),
    techniques: z.array(z.string()),
    text_popups: z.array(z.string()),
    pacing: z.string(),
  }),
  psychological_triggers: z.array(
    z.object({ trigger: z.string(), evidence: z.string(), timestamp: z.string() }),
  ),
  structure: z.array(z.object({ timestamp: z.string(), beat: z.string() })),
  replicable_formula: z.string(),
});
export type Breakdown = z.infer<typeof Breakdown>;

export const BrandOutput = z.object({
  script: z.string(),
  shot_list: z.array(z.string()),
  on_screen_text: z.array(z.string()),
  cta: z.string(),
});
export type BrandOutput = z.infer<typeof BrandOutput>;

export const breakdownJsonSchema = z.toJSONSchema(Breakdown);
export const brandJsonSchema = z.toJSONSchema(BrandOutput);
