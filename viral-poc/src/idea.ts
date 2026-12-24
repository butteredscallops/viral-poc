import fs from "node:fs";
import path from "node:path";
import chalk from "chalk";
import {
  ViralAnalysis, NichePrompt, viralAnalysisJsonSchema, nichePromptJsonSchema,
} from "./schema.js";
import { MODELS, generate, heading as h, uploadVideo, deleteFile, requireVideoFile } from "./gemini.js";

const USAGE = "Usage: npm run idea -- <video.mp4> [--niche niche.json] [--out dir]";
const args = process.argv.slice(2);
const flagVal = (f: string) => { const i = args.indexOf(f); return i >= 0 ? args[i + 1] : undefined; };
const positional = args.filter((a, i) => !a.startsWith("--") && !(i > 0 && args[i - 1].startsWith("--")));
const file = requireVideoFile(fs, positional[0], USAGE);
const nichePath = flagVal("--niche") ?? "niche.json";
const outDir = flagVal("--out") ?? "output";
if (!fs.existsSync(nichePath)) { console.error(`Niche profile not found: ${nichePath}`); process.exit(1); }
const niche = JSON.parse(fs.readFileSync(nichePath, "utf8"));

const ANALYST_PROMPT = `You are an expert short-form video strategist. Watch and listen to this video in full and
explain why it went viral. Be specific, cite timestamps (mm:ss) and quote the spoken hook.
- why_it_went_viral: a clear plain-language explanation for a beginner.
- virality_factors: the main reasons (topic, emotion, format, pacing, shareability, algorithm fit).
- psychological_triggers: e.g. curiosity gap, social proof, loss aversion, pattern interrupt, awe, with evidence.
- Decide whether the video is AI-generated. If yes, fill ai_style: the likely tool or visual style, the
  consistency tricks used (character look, framing, palette, repeated motifs) and why the AI look worked
  for the audience. If not AI-generated, set ai_style to null.`;

function nichePrompt(a: ViralAnalysis) {
  return `Create an ORIGINAL video concept and generator prompts for this account, reusing the viral MECHANICS
(hook type, pacing, structure, psychological triggers) from the analysis below, but with new content.

Rules:
- Faceless video with AI voiceover narration. Vertical 9:16.
- Total 30-60 seconds. Split into scenes of AT MOST 8 seconds each (video generators produce short clips).
- visual_prompt must be self-contained: subject, setting, action, camera movement, lighting, mood.
  Repeat the same style tokens and any recurring subject description in EVERY scene for visual consistency.
- narration per scene is the exact voiceover line; the narration_script joins them.
- Topic must fit the niche profile and be accurate and practical; do not invent statistics.
- Do NOT copy the source video's script, footage, characters or voice.
- condensed_prompt: one paragraph that captures the whole video for tools that accept a single prompt.

NICHE PROFILE: ${JSON.stringify(niche)}
VIRAL ANALYSIS: ${JSON.stringify(a)}`;
}

function toMarkdown(a: ViralAnalysis, p: NichePrompt, src: string) {
  const L: string[] = [];
  L.push(`# Idea from ${src}`, "", "## Why it went viral", a.why_it_went_viral, "");
  L.push("### Factors", ...a.virality_factors.map((f) => `- **${f.factor}**: ${f.explanation}`), "");
  L.push("### Psychological triggers", ...a.psychological_triggers.map((t) => `- **${t.trigger}** [${t.timestamp}]: ${t.evidence}`), "");
  if (a.ai_style) {
    L.push("### AI style", `- Tool/style: ${a.ai_style.likely_tool_or_style}`,
      ...a.ai_style.consistency_tricks.map((c) => `- Consistency: ${c}`),
      `- Why it worked: ${a.ai_style.why_ai_look_worked}`, "");
  }
  L.push("### Formula", a.replicable_formula, "", `## New video: ${p.concept_title}`, "",
    `**Hook:** ${p.hook_line}`, "", "### Narration script", p.narration_script, "",
    "### Scene-by-scene prompts");
  p.scenes.forEach((s) => L.push(`**Scene ${s.n} (${s.seconds}s)**`, "```", s.visual_prompt, "```",
    `Narration: ${s.narration}`, `On-screen text: ${s.on_screen_text}`, ""));
  L.push("### Condensed single prompt", "```", p.condensed_prompt, "```", "",
    "### Style guide", p.style_guide, "", "### Caption", p.caption, p.hashtags.map((x) => (x.startsWith("#") ? x : "#" + x)).join(" "), "");
  return L.join("\n");
}

async function main() {
  const up = await uploadVideo(file);
  console.log(chalk.gray("Analyzing with " + MODELS[0] + "..."));
  const a = await generate(ViralAnalysis, viralAnalysisJsonSchema, [up.part, ANALYST_PROMPT]);

  h("WHY IT WENT VIRAL");
  console.log(a.why_it_went_viral);
  a.virality_factors.forEach((f) => console.log(`${chalk.green("•")} ${chalk.bold(f.factor)} — ${f.explanation}`));
  h("PSYCHOLOGICAL TRIGGERS");
  a.psychological_triggers.forEach((t) =>
    console.log(`${chalk.magenta("•")} ${chalk.bold(t.trigger)} [${t.timestamp}] — ${t.evidence}`));
  if (a.ai_style) {
    h("AI STYLE");
    console.log(`${chalk.bold("Tool/style:")} ${a.ai_style.likely_tool_or_style}`);
    a.ai_style.consistency_tricks.forEach((c) => console.log(`${chalk.yellow("•")} ${c}`));
    console.log(`${chalk.bold("Why it worked:")} ${a.ai_style.why_ai_look_worked}`);
  } else {
    console.log(chalk.gray("\n(Video does not appear to be AI-generated.)"));
  }

  const p = await generate(NichePrompt, nichePromptJsonSchema, nichePrompt(a));
  h(`NEW VIDEO: ${p.concept_title}`);
  console.log(`${chalk.bold("Hook:")} ${p.hook_line}\n\n${chalk.bold("Narration:")}\n${p.narration_script}`);
  h("SCENE PROMPTS");
  p.scenes.forEach((s) => console.log(`${chalk.yellow(`Scene ${s.n} (${s.seconds}s)`)}\n${s.visual_prompt}\n${chalk.gray("VO: " + s.narration)}\n`));
  h("CONDENSED PROMPT (paste into Veo / Flow / Gemini)");
  console.log(p.condensed_prompt);

  const base = path.basename(file, path.extname(file));
  fs.mkdirSync(outDir, { recursive: true });
  const jsonOut = path.join(outDir, `${base}.idea.json`);
  const mdOut = path.join(outDir, `${base}.idea.md`);
  fs.writeFileSync(jsonOut, JSON.stringify({ analysis: a, prompt: p }, null, 2));
  fs.writeFileSync(mdOut, toMarkdown(a, p, path.basename(file)));
  console.log(chalk.green(`\nSaved ${jsonOut} and ${mdOut}`));
  await deleteFile(up.name);
}

main().catch((e) => { console.error(chalk.red(e?.message ?? e)); process.exit(1); });
