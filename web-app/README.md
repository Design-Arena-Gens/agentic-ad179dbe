# Dual-Stage AI Writer (Web)

This directory contains the Next.js 14 application that powers the dual-stage solver → humanizer workflow.

## Environment Variables

At least one provider must be configured before the agent can run:

```
OPENAI_API_KEY=        # For OpenAI Chat Completions
HUGGINGFACE_API_KEY=   # For Hugging Face Inference API
```

Optional overrides:

```
OPENAI_SOLVER_MODEL=gpt-4o-mini
OPENAI_HUMANIZER_MODEL=gpt-4o-mini
HF_SOLVER_MODEL=meta-llama/Meta-Llama-3-8B-Instruct
HF_HUMANIZER_MODEL=meta-llama/Meta-Llama-3-8B-Instruct
```

## Scripts

```bash
npm run dev      # start dev server on http://localhost:3000
npm run build    # create production build
npm start        # run production server after a build
npm run lint     # lint the project
```

## API Contract

`POST /api/agent`

```json
{
  "question": "How do I build a Next.js landing page?",
  "provider": "auto"
}
```

### Response

```json
{
  "solver": "Structured solution...",
  "humanized": "Conversational rewrite...",
  "provider": "openai",
  "elapsedMs": 1420
}
```

## Development Notes

- When `provider` is `auto`, the API prefers OpenAI if both providers are available.
- The frontend animates the solver and humanizer sections independently to highlight each stage.
- Errors bubble up to the UI, so missing keys or quota issues are visible while testing.
