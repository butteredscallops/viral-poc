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

export const ViralAnalysis = z.object({
  why_it_went_viral: z.string().describe("Plain-language explanation"),
  virality_factors: z.array(z.object({ factor: z.string(), explanation: z.string() })),
  psychological_triggers: z.array(
    z.object({ trigger: z.string(), evidence: z.string(), timestamp: z.string() }),
  ),
  hook: z.object({
    first2s_verbal: z.string().describe("Exact words in 0-2s, or 'none'"),
    first2s_visual: z.string(),
    hook_type: z.string(),
  }),
  structure: z.array(z.object({ timestamp: z.string(), beat: z.string() })),
  is_ai_generated: z.boolean(),
  ai_style: z
    .object({
      likely_tool_or_style: z.string(),
      consistency_tricks: z.array(z.string()),
      why_ai_look_worked: z.string(),
    })
    .nullable()
    .describe("null when the video is not AI-generated"),
  replicable_formula: z.string(),
});
export type ViralAnalysis = z.infer<typeof ViralAnalysis>;

export const NichePrompt = z.object({
  concept_title: z.string(),
  hook_line: z.string().describe("What is said/shown in the first 2 seconds"),
  narration_script: z.string().describe("Full AI voiceover script, 30-60s"),
  scenes: z.array(
    z.object({
      n: z.number(),
      seconds: z.number().describe("Clip length, at most 8"),
      visual_prompt: z.string(),
      narration: z.string(),
      on_screen_text: z.string(),
    }),
  ),
  condensed_prompt: z.string().describe("One paragraph prompt for a video generator"),
  style_guide: z.string(),
  caption: z.string(),
  hashtags: z.array(z.string()),
});
export type NichePrompt = z.infer<typeof NichePrompt>;

export const viralAnalysisJsonSchema = z.toJSONSchema(ViralAnalysis);
export const nichePromptJsonSchema = z.toJSONSchema(NichePrompt);
