# Viral Content Analysis Engine (Local PoC)

A working local Proof of Concept that downloads real short-form videos, pipes the raw `.mp4` (visual frames + audio track) directly into the Gemini File API for a structured JSON viral breakdown, and generates a tailored script for a specific brand.

Built to validate the core AI analysis and brand-adaptation pipeline before wrapping it in the full 7-day local MVP dashboard.

> Live Walkthrough: https://www.loom.com/share/4288628647c74f2c9ca2786b43256101

---

## What This PoC Proves

1. **Native Multimodal Video Analysis (No Fragile Pipelines):** Instead of stitching together FFmpeg frame extractors and audio transcription tools, raw `.mp4` files are uploaded directly to the Gemini File API so the model evaluates visual pacing, on-screen text, and spoken delivery simultaneously.
2. **Strict Schema Enforcement:** Every analysis is validated against a TypeScript schema (`src/schema.ts`) and saved cleanly to `output/<id>.json`—ready to drop straight into a SQLite/PostgreSQL database.
3. **One-Click Brand Adaptation (`--brand`):** Takes the extracted viral mechanics and combines them with a brand profile (`brand.sample.json`) to output a ready-to-shoot script and concept.

---

## Sample Output

*Generated locally from `videos/7679262800694398228.mp4` using `npm run analyze -- videos/7679262800694398228.mp4 --brand`:*

```text
$ npm run analyze -- videos/7679262800694398228.mp4 --brand

> viral-poc@0.1.0 analyze
> tsx src/analyze.ts videos/7679262800694398228.mp4 --brand

Uploading videos/7679262800694398228.mp4 to Gemini File API...
..
Analyzing with gemini-3.5-flash-lite...

━━ SUMMARY ━━
An inspirational story about an Olympic runner who tears his hamstring during a race, refuses medical help, and finishes the race with the help of his father, concluding with a touching tribute to fathers.

━━ HOOK (0–2s) ━━
Verbal: During the race, his hamstring suddenly tore inside his leg
Visual: A 3D animation of an Olympic runner on a track, zooming in to show muscle fibers tearing inside his leg.
Type: Curiosity/Shocking Visual  9/10

━━ EDITING ━━
Cadence: ~4 cuts/10s — Fast and emotional, building up tension before transitioning to a slow-motion inspiring slideshow ending.
Techniques: Rapid cuts, Dynamic camera zoom, 3D animation simulation, Text overlay synchronization
Text pop-ups: During the race | his hamstring | suddenly tore | inside his leg

━━ PSYCHOLOGICAL TRIGGERS ━━
• Empathy and Pain [00:01] — Visualizing the muscle tearing in 3D creates visceral physical empathy from the viewer.
• Underdog/Resilience [00:17] — The runner waves away medics and struggles to finish on one leg.
• Emotional Payoff / Parental Love [00:36] — His father breaks security to help him finish the race, leading to a moving definition of 'father'.

━━ TIMELINE ━━
00:00  Hook: Athlete's hamstring tears during an Olympic race.
00:04  Conflict: He collapses, waves away medical help, and attempts to finish in pain.
00:36  Climax: His father runs onto the track to support him across the finish line.
00:50  Resolution: Emotional slideshow defining 'father' and ending with a tribute quote.

━━ REPLICABLE FORMULA ━━
Start with a high-stakes, shocking physical failure or injury using 3D animation or dramatic visuals, build tension through an underdog struggle against the odds, introduce an emotional family twist in the climax, and resolve with an inspiring philosophical or emotional message.

━━ MAKE THIS FOR FITFUEL MEALS ━━
Script:
During the important presentation, your stomach suddenly let out the loudest roar. Imagine running on empty because you skipped lunch again to chase deadlines. You try to power through, waving off takeout apps, but the brain fog hits hard. That is when your dad shows up at your office with a fresh FitFuel meal, reminding you that you do not have to starve to succeed. Fuel your ambition without the burnout.

Shot list:
 1. 3D animation of a stomach rumbling and digestive system crashing from lack of fuel, zooming in dramatically.
 2. Fast-paced montage of a stressed professional staring blankly at a laptop screen in an office.
 3. The professional waving off a phone screen showing expensive, greasy fast-food delivery apps.
 4. A supportive parent walking into the office holding a sleek FitFuel Meal Prep package.
 5. Warm, inspiring slow-motion shots of enjoying a healthy, colorful meal at the desk with a smiling parent.

On-screen text: During the big meeting | your stomach | suddenly gave out | from total starvation | Fuel your hustle
CTA: Get 30% off your first week of FitFuel Meals today with no subscription lock-in!

Saved output\7679262800694398228.json
```


## How It Works

```text
Video URL ──▶ yt-dlp (.mp4) ──▶ Gemini File API (Video + Audio) ──▶ Structured Viral Breakdown (JSON)
                                                                            │
                                                      brand.sample.json ────┘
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
│   ├── analyze.ts        # Uploads .mp4 to Gemini File API & generates breakdown + brand script
│   ├── schema.ts         # Structured JSON schema for hooks, edits, triggers & scripts
│   └── test-schema.ts    # Local schema validation test
├── videos/               # Downloaded .mp4 files (created when you download a video)
├── output/               # Generated JSON viral breakdowns & brand scripts
├── brand.sample.json     # Sample business profile for "Make This For My Brand"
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
