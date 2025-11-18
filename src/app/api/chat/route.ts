import { NextResponse } from "next/server";
import Groq from "groq-sdk";
import type { ChatCompletionMessageParam } from "groq-sdk/resources/chat/completions";

type IncomingMessage = {
  role: "user" | "assistant" | "system";
  content: string;
};

const DEFAULT_MODEL = process.env.GROQ_MODEL ?? "llama-3.1-8b-instant";

export async function POST(request: Request) {
  if (!process.env.GROQ_API_KEY) {
    return NextResponse.json(
      { error: "Missing GROQ_API_KEY. Add it to your .env.local file." },
      { status: 500 }
    );
  }

  try {
    const { messages = [], model }: { messages?: IncomingMessage[]; model?: string } =
      await request.json();

    if (!Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: "Please include at least one message." },
        { status: 400 }
      );
    }

    const trimmedMessages: ChatCompletionMessageParam[] = messages
      .slice(-10)
      .map((message) => ({
        role: message.role,
        content: message.content?.toString().slice(0, 2000) ?? "",
      }))
      .filter((message) => Boolean(message.content));

    const client = new Groq({
      apiKey: process.env.GROQ_API_KEY,
    });

    const completion = await client.chat.completions.create({
      model: model ?? DEFAULT_MODEL,
      temperature: 0.6,
      messages: [
        {
          role: "system",
          content:
            "You are Mini Groq, a concise, upbeat tutor. Explain clearly, use lists where helpful, and ask follow-up questions when useful.",
        },
        ...trimmedMessages,
      ],
    });

    const reply = completion.choices[0]?.message?.content?.trim();

    if (!reply) {
      return NextResponse.json(
        { error: "The model did not return a response." },
        { status: 502 }
      );
    }

    return NextResponse.json({ reply });
  } catch (error) {
    console.error("Chat API error", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unexpected server error. Please try again.",
      },
      { status: 500 }
    );
  }
}

