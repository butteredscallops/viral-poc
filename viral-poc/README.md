# viral-poc (code folder)

See the [root README](../README.md) for full documentation.

Setup (from this folder):
1. `npm install`
2. `cp .env.example .env` and set `GEMINI_API_KEY`
3. Install yt-dlp, then download a video: `npm run download -- "<video-url>"`

Commands:
```
npm run idea -- videos/<id>.mp4              # why it went viral + AI video prompts for your niche
npm run analyze -- videos/<id>.mp4 [--brand] # structured breakdown (+ script for niche.json)
npm run check                                # type-check + schema tests (no API key needed)
npm run test:mock                            # run the idea command against a mocked Gemini
```
Edit `niche.json` to change your account, audience and tone.
