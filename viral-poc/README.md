# Viral Video Breakdown – PoC

Setup:
1. `npm install`
2. `cp .env.example .env` and set `GEMINI_API_KEY`
3. Install yt-dlp (`pipx install yt-dlp` or `brew install yt-dlp`)

Demo:
```
npm run download -- <video-url>          # saves videos/<id>.mp4
npm run analyze -- videos/<id>.mp4       # breakdown + output/<id>.json
npm run analyze -- videos/<id>.mp4 --brand   # plus tailored script (edit brand.sample.json)
```
`npm run check` type-checks and validates the schema (no API key needed).
