import fs from "node:fs";
import path from "node:path";
import chalk from "chalk";
import { Breakdown, BrandOutput, breakdownJsonSchema, brandJsonSchema } from "./schema.js";
import { MODELS, generate, heading as h, uploadVideo, deleteFile, requireVideoFile } from "./gemini.js";

const USAGE = "Usage: npm run analyze -- <video.mp4> [--brand] [--out file.json]";
const args = process.argv.slice(2);
const file = requireVideoFile(fs, args.find((a) => !a.startsWith("--")), USAGE);
const withBrand = args.includes("--brand");
const outIdx = args.indexOf("--out");
const outArg = outIdx >= 0 ? args[outIdx + 1] : undefined;

async function main() {
  const up = await uploadVideo(file);
  console.log(chalk.gray("Analyzing with " + MODELS[0] + "..."));

  const prompt = `You are an expert short-form video strategist. Watch and listen to this video in full and
break down why it works. Be specific and cite timestamps (mm:ss). Quote the actual spoken words for the hook.
Estimate cuts per 10 seconds from the visuals. Identify psychological triggers (e.g. curiosity gap, social proof,
loss aversion, pattern interrupt) with evidence from the script/visuals.`;

  const b = await generate(Breakdown, breakdownJsonSchema, [up.part, prompt]);

  h("SUMMARY");
  console.log(b.summary);
  h("HOOK (0–2s)");
  console.log(`${chalk.bold("Verbal:")} ${b.hook.first2s_verbal}`);
  console.log(`${chalk.bold("Visual:")} ${b.hook.first2s_visual}`);
  console.log(`${chalk.bold("Type:")} ${b.hook.hook_type}  ${chalk.green(b.hook.effectiveness_1to10 + "/10")}`);
  h("EDITING");
  console.log(`${chalk.bold("Cadence:")} ~${b.editing.cuts_per_10s} cuts/10s — ${b.editing.pacing}`);
  console.log(`${chalk.bold("Techniques:")} ${b.editing.techniques.join(", ")}`);
  console.log(`${chalk.bold("Text pop-ups:")} ${b.editing.text_popups.join(" | ")}`);
  h("PSYCHOLOGICAL TRIGGERS");
  b.psychological_triggers.forEach((t) =>
    console.log(`${chalk.magenta("•")} ${chalk.bold(t.trigger)} [${t.timestamp}] — ${t.evidence}`));
  h("TIMELINE");
  b.structure.forEach((s) => console.log(`${chalk.yellow(s.timestamp)}  ${s.beat}`));
  h("REPLICABLE FORMULA");
  console.log(b.replicable_formula);

  const base = path.basename(file, path.extname(file));
  const out = outArg ?? path.join("output", `${base}.json`);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const result: Record<string, unknown> = { breakdown: b };

  if (withBrand) {
    const brand = JSON.parse(fs.readFileSync("niche.json", "utf8"));
    const p = `Using this viral video breakdown and business profile, write a tailored short-form video for the brand
that reuses the same mechanics (hook type, pacing, triggers) but with original content.
BREAKDOWN: ${JSON.stringify(b)}
BRAND/NICHE PROFILE: ${JSON.stringify(brand)}`;
    const o = await generate(BrandOutput, brandJsonSchema, p);
    h(`MAKE THIS FOR ${brand.account.toUpperCase()}`);
    console.log(chalk.bold("Script:\n") + o.script);
    console.log(chalk.bold("\nShot list:"));
    o.shot_list.forEach((s, i) => console.log(` ${i + 1}. ${s}`));
    console.log(chalk.bold("\nOn-screen text: ") + o.on_screen_text.join(" | "));
    console.log(chalk.bold("CTA: ") + o.cta);
    result.brand = o;
  }

  fs.writeFileSync(out, JSON.stringify(result, null, 2));
  console.log(chalk.green(`\nSaved ${out}`));
  await deleteFile(up.name);
}

main().catch((e) => { console.error(chalk.red(e?.message ?? e)); process.exit(1); });
