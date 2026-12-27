# Faceless Studio AI

A **mobile-first, zero-budget faceless YouTube video production studio** designed for Android phones. Built with pure HTML, CSS, and JavaScript — no PC, no build step, no paid subscription, no API key required.

> Existing repository skills under `.agents/skills/` and `SKILL.md` are preserved untouched.

## What Works 100% Locally (Built-in)

Everything runs inside your mobile browser and saves automatically to `localStorage` (text/project data) and `IndexedDB` (imported reference images & audio files):

1. **Dashboard** — Create projects, track active production progress, jump between recent projects and all 11 modules.
2. **Idea Lab** — Enter topic, niche, audience, format (Shorts 9:16 or Long-form 16:9), duration, and language (English / Filipino Taglish). Generate 5 Dopamine Loop concepts locally, save ideas, send directly to Script Studio, or copy variable-filled prompt templates.
3. **Script Studio** — Generate 5 truthful titles, 3 hook alternatives, full Dopamine Loop narration (Hook → Stakes → Development → Re-hook → Contrast → Payoff), word-count & read-time meter (EN 150 WPM / Taglish 135 WPM), local filler-word tightening, AI rewrite prompt copy, and one-tap **Auto-Divide into Storyboard**.
4. **Storyboard Studio** — Timed scenes with story beats, narration, visual description, camera movement, transition, on-screen text, scene add/duplicate/reorder/delete, and a global **Character & Visual Consistency Sheet**.
5. **Visual Studio** — Auto-synced image-generation prompts, AI video prompts, free stock B-roll search keywords (Pexels/Pixabay), aspect ratios, negative prompts, and **local reference image management** (compressed in IndexedDB).
6. **Voice Studio** — Voice style, emotion, pace, optional `[pause]` cue formatting, one-tap copy per section, optional browser `SpeechSynthesis` pacing preview, recorded-status toggles, and **local audio file import/playback**.
7. **Sound Studio** — Mood-matched background music recommendations (BPM, energy, dB mix levels, free search keywords), SFX cheat sheet, scene-by-scene sound timeline with auto-suggest, and audio asset/bookmark organizer.
8. **Editing Planner** — Proportional visual scene timeline, Android-friendly ↑/↓ reordering, `-1s`/`+1s` editable durations, caption safe-zone planning, transition & SFX placement, interactive CapCut mobile checklist, and exportable `.md`/`.txt` editing guide.
9. **Thumbnail Studio** — Live HTML/CSS composition wireframe preview (`16:9` and `9:16`) with rule-of-thirds guides, overlay text word-count check, 3 thumbnail concepts, color/layout toggles, and copy-ready text-free image prompt.
10. **YouTube Publisher** — SEO titles with mobile truncation hint, auto-built description & chapter timestamps, hashtags, tags (`500`-char counter), pinned comment options, and interactive publishing checklist.
11. **Project Library** — Create, rename, duplicate, search, filter, delete projects, auto-save status, storage usage meter, **Import/Export JSON**, **Backup All JSON**, and **Export Complete Production Package (`.md` or `.txt`)**.

## Honest Note: Features Requiring Free External Services

This app **never** claims to generate images, videos, or downloadable AI voiceovers inside the browser without an API:

| Task | Free Manual Alternative |
|---|---|
| Image generation | Bing Image Creator, Canva free tier, Leonardo AI free tier |
| Stock footage / B-roll | Pexels, Pixabay |
| AI voiceover / narration | CapCut Text-to-Speech, TTSMaker, Microsoft Edge Read Aloud, or Android phone voice recorder |
| Music & sound effects | YouTube Audio Library, Pixabay Music/SFX, Freesound (CC0) |
| Final video assembly & captions | CapCut Mobile (free features) |
| Thumbnail text & polish | Canva Mobile or Photopea (runs free in browser) |
| Deeper brainstorming/rewrites | Copy any built-in prompt template into ChatGPT, Gemini, or Claude free tier |

## How to Preview on Android (Zero Budget)

### Option A: GitHub Pages (Best — Free HTTPS + Full PWA Support)
1. Open this repository on GitHub in Chrome on Android.
2. Go to **Settings → Pages**.
3. Under **Source**, choose **Deploy from a branch** → select `main` and folder `/ (root)` → tap **Save**.
4. Wait ~1–2 minutes and open your published URL:
   `https://<your-username>.github.io/youtube-shorts-skills/`

### Option B: Local Preview in Antigravity / Termux
```bash
python3 -m http.server 8000
```
Open `http://localhost:8000` in your browser.

## How to Install as an Android Home-Screen App (PWA)

Once opened via **HTTPS** (e.g., GitHub Pages):
1. Open the URL in **Google Chrome** on Android.
2. Tap the **⋮ menu** (top-right).
3. Tap **Install app** or **Add to Home screen**.
4. Confirm — it opens fullscreen in dark mode with offline caching for the app shell.

> Note: Importing large audio/video files on low-storage phones uses browser IndexedDB storage. Always keep occasional **Backup All (.json)** exports in Google Drive or your phone's Downloads folder.

## Simplest Next Steps for a Phone-Only User
1. Enable **GitHub Pages** on `main` (takes 30 seconds).
2. Install **Faceless Studio AI** to your Android home screen.
3. Open **Idea Lab**, type your niche topic, choose English or Filipino/Taglish, and send a concept to **Script Studio**.
4. Auto-split into **Storyboard**, copy prompts/narration into free tools, import finished audio, and follow the **CapCut Editing Guide**.
5. Export your `.md` package and `.json` backup when done!

## File Structure
```
index.html              Main app shell
manifest.webmanifest    Android PWA manifest
sw.js                   Offline-first service worker
css/styles.css          Dark cinematic mobile-first design system
icons/                  SVG + 192px + 512px PNG app icons
js/data.js              Schemas, catalogs, prompt templates & sample project
js/storage.js           localStorage + IndexedDB media persistence & JSON validation
js/generators.js        Local rule-based generators (EN & Filipino)
js/exporters.js         Markdown, Plain Text, Editing Guide & JSON exporters
js/ui-core.js           Icons, escaping, toasts, modals & progress tracker
js/modules-a.js         Modules 1–5 (Dashboard → Visual Studio)
js/modules-b.js         Modules 6–11 (Voice Studio → Project Library)
js/app.js               State, routing, navigation, autosave & PWA init
.agents/skills/         Preserved repository skills (untouched)
SKILL.md                Preserved root skill file (untouched)
```
