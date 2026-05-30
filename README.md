# Flipbook Goldar AI

Interactive biology flipbook for Indonesian high-school students learning human blood groups, ABO/Rh inheritance, antigen-antibody reactions, simplified red-blood-cell transfusion compatibility, and safe AI-assisted study.

The project is built as a Vite + React learning application with optional Gemma-powered tutoring through either a Netlify Function or a local OpenAI-compatible model bridge.

## Highlights

- 25 structured learning pages for SMA biology blood group material.
- Interactive ABO/Rh visuals, blood typing simulator, transfusion compatibility model, mini quizzes, and final review.
- Three-panel learning workspace: page index, flipbook reader, and optional AI tutor.
- Light/dark theme, keyboard navigation, print/PDF workflow, and responsive layout.
- Offline-safe tutor fallback when no API endpoint is configured.
- Hardened CORS gateway for cloud and local AI endpoints.
- Vitest regression coverage for transfusion compatibility expectations.
- ESLint configuration for deterministic quality checks in a React 18 + Vite environment.

## Tech Stack

- React 18
- Vite 5
- Tailwind CSS 3
- Netlify Functions
- Vitest
- ESLint 8 with React, React Hooks, and React Refresh plugins
- Optional Gemma/OpenAI-compatible chat endpoint

## Repository Structure

```text
.
├── local-gemma-server.mjs          # Local AI bridge for OpenAI-compatible runtimes
├── netlify/
│   └── functions/
│       └── tutor.js                # Netlify AI tutor gateway
├── src/
│   ├── App.jsx                     # Main application shell and state orchestration
│   ├── components/
│   │   ├── MiniQuizCard.jsx        # Standalone embedded quiz component
│   │   ├── VisualCard.jsx          # Standalone visual/simulator component
│   │   └── VisualCard.test.js      # Regression tests for blood compatibility rules
│   ├── index.css                   # Tailwind entry and app-level styling
│   ├── main.jsx                    # React entry point
│   └── pages-data.js               # Flipbook learning content
├── netlify.toml                    # Netlify build and API redirect configuration
├── package.json                    # Scripts and dependency manifest
└── vite.config.js                  # Vite React configuration
```

## Getting Started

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

## Quality Checks

Run the lint pipeline:

```bash
npm run lint
```

Run the verification suite:

```bash
npm run test
```

Current test coverage includes regression checks for the educational red-blood-cell transfusion compatibility model, including O- universal donor behavior, O- recipient restrictions, and AB+ recipient coverage.

## AI Tutor Modes

The flipbook works without AI. The Tutor AI panel is optional and supports three execution modes.

### Offline Fallback

If the app is opened without an endpoint, the tutor uses built-in offline learning responses. This keeps the flipbook usable in classrooms without model infrastructure.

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
GEMMA_MODEL=google/gemma-3-4b-it
ALLOWED_ORIGIN=https://your-site.netlify.app
```

### Local Gemma Bridge

Run the local bridge:

```bash
node local-gemma-server.mjs
```

Then set the Tutor AI endpoint in the app to:

```text
http://localhost:8787/api/tutor
```

Optional local model configuration:

```bash
MODEL_ENDPOINT=http://localhost:11434/v1/chat/completions MODEL_NAME=gemma3 node local-gemma-server.mjs
```

## API Security Model

The AI gateway intentionally avoids wildcard CORS. Both `netlify/functions/tutor.js` and `local-gemma-server.mjs` resolve the response origin with this policy:

- If `ALLOWED_ORIGIN` is set, only requests from that exact origin are accepted.
- If `ALLOWED_ORIGIN` is not set, the fallback origin is restricted to `http://localhost:5173`.
- Origin mismatches return HTTP 403 with a JSON error.

The tutor gateway also applies learning-scope guardrails:

- Uses server-side page context from `src/pages-data.js`.
- Restricts answers to ABO, Rh/RhD, antigens, antibodies, agglutination, blood typing simulation, simple RBC transfusion compatibility, and basic inheritance.
- Rejects unrelated chatbot-style prompts.
- Refuses medical diagnosis, treatment, emergency, pregnancy-management, or real transfusion decision support.
- Returns structured JSON for consistent UI rendering.

## Deployment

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
