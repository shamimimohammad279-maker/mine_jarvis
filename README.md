# JARVIS AI

A Persian-first, responsive AI chat workspace built with Next.js, TypeScript and Tailwind CSS. It supports any provider exposing an OpenAI-compatible `POST /chat/completions` endpoint.

## Features
- RTL Persian interface and responsive dark UI
- Multiple local chat threads
- Markdown and GitHub-flavored Markdown rendering
- Custom API base URL, model ID and API key
- Editable system prompt / assistant persona
- Server-side API proxy (the browser never calls the provider directly)
- No API key persistence: a key entered in Settings is held in page memory and sent only with each chat request

## Run locally
```bash
npm install
cp .env.example .env.local
npm run dev
```
Open http://localhost:3000.

You can either enter the provider base URL, model and API key in Settings, or set `AI_BASE_URL`, `AI_MODEL`, and `AI_API_KEY` in `.env.local`. Never commit `.env.local`.

## Deploy to Vercel
1. Push this folder to a new GitHub repository.
2. Import the repository at https://vercel.com/new.
3. Add `AI_BASE_URL`, `AI_MODEL`, and optionally `AI_API_KEY` as Vercel environment variables.
4. Deploy. The resulting Vercel URL is your public app link.

## GitHub
```bash
git init
git add .
git commit -m "Initial JARVIS AI app"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/jarvis-ai.git
git push -u origin main
```

## API compatibility
The provider must accept:
- `Authorization: Bearer <key>`
- `POST {baseUrl}/chat/completions`
- JSON body with `model`, `messages`, and `temperature`
- A response containing `choices[0].message.content`

## Security notes
- User-entered API keys are not stored in localStorage, cookies, or a database.
- The server validates the base URL and only allows HTTPS, except localhost for local development.
- For a public multi-user deployment, add authentication, per-user rate limiting, request quotas, abuse monitoring, and server-side encrypted secret storage before offering persistent API-key profiles.
- Do not expose a server API key in client-side environment variables (never use `NEXT_PUBLIC_` for secrets).

## Current scope
The starter includes a working text chat path and API configuration. Voice, file upload, web search, account login, cloud-synced chat history, streaming tokens, and image generation are planned extension points, not implemented features.
