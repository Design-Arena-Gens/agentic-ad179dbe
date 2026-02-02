# Dual-Stage AI Writer

This project delivers a web UI for a two-step language agent: first a solver model produces a precise answer, then a humanizer rewrites it with a natural tone. The implementation targets Vercel deployment and lives inside the `web-app` directory as a Next.js 14 App Router project with Tailwind CSS.

## Requirements

- Node.js 18+
- npm 9+
- At least one of:
  - `OPENAI_API_KEY`
  - `HUGGINGFACE_API_KEY`

Optional environment variables allow you to override default models:

```
OPENAI_SOLVER_MODEL=                   # default: gpt-4o-mini
OPENAI_HUMANIZER_MODEL=               # default: OPENAI_SOLVER_MODEL
HF_SOLVER_MODEL=                      # default: meta-llama/Meta-Llama-3-8B-Instruct
HF_HUMANIZER_MODEL=                   # default: HF_SOLVER_MODEL
```

## Local Development

```bash
cd web-app
npm install
npm run dev
```

The development server runs at `http://localhost:3000`.

## Production Build

```bash
cd web-app
npm run build
npm start
```

## API Overview

The UI calls `POST /api/agent` with a JSON payload:

```json
{
  "question": "string",
  "provider": "auto | openai | huggingface"
}
```

The response contains the solver and humanized outputs plus timing information.

## Deployment

1. Ensure the environment variables above are configured in your deployment platform.
2. Build and test locally with `npm run build`.
3. Deploy to Vercel with:
   ```bash
   vercel deploy --prod --yes --token $VERCEL_TOKEN --name agentic-ad179dbe
   ```
4. Verify the deployment once DNS propagates:
   ```bash
   curl https://agentic-ad179dbe.vercel.app
   ```

## Repository Structure

```
.
├── README.md
└── web-app/
    ├── app/
    │   ├── api/agent/route.ts
    │   ├── layout.tsx
    │   └── page.tsx
    ├── package.json
    ├── tailwind.config.ts
    └── ...
```
