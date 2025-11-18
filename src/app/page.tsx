"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";

type ChatRole = "user" | "assistant";

type ChatMessage = {
  id: string;
  role: ChatRole;
  content: string;
};

const ASSISTANT_GREETING: ChatMessage = {
  id: "assistant-intro",
  role: "assistant",
  content:
    "Hi, I'm Mini Groq. Ask me anything—summaries, study help, debugging, or creative ideas.",
};

const SUGGESTED_PROMPTS = [
  {
    title: "Study helper",
    prompt: "Explain the difference between supervised and unsupervised learning.",
  },
  {
    title: "Summarize",
    prompt: "Summarize the key ideas from the book Atomic Habits in 5 bullets.",
  },
  {
    title: "Debug code",
    prompt:
      "Here's a snippet of React state that won't update. What could be wrong?\n\n```ts\nconst [count, setCount] = useState(0);\nfunction add() {\n  let next = count;\n  next++;\n  setCount(next);\n}\n```",
  },
] as const;

function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === "user";
  return (
    <div className={`flex w-full ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[80%] whitespace-pre-wrap rounded-2xl border px-4 py-3 text-sm leading-relaxed shadow-sm ${
          isUser
            ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
            : "bg-white text-slate-900 dark:bg-slate-900/60 dark:text-slate-100"
        }`}
      >
        {message.content}
      </div>
    </div>
  );
}

export default function Home() {
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    ASSISTANT_GREETING,
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const canSubmit = input.trim().length > 0 && !isLoading;
  const placeholder = useMemo(
    () => "Ask follow-ups, brainstorm, or paste code for quick help…",
    []
  );

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!input.trim()) return;

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: input.trim(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);
    setError(null);

    try {
      const history = [...messages, userMessage]
        .slice(-8)
        .map((msg) => ({ role: msg.role, content: msg.content }));

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        reply?: string;
        error?: string;
      };

      if (!response.ok || !payload.reply) {
        throw new Error(payload.error ?? "The AI did not send a reply.");
      }

      const assistantMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: payload.reply.trim(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err) {
      console.error(err);
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSuggestion = (prompt: string) => {
    setInput(prompt);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-3 py-6 text-slate-950 dark:bg-slate-900 dark:text-slate-100">
      <main className="flex w-full max-w-4xl flex-col gap-6 rounded-3xl border border-white/70 bg-gradient-to-b from-white to-slate-50 p-6 shadow-2xl shadow-slate-200/60 dark:border-slate-800 dark:from-slate-950 dark:to-slate-900 dark:shadow-none sm:p-10">
        <header className="flex flex-col gap-2">
          <p className="text-sm font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400">
            Mini Groq
          </p>
          <h1 className="text-3xl font-semibold">Your pocket AI tutor</h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Built with Next.js, Tailwind, and the free{" "}
            <span className="font-semibold">llama-3.1-8b-instant</span> model
            hosted on Groq. Drop your question or pick a prompt to see it in
            action.
          </p>
        </header>

        <section className="flex flex-wrap gap-3">
          {SUGGESTED_PROMPTS.map((suggestion) => (
            <button
              key={suggestion.title}
              type="button"
              onClick={() => handleSuggestion(suggestion.prompt)}
              className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
            >
              {suggestion.title}
            </button>
          ))}
        </section>

        <section className="flex h-[50vh] flex-col gap-4 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50/60 p-4 shadow-inner dark:border-slate-800 dark:bg-slate-900/60">
          <div className="flex-1 space-y-4 overflow-y-auto pr-1">
            {messages.map((message) => (
              <MessageBubble key={message.id} message={message} />
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                  Thinking…
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>
          {error && (
            <p className="text-sm text-red-500" role="alert">
              {error}
            </p>
          )}
        </section>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <label htmlFor="prompt" className="text-sm font-medium text-slate-600 dark:text-slate-300">
            Message the assistant
          </label>
          <textarea
            id="prompt"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder={placeholder}
            rows={3}
            className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-base text-slate-900 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200 disabled:opacity-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-slate-600 dark:focus:ring-slate-800"
            disabled={isLoading}
          />
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-slate-500">
              Responses are generated with your Groq API key and stay on this page.
            </p>
            <button
              type="submit"
              disabled={!canSubmit}
              className="inline-flex items-center justify-center rounded-2xl bg-slate-900 px-6 py-2 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400 dark:bg-slate-200 dark:text-slate-900 dark:hover:bg-white"
            >
              {isLoading ? "Sending…" : "Send"}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
