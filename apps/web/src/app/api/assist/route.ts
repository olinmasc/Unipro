import { NextResponse } from "next/server";
import { answerWithDeterministicEngine, type AssistResponse } from "@/lib/unipro-assist-engine";
import { buildServerSystemPrompt } from "@/lib/unipro-knowledge";

interface GeminiGenerateResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{ text?: string }>;
    };
  }>;
}

export async function POST(request: Request) {
  let rawMessage = "";

  try {
    const body = (await request.json()) as { message?: unknown };
    if (typeof body?.message === "string") {
      rawMessage = body.message.trim().slice(0, 500);
    }
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  if (!rawMessage) {
    return NextResponse.json(
      { error: "A message string is required." },
      { status: 400 }
    );
  }

  // Always compute grounded deterministic response for structured links/actions
  const baseline = answerWithDeterministicEngine(rawMessage);
  const apiKey = process.env.GEMINI_API_KEY?.trim();

  if (!apiKey) {
    return NextResponse.json({
      ...baseline,
      aiAvailable: false,
    });
  }

  // Optional free-tier Gemini phrasing strictly bounded to verified knowledge
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 7500);

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        signal: controller.signal,
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: buildServerSystemPrompt() }],
          },
          contents: [
            {
              role: "user",
              parts: [
                {
                  text: `Customer question: "${rawMessage}"\n\nVerified catalogue reference:\n${baseline.reply}${baseline.note ? `\nNote: ${baseline.note}` : ""}\n\nRewrite or answer cleanly using ONLY the verified facts above and in the system prompt. Never invent dimensions, standards confirmations, prices, stock, tolerances, or certifications.`,
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.2,
            maxOutputTokens: 280,
          },
        }),
      }
    );

    clearTimeout(timeout);

    if (!response.ok) {
      return NextResponse.json({
        ...baseline,
        aiAvailable: true,
      });
    }

    const payload = (await response.json()) as GeminiGenerateResponse;
    const text = payload.candidates?.[0]?.content?.parts
      ?.map((part) => part.text ?? "")
      .join("")
      .trim();

    if (!text) {
      return NextResponse.json({
        ...baseline,
        aiAvailable: true,
      });
    }

    const groundedReply: AssistResponse = {
      ...baseline,
      reply: text,
      mode: "gemini",
    };

    return NextResponse.json({
      ...groundedReply,
      aiAvailable: true,
    });
  } catch {
    return NextResponse.json({
      ...baseline,
      aiAvailable: true,
    });
  }
}
