# Viral Content Analysis Engine

A command-line tool that takes a viral short-form video, uses **Google Gemini** to explain **why it went viral** and which **psychological triggers** it uses, and then writes an **original AI-video prompt** for a new account. It is built in **TypeScript / Node.js**.

> **Background:** I built this project at the request of a previous employer, who wanted a working prototype of a "viral video breakdown" tool. It started as a proof of concept and grew into a content-planning tool for an agriculture & business account that uses AI-generated video.

> **Live walkthrough (Loom):** https://www.loom.com/share/4288628647c74f2c9ca2786b43256101

![Viral Content Analysis Engine — CLI Output & Validated Zod JSON](./assets/cli-demo-output.png)

---

## What I Built

| Feature | What it does | Command |
| :--- | :--- | :--- |
| **Viral breakdown** | Uploads a raw `.mp4` (video + audio) to the Gemini File API and returns a structured JSON analysis: the 0–2s hook, editing cadence, text pop-ups, psychological triggers and a replicable formula. | `npm run analyze -- videos/<id>.mp4` |
| **Idea generator** | Explains why a video went viral, and for AI-generated videos detects the likely tool or style and the consistency tricks. It then writes an original faceless video concept: narration script, scene-by-scene prompts (each 8s or less) and a condensed prompt for Veo / Flow. | `npm run idea -- videos/<id>.mp4` |
| **Niche adaptation** | Combines the viral mechanics with a niche profile (`niche.json`) so output fits your own account, audience and tone. | `--brand` flag / `idea` |

## Skills Demonstrated

- **Multimodal AI integration:** sends video and audio directly to Gemini, with no fragile FFmpeg or transcription pipeline.
- **Reliable structured output:** every AI response is validated against a **Zod** schema, with an automatic retry if the JSON is invalid.
- **Resilience:** retry with exponential backoff and automatic **model fallback** on 503/429 errors. It's verified with mocked failure tests.
- **Clean architecture:** shared Gemini helpers (`src/gemini.ts`), separate commands, and friendly CLI errors for bad paths, folders and missing keys.
- **Testing without paying for API calls:** type checks, schema tests and an end-to-end run against a mocked Gemini (`npm run check`, `npm run test:mock`).
- **Security hygiene:** API keys stay in a git-ignored `.env`, and none are committed.
- **Pragmatic scope:** a small tool that works first, with a clear roadmap, rather than overbuilding.

---

## Idea Generator (`npm run idea`)

Analyze a viral video (AI-generated or not), learn **why it went viral**, see the **psychological triggers**, and get an original **AI video prompt** for an agriculture & business account.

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

## How It Works

![Viral Content Analysis & Prompt Generation Pipeline](./assets/architecture-pipeline.png)

```text
Video URL ──▶ yt-dlp (.mp4) ──▶ Gemini File API (video + audio) ──▶ Structured analysis (validated JSON)
                                                                          │
                                                       niche.json ────────┤
                                                                          ▼
                                       Why it went viral + triggers + original AI-video prompts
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
├── niche.json            # Your account/niche profile (agriculture & business)
├── .env.example          # Environment variable template (API key excluded from Git)
└── package.json
```

---

## Roadmap (Planned, Not Yet Built)

The current repo is the working core engine. The planned next phase wraps it in a local dashboard:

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
