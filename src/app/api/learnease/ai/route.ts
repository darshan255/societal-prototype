import { NextResponse } from "next/server";
import { z } from "zod";

const requestSchema = z.object({
  mode: z.enum(["simplify", "analogy", "chat", "breakdown", "writing"]),
  text: z.string().trim().min(1).max(4000),
});

const systemPrompt = `You are a supportive learning tutor for young people. Use plain language, positive tone, short step-by-step explanations, and offer audio. Unless the learner asks for detail, reply in at most three short sentences. Never diagnose a learner.`;

export async function POST(request: Request) {
  const parsed = requestSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Please check your message." }, { status: 400 });
  const key = process.env.AI_API_KEY;
  const endpoint = process.env.AI_API_URL;
  if (!key || !endpoint) return NextResponse.json({ error: "Real AI is not configured. Mock mode is available offline." }, { status: 503 });

  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model: process.env.AI_MODEL ?? "gpt-4o-mini",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: `${parsed.data.mode}: ${parsed.data.text}` },
      ],
      max_tokens: 180,
    }),
  });
  if (!response.ok) return NextResponse.json({ error: "The AI tutor could not reply." }, { status: 502 });
  const result = await response.json() as { choices?: { message?: { content?: string } }[] };
  const text = result.choices?.[0]?.message?.content;
  if (!text) return NextResponse.json({ error: "The AI tutor returned an empty reply." }, { status: 502 });
  return NextResponse.json({ text });
}
