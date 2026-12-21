import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import chalk from "chalk";
import { GoogleGenAI, createPartFromUri } from "@google/genai";
import { z } from "zod";
import { Breakdown, BrandOutput, breakdownJsonSchema, brandJsonSchema } from "./schema.js";

// Tried in order; falls back to the next model if one stays overloaded.
const MODELS = ["gemini-3.5-flash-lite", "gemini-2.5-flash", "gemini-2.5-flash-lite"];
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const args = process.argv.slice(2);
const file = args.find((a) => !a.startsWith("--"));
const withBrand = args.includes("--brand");
const outIdx = args.indexOf("--out");
const outArg = outIdx >= 0 ? args[outIdx + 1] : undefined;

if (!file || !fs.existsSync(file)) {
  console.error("Usage: npm run analyze -- <video.mp4> [--brand] [--out file.json]");
  process.exit(1);
}
if (!process.env.GEMINI_API_KEY) {
  console.error("Missing GEMINI_API_KEY (set it in .env or your shell).");
  process.exit(1);
}

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const h = (t: string) => console.log("\n" + chalk.bold.cyan(`━━ ${t} ━━`));

async function callWithRetry(params: any) {
  for (const model of MODELS) {
    for (let attempt = 0; attempt < 4; attempt++) {
      try {
        return await ai.models.generateContent({ ...params, model });
      } catch (e: any) {
        const msg = String(e?.message ?? e);
        if (!/503|UNAVAILABLE|429|overloaded|high demand/i.test(msg)) throw e;
        const wait = 2000 * 2 ** attempt; // 2s, 4s, 8s, 16s
        console.log(chalk.yellow(`${model} busy, retrying in ${wait / 1000}s...`));
        await sleep(wait);
      }
    }
    console.log(chalk.yellow(`${model} still unavailable, switching model...`));
  }
  throw new Error("All models unavailable, please try again later.");
}

async function generate<T>(schema: z.ZodType<T>, jsonSchema: object, contents: any, retries = 1): Promise<T> {
  for (let i = 0; ; i++) {
    const res = await callWithRetry({
      contents,
      config: { responseMimeType: "application/json", responseJsonSchema: jsonSchema },
    });
    try {
      return schema.parse(JSON.parse(res.text ?? ""));
    } catch (e) {
      if (i >= retries) throw e;
      console.log(chalk.yellow("Invalid JSON from model, retrying..."));
    }
  }
}

async function main() {
  console.log(chalk.gray(`Uploading ${file} to Gemini File API...`));
  let f = await ai.files.upload({ file: file!, config: { mimeType: "video/mp4" } });
  while (f.state === "PROCESSING") {
    process.stdout.write(chalk.gray("."));
    await new Promise((r) => setTimeout(r, 2000));
    f = await ai.files.get({ name: f.name! });
  }
  if (f.state !== "ACTIVE") throw new Error(`File processing failed: ${f.state}`);
  console.log(chalk.gray("\nAnalyzing with " + MODELS[0] + "..."));

  const prompt = `You are an expert short-form video strategist. Watch and listen to this video in full and
break down why it works. Be specific and cite timestamps (mm:ss). Quote the actual spoken words for the hook.
Estimate cuts per 10 seconds from the visuals. Identify psychological triggers (e.g. curiosity gap, social proof,
loss aversion, pattern interrupt) with evidence from the script/visuals.`;

  const b = await generate(Breakdown, breakdownJsonSchema, [createPartFromUri(f.uri!, f.mimeType!), prompt]);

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

  const base = path.basename(file!, path.extname(file!));
  const out = outArg ?? path.join("output", `${base}.json`);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const result: Record<string, unknown> = { breakdown: b };

  if (withBrand) {
    const brand = JSON.parse(fs.readFileSync("brand.sample.json", "utf8"));
    const p = `Using this viral video breakdown and business profile, write a tailored short-form video for the brand
that reuses the same mechanics (hook type, pacing, triggers) but with original content.
BREAKDOWN: ${JSON.stringify(b)}
BRAND: ${JSON.stringify(brand)}`;
    const o = await generate(BrandOutput, brandJsonSchema, p);
    h(`MAKE THIS FOR ${brand.name.toUpperCase()}`);
    console.log(chalk.bold("Script:\n") + o.script);
    console.log(chalk.bold("\nShot list:"));
    o.shot_list.forEach((s, i) => console.log(` ${i + 1}. ${s}`));
    console.log(chalk.bold("\nOn-screen text: ") + o.on_screen_text.join(" | "));
    console.log(chalk.bold("CTA: ") + o.cta);
    result.brand = o;
  }

  fs.writeFileSync(out, JSON.stringify(result, null, 2));
  console.log(chalk.green(`\nSaved ${out}`));
  await ai.files.delete({ name: f.name! }).catch(() => {});
}

main().catch((e) => { console.error(chalk.red(e?.message ?? e)); process.exit(1); });
