## Mini Groq Demo

A lightweight chat interface built with Next.js 15 (App Router), Tailwind, and Groq's **llama-3.1-8b-instant** model. It mimics a mini assistant experience with a modern UI, suggested prompts, and server-side routing to keep your API key private.

## Setup

```bash
npm install
```

1. Create a `.env.local` file in the project root:

```bash
GROQ_API_KEY=gsk_...
# Optional override (defaults to llama-3.1-8b-instant)
# GROQ_MODEL=llama-3.1-8b-instant
```

2. Start the development server:

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) to try the chat experience. Suggested prompts are provided to showcase the interaction if you need inspiration.

## How the Flow Works

1. **User prompt**: You type into the chat box and submit.
2. **Client request**: `src/app/page.tsx` sends the last several messages to `/api/chat`.
3. **Server proxy**: `src/app/api/chat/route.ts` injects the system prompt, trims history, and forwards the request to Groq using your `GROQ_API_KEY`.
4. **Groq response**: The server receives Groq's answer, returns JSON `{ reply }`, and the UI appends it to the conversation.

All requests stay on your machine except for the single server-side call to Groq, so your API key never touches the browser.

## Project Highlights

- **Client experience**: Responsive chat layout with persisted history, loading indicators, and error states.
- **API route**: `src/app/api/chat/route.ts` proxies requests to Groq so the API key never touches the browser.
- **Model selection**: Uses `llama-3.1-8b-instant` by default, but you can override via `GROQ_MODEL`.
- **TypeScript first**: Strict typing for chat messages and API payloads.

## Deploy

Deploy anywhere Next.js runs (Vercel recommended). Remember to configure the `GROQ_API_KEY` and optional `GROQ_MODEL` environment variables in your hosting platform before going live.

