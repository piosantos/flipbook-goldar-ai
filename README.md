# Flipbook Goldar AI

![React](https://img.shields.io/badge/React-18-61dafb?logo=react&logoColor=111)
![Vite](https://img.shields.io/badge/Vite-5-646cff?logo=vite&logoColor=fff)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-38bdf8?logo=tailwindcss&logoColor=fff)
![Cloudflare Pages](https://img.shields.io/badge/Cloudflare_Pages-Deployed-f38020?logo=cloudflarepages&logoColor=fff)
![Tutor AI](https://img.shields.io/badge/Tutor_AI-Gemma_3_27B-b91f2f)

**TL;DR: A mobile-friendly Indonesian biology flipbook for learning human blood groups with interactive visuals, quizzes, PWA support, and a locked-down Gemma-powered AI tutor.**

Interactive biology flipbook for Indonesian high-school students learning human blood groups, ABO/Rh inheritance, antigen-antibody reactions, simplified red-blood-cell transfusion compatibility, and safe AI-assisted study.

The project is built as a Vite + React learning application with optional Gemma-powered tutoring through either a Netlify Function or a local OpenAI-compatible model bridge.

## Highlights

- 25 structured learning pages for SMA biology blood group material.
- Interactive ABO/Rh visuals, blood typing simulator, transfusion compatibility model, reference tables, mini quizzes, and final review.
- Three-panel learning workspace: page index, flipbook reader, and optional AI tutor.
- State-driven onboarding splash screen before students enter the flipbook workspace.
- Light/dark theme, keyboard navigation, print/PDF workflow, and responsive layout.
- Offline-safe tutor fallback when no API endpoint is configured.
- Installable PWA build with generated service worker and web app manifest.
- Hardened CORS, action whitelisting, in-memory rate limiting, and upstream timeout controls for cloud and local AI endpoints.
- Shared tutor policy modules for deterministic YMYL refusal, prompt construction, and response parsing across Netlify and Cloudflare gateways.
- Client-side endpoint validation for custom Tutor AI URLs.
- Mobile-first workspace tabs for Materi, Visual, Tutor, and Lab sections.
- Optional zero-state topic links through `?topic=abo`, `?topic=rhesus`, `?topic=compatibility`, `?topic=typing`, `?topic=antigen-antibody`, and `?topic=genetics`.
- GitHub Actions CI pipeline for lint, tests, and production builds.
- Vitest regression coverage for transfusion compatibility and AI tutor policy guardrails.
- ESLint configuration for deterministic quality checks in a React 18 + Vite environment, including React Hooks dependency enforcement.

## Tech Stack

- React 18
- Vite 5
- Tailwind CSS 3
- Netlify Functions
- vite-plugin-pwa
- Vitest
- ESLint 8 with React, React Hooks, and React Refresh plugins
- Optional Gemma/OpenAI-compatible chat endpoint

## Repository Structure

```text
.
├── .env.example                   # Environment variable template for cloud/local tutor setup
├── .github/
│   └── workflows/
│       └── ci.yml                 # GitHub Actions CI pipeline
├── local-gemma-server.mjs          # Local AI bridge for OpenAI-compatible runtimes
├── functions/
│   └── api/
│       └── tutor.js                # Cloudflare Pages Function AI tutor gateway
├── netlify/
│   └── functions/
│       └── tutor.js                # Netlify AI tutor gateway
├── public/
│   └── icons/                      # PWA manifest icons
├── src/
│   ├── App.jsx                     # Main application shell
│   ├── components/
│   │   ├── MiniQuizCard.jsx        # Standalone embedded quiz component
│   │   ├── VisualCard.jsx          # Visual component registry and renderers
│   │   └── VisualCard.test.js      # Regression tests for blood compatibility rules
│   ├── hooks/
│   │   ├── useFlipbook.js          # Pagination, theme, quiz, and simulator state
│   │   └── useTutor.js             # Tutor AI state, endpoint validation, timeout, fallback
│   ├── index.css                   # Tailwind entry and app-level styling
│   ├── main.jsx                    # React entry point
│   ├── pages-data.js               # Flipbook learning content
│   ├── tutor/
│   │   ├── tutorPolicy.js          # Shared AI tutor policy and prompt construction
│   │   └── tutorResponse.js        # Shared AI tutor response parsing/fallback helpers
│   └── utils/
│       └── bloodLogic.js           # Shared blood type maps and typing patterns
├── tests/
│   └── tutor-policy.test.js        # YMYL and gateway policy regression tests
├── LICENSE                         # MIT code license with content-license notice
├── netlify.toml                    # Netlify build and API redirect configuration
├── package.json                    # Scripts and dependency manifest
├── tailwind.config.js              # Semantic theme tokens and animations
└── vite.config.js                  # Vite React configuration
```

## Getting Started

Prerequisite: Node.js 20.x or newer is recommended. The CI pipeline uses Node.js 20.x.

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the Vite URL shown in the terminal, usually:

```text
http://localhost:5173
```

Build for production:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

The production build also generates PWA assets, including:

```text
dist/manifest.webmanifest
dist/sw.js
dist/registerSW.js
```

The manifest is configured with the app name `Flipbook Golongan Darah AI`, standalone display mode, theme color `#b91f2f`, and an SVG icon path under `/icons/`.

The PWA icon is a solid SVG mark in `public/icons/icon.svg`, and `index.html` also exposes it through favicon, Apple touch icon, and Safari mask icon tags.

## Student Onboarding

The app opens with a lightweight state-driven cover page that introduces the module, feature set, and learning level before rendering the main flipbook workspace. No router is used; clicking `Mulai Belajar` switches the local React state into the full reader interface.

Topic deep links are intentionally stateless. If the URL includes a supported `topic` query parameter, the app opens directly to the mapped page and immediately removes the query string from browser history to avoid reload state-locking.

## Quality Checks

Run the lint pipeline:

```bash
npm run lint
```

Run the verification suite:

```bash
npm run test
```

Current test coverage includes regression checks for the educational red-blood-cell transfusion compatibility model, including O- universal donor behavior, O- recipient restrictions, and AB+ recipient coverage. The tutor policy suite also verifies deterministic refusal/reframing for personal transfusion, pregnancy/Rh, emergency, lab-result diagnosis, and prompt-injection medical requests across both Netlify and Cloudflare gateways.

## Continuous Integration

GitHub Actions is configured in:

```text
.github/workflows/ci.yml
```

The pipeline runs on `push` and `pull_request` targeting `main`, using Node.js 20.x:

```text
npm ci
npm run lint
npm test
npm run build
```

## AI Tutor Modes

The flipbook works without AI. The Tutor AI panel is optional and supports three execution modes.

### Offline Fallback

If the app is opened without an endpoint, the tutor uses built-in offline learning responses. This keeps the flipbook usable in classrooms without model infrastructure.

### Contextual Tutor UI

The Tutor AI panel adapts its input label, placeholder, submit button text, and response labels to the latest quick action. Generated quiz and case prompts route the next submit action through the answer evaluator, so students can answer the generated task instead of accidentally regenerating it.

### Netlify Function

When deployed to Netlify, requests to:

```text
/api/tutor
```

are redirected to:

```text
/.netlify/functions/tutor
```

Required environment variable:

```text
HF_TOKEN=your_hugging_face_token
```

Recommended environment variables:

```text
GEMMA_MODEL=google/gemma-3-27b-it
ALLOWED_ORIGIN=https://your-site.netlify.app
```

Use `.env.example` as the reference template for deployment and local setup.

### Cloudflare Pages Function

When deployed to Cloudflare Pages, same-origin requests to:

```text
/api/tutor
```

are handled by:

```text
functions/api/tutor.js
```

Required Cloudflare Pages environment variable:

```text
HF_TOKEN=your_hugging_face_token
```

Recommended Cloudflare Pages environment variables:

```text
GEMMA_MODEL=google/gemma-3-27b-it
ALLOWED_ORIGIN=https://flipbook-goldar-ai.pages.dev
```

### Local Gemma Bridge

Run the local bridge:

```bash
ALLOWED_ORIGIN=http://localhost:5173 node local-gemma-server.mjs
```

Then set the Tutor AI endpoint in the app to:

```text
http://localhost:8787/api/tutor
```

Optional local model configuration:

```bash
ALLOWED_ORIGIN=http://localhost:5173 MODEL_ENDPOINT=http://localhost:11434/v1/chat/completions MODEL_NAME=gemma3 node local-gemma-server.mjs
```

The Tutor AI endpoint field is limited to the local development bridge route, such as `http://localhost:8787/api/tutor`. In production, leave the field empty so the app uses the same-origin `/api/tutor` gateway.

## API Security Model

The AI gateway intentionally avoids wildcard CORS. Both `netlify/functions/tutor.js` and `local-gemma-server.mjs` resolve the response origin with this policy:

- If `ALLOWED_ORIGIN` is set, only requests from that exact origin are accepted.
- If `ALLOWED_ORIGIN` is not set, the gateway fails closed with a configuration error.
- Origin mismatches return HTTP 403 with a JSON error.

The tutor gateway also applies learning-scope guardrails:

- Uses server-side page context from `src/pages-data.js`.
- Ignores client-provided action labels and maps allowed action strings to server-owned instructions.
- Applies a lightweight in-memory IP rate limit of 30 requests per rolling 1-minute window.
- Uses 8-second upstream request timeouts to avoid hung model provider calls.
- Restricts answers to ABO, Rh/RhD, antigens, antibodies, agglutination, blood typing simulation, simple RBC transfusion compatibility, and basic inheritance.
- Rejects unrelated chatbot-style prompts.
- Refuses medical diagnosis, treatment, emergency, pregnancy-management, or real transfusion decision support.
- Returns structured JSON for consistent UI rendering.

The core tutor policy is centralized in `src/tutor/tutorPolicy.js`, and response parsing/fallback handling is centralized in `src/tutor/tutorResponse.js`. Both cloud gateways import these modules so policy drift is easier to test and prevent.

The browser-side tutor hook also uses a 10-second request timeout and falls back to offline educational responses when a request fails or times out.

## PWA Notes

PWA support is provided by `vite-plugin-pwa` in `vite.config.js`.

Current manifest settings:

```text
name: Flipbook Golongan Darah AI
short_name: Goldar SMA
display: standalone
theme_color: #b91f2f
background_color: #fff7f7
```

The configured icon path is present in `public/icons/` and is mapped to both required manifest sizes:

```text
/icons/icon.svg
```

The SVG renders a solid `#b91f2f` background with a bold white `G`, avoiding transparent placeholder behavior on PWA install surfaces.

## License

The application code is released under the MIT License. The educational biology content located in `src/pages-data.js` is licensed under CC BY-NC-SA 4.0, as noted in `LICENSE`.

## Deployment

Cloudflare Pages settings:

```text
Project name: flipbook-goldar-ai
Production URL: https://flipbook-goldar-ai.pages.dev
Build command: npm run build
Build output directory: dist
Function route: /api/tutor
```

Required Cloudflare Pages environment variables for production and preview:

```text
HF_TOKEN=your_hugging_face_api_token_here
GEMMA_MODEL=google/gemma-3-27b-it
ALLOWED_ORIGIN=https://flipbook-goldar-ai.pages.dev
```

`HF_TOKEN` must be stored as a secret variable. Do not prefix these values with `VITE_`; they are server-side only and are consumed by `functions/api/tutor.js`.

Netlify settings:

```text
Build command: npm run build
Publish directory: dist
```

The included `netlify.toml` already defines:

```toml
[build]
  publish = "dist"
  command = "npm run build"

[[redirects]]
  from = "/api/tutor"
  to = "/.netlify/functions/tutor"
  status = 200
```

After deployment, set `ALLOWED_ORIGIN` to the final public site URL.

Recommended Netlify environment variables:

```text
HF_TOKEN=your_hugging_face_api_token_here
GEMMA_MODEL=google/gemma-3-27b-it
ALLOWED_ORIGIN=https://your-app-site.netlify.app
```

## Educational Safety

This project is an educational tool, not clinical software.

The transfusion model is simplified for red-blood-cell compatibility learning. Real transfusion decisions require laboratory testing, crossmatch procedures, clinical context, and qualified medical professionals. The Rh pregnancy material is included as a biology concept and must not be used as diagnosis or treatment guidance.

## Editing Learning Content

All flipbook page content lives in:

```text
src/pages-data.js
```

Each page can define:

```js
{
  title: "Page title",
  subtitle: "Page subtitle",
  visualType: "rbc",
  visualProps: { labels: ["A"], rh: true },
  content: "<p>Learning content</p>",
  remember: "Key concept for the reminder box",
  quiz: {
    question: "Question text",
    options: ["Option A", "Option B", "Option C"],
    correctIndex: 0
  }
}
```

Supported visual modes are implemented in `src/components/VisualCard.jsx`.

Shared blood type constants and maps live in:

```text
src/utils/bloodLogic.js
```

Keep transfusion compatibility and blood typing pattern edits in that utility so the UI and tests stay aligned.

## Scripts

```text
npm run dev       Start Vite development server
npm run build     Build production assets
npm run preview   Preview production build
npm run lint      Run ESLint
npm run test      Run Vitest
```

## License

This repository is intended for educational use, classroom demonstrations, school projects, and non-commercial teaching materials.
