# Viral Content Analysis Engine (Local PoC)

A working local Proof of Concept that downloads real short-form videos, pipes the raw `.mp4` (visual frames + audio track) directly into the Gemini File API for a structured JSON viral breakdown, and generates a tailored script for a specific brand.

Built to validate the core AI analysis and brand-adaptation pipeline before wrapping it in the full 7-day local MVP dashboard.

> Live Walkthrough: https://www.loom.com/share/4288628647c74f2c9ca2786b43256101

---

## What This PoC Proves

1. **Native Multimodal Video Analysis (No Fragile Pipelines):** Instead of stitching together FFmpeg frame extractors and audio transcription tools, raw `.mp4` files are uploaded directly to the Gemini File API so the model evaluates visual pacing, on-screen text, and spoken delivery simultaneously.
2. **Strict Schema Enforcement:** Every analysis is validated against a TypeScript schema (`src/schema.ts`) and saved cleanly to `output/<id>.json`—ready to drop straight into a SQLite/PostgreSQL database.
3. **One-Click Brand Adaptation (`--brand`):** Takes the extracted viral mechanics and combines them with your niche profile (`niche.json`) to output a ready-to-shoot script and concept.

---

## Idea Generator (`npm run idea`)

Analyze a viral video (AI-generated or not), learn **why it went viral**, see the **psychological triggers**, and get an
original **AI video prompt** for your agriculture & business account.

```bash
npm run idea -- videos/<video-id>.mp4
```

Outputs `output/<video-id>.idea.json` and a readable `output/<video-id>.idea.md` containing:
- why it went viral, virality factors and psychological triggers (with timestamps)
- for AI videos: the likely tool/style, consistency tricks and why the AI look worked
- a faceless, AI-narrated video concept: narration script, scene-by-scene prompts (each ≤ 8s) and one condensed prompt
- caption and hashtags

Paste the prompts into Gemini (Veo) or Flow. Edit `niche.json` to change the account, audience and tone.
The analysis step uses your `GEMINI_API_KEY`; pasting prompts into Gemini/Flow does not.

---

## How It Works

```text
Video URL ──▶ yt-dlp (.mp4) ──▶ Gemini File API (Video + Audio) ──▶ Structured Viral Breakdown (JSON)
                                                                            │
                                                      niche.json ────┘
                                                                            ▼
                                                           Tailored Brand Script & Concept
```

---

## Quick Start (Run Locally)

### Prerequisites
- **Node.js 22+**
- A free **Gemini API key** from [Google AI Studio](https://aistudio.google.com/apikey)
- **yt-dlp** *(required to download videos from a URL)*

### Setup & Run

```bash
# 1. Clone the repo and install dependencies
git clone https://github.com/butteredscallops/viral-poc-VIBE2026.git
cd viral-poc-VIBE2026/viral-poc   # the code lives in the nested viral-poc/ folder
npm install

# 2. Configure your API key
cp .env.example .env
# Open .env and set: GEMINI_API_KEY=your_api_key_here

# 3. Download a video first (requires yt-dlp): TikTok, Instagram Reel, or Facebook
npm run download -- "<video-url>"

# 4. Run the viral breakdown + brand script generator on the downloaded video
npm run analyze -- videos/<video-id>.mp4 --brand
```

No video is included in the repo, so you must download one before running `analyze`.
You can also place any local `.mp4` in the `videos/` folder yourself.

Results are saved automatically to `output/<video-id>.json`.

---

## Project Structure

```text
viral-poc/
├── src/
│   ├── idea.ts           # Viral video -> why it went viral + AI video prompts
│   ├── gemini.ts         # Shared Gemini upload/retry helpers
│   ├── analyze.ts        # Uploads .mp4 to Gemini File API & generates breakdown + brand script
│   ├── schema.ts         # Structured JSON schema for hooks, edits, triggers & scripts
│   └── test-schema.ts    # Local schema validation test
├── videos/               # Downloaded .mp4 files (created when you download a video)
├── output/               # Generated JSON viral breakdowns & brand scripts
├── niche.json     # Your account/niche profile (agriculture & business)
├── .env.example          # Environment variable template (API key excluded from Git)
└── package.json
```

---

## Roadmap: Turning This PoC into the 7-Day Local MVP

| Phase | Deliverable | Stack |
| :--- | :--- | :--- |
| **Days 1–2** | Daily scraping of top 10 niche videos (TikTok, IG Reels, FB) + engagement metrics | Apify API + `yt-dlp` fallback, Prisma + SQLite |
| **Days 3–4** | Automated background download & multimodal viral breakdown pipeline | Existing PoC engine wired into Prisma DB |
| **Days 5–6** | Daily Niche Dashboard UI + one-click **"Make This For My Brand"** generator | Next.js (TypeScript) + Tailwind CSS |
| **Day 7** | One-command local setup script, docs, and handover walkthrough | Local-first setup, ready for 1-line PostgreSQL/Supabase migration |

---

## Author

**Therdie Genesis Zapanta**  
GitHub: [@butteredscallops](https://github.com/butteredscallops) | Email: zapantatherdiegenesis@gmail.com
