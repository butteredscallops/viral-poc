import "dotenv/config";
import chalk from "chalk";
import { GoogleGenAI, createPartFromUri } from "@google/genai";
import { z } from "zod";

// Tried in order; falls back to the next model if one stays overloaded.
export const MODELS = ["gemini-3.5-flash-lite", "gemini-2.5-flash", "gemini-2.5-flash-lite"];
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

let client: GoogleGenAI | undefined;
export function getAI(): GoogleGenAI {
  if (!process.env.GEMINI_API_KEY) {
    console.error("Missing GEMINI_API_KEY (set it in .env or your shell).");
    process.exit(1);
  }
  return (client ??= new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }));
}

export const heading = (t: string) => console.log("\n" + chalk.bold.cyan(`━━ ${t} ━━`));

export async function callWithRetry(params: any) {
  const ai = getAI();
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

export async function generate<T>(
  schema: z.ZodType<T>,
  jsonSchema: object,
  contents: any,
  retries = 1,
): Promise<T> {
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

/** Upload a video to the Gemini File API and wait until it is ACTIVE. */
export async function uploadVideo(file: string) {
  const ai = getAI();
  console.log(chalk.gray(`Uploading ${file} to Gemini File API...`));
  let f = await ai.files.upload({ file, config: { mimeType: "video/mp4" } });
  while (f.state === "PROCESSING") {
    process.stdout.write(chalk.gray("."));
    await sleep(2000);
    f = await ai.files.get({ name: f.name! });
  }
  if (f.state !== "ACTIVE") throw new Error(`File processing failed: ${f.state}`);
  console.log();
  return { name: f.name!, part: createPartFromUri(f.uri!, f.mimeType!) };
}

export async function deleteFile(name: string) {
  await getAI().files.delete({ name }).catch(() => {});
}

/** Validate a CLI video argument with friendly messages. */
export function requireVideoFile(fs: typeof import("node:fs"), file: string | undefined, usage: string) {
  if (!file) { console.error(usage); process.exit(1); }
  if (!fs.existsSync(file)) {
    console.error(`File not found: ${file}\nTip: check for a stray space in the path.\n${usage}`);
    process.exit(1);
  }
  if (!fs.statSync(file).isFile()) {
    console.error(`"${file}" is a folder, not a video file. Add the file name, e.g. videos/<id>.mp4`);
    process.exit(1);
  }
  return file;
}
