import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import { HfInference } from "@huggingface/inference";
import { z } from "zod";

const bodySchema = z.object({
  question: z.string().min(3),
  provider: z.enum(["auto", "openai", "huggingface"]).default("auto"),
});

const DEFAULT_SOLVER_PROMPT =
  "حل کن این سؤال رو به طور دقیق و مرحله‌به‌مرحله: ";

const HUMANIZER_PROMPT_TEMPLATE = `این متن رو به سبک کاملاً انسانی بازنویسی کن. طبیعی بنویس، مثل اینکه یه آدم معمولی حرف می‌زنه — با کمی محاوره، احساسات، شاید یه اشتباه کوچک گرامری، اما واضح و کامل. متن اصلی:`;

function getOpenAIClient() {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;
  return new OpenAI({ apiKey });
}

function getHuggingFaceClient() {
  const apiKey = process.env.HUGGINGFACE_API_KEY;
  if (!apiKey) return null;
  return new HfInference(apiKey);
}

async function runOpenAiPipeline(question: string) {
  const client = getOpenAIClient();
  if (!client) {
    throw new Error(
      "OPENAI_API_KEY is not set. Please configure it in your environment.",
    );
  }

  const solverModel = process.env.OPENAI_SOLVER_MODEL ?? "gpt-4o-mini";
  const humanizerModel =
    process.env.OPENAI_HUMANIZER_MODEL ?? process.env.OPENAI_SOLVER_MODEL ?? solverModel;

  const solverCompletion = await client.chat.completions.create({
    model: solverModel,
    temperature: 0.2,
    messages: [
      {
        role: "system",
        content:
          "You are a meticulous problem solver. Break problems down and produce accurate, reference-friendly solutions.",
      },
      { role: "user", content: `${DEFAULT_SOLVER_PROMPT}${question}` },
    ],
  });

  const solverText =
    solverCompletion.choices[0].message?.content?.trim() ??
    "No response generated.";

  const humanizerCompletion = await client.chat.completions.create({
    model: humanizerModel,
    temperature: 0.7,
    messages: [
      {
        role: "system",
        content:
          "You are a helpful editor who rewrites text so it feels naturally human, warm, and conversational while staying accurate.",
      },
      {
        role: "user",
        content: `${HUMANIZER_PROMPT_TEMPLATE} ${solverText}`,
      },
    ],
  });

  const humanizedText =
    humanizerCompletion.choices[0].message?.content?.trim() ??
    "No humanized response generated.";

  return { solverText, humanizedText };
}

async function runHuggingFacePipeline(question: string) {
  const client = getHuggingFaceClient();
  if (!client) {
    throw new Error(
      "HUGGINGFACE_API_KEY is not set. Please configure it in your environment.",
    );
  }

  const solverModel =
    process.env.HF_SOLVER_MODEL ?? "meta-llama/Meta-Llama-3-8B-Instruct";
  const humanizerModel =
    process.env.HF_HUMANIZER_MODEL ??
    process.env.HF_SOLVER_MODEL ??
    "meta-llama/Meta-Llama-3-8B-Instruct";

  const solverResult = await client.textGeneration({
    model: solverModel,
    inputs: `${DEFAULT_SOLVER_PROMPT}${question}\n\nپاسخ:`,
    parameters: {
      max_new_tokens: 512,
      temperature: 0.2,
      return_full_text: false,
    },
  });

  const solverText = solverResult.generated_text?.trim() ?? "No response generated.";

  const humanizerResult = await client.textGeneration({
    model: humanizerModel,
    inputs: `${HUMANIZER_PROMPT_TEMPLATE} ${solverText}`,
    parameters: {
      max_new_tokens: 300,
      temperature: 0.8,
      return_full_text: false,
    },
  });

  const humanizedText =
    humanizerResult.generated_text?.trim() ?? "No humanized response generated.";

  return { solverText, humanizedText };
}

export async function POST(request: NextRequest) {
  try {
    const parsed = bodySchema.parse(await request.json());
    const availableOpenAi = Boolean(process.env.OPENAI_API_KEY);
    const availableHf = Boolean(process.env.HUGGINGFACE_API_KEY);

    const provider =
      parsed.provider === "auto"
        ? availableOpenAi
          ? "openai"
          : availableHf
          ? "huggingface"
          : "none"
        : parsed.provider;

    if (provider === "none") {
      return NextResponse.json(
        {
          error:
            "No provider available. Please set OPENAI_API_KEY or HUGGINGFACE_API_KEY.",
        },
        { status: 400 },
      );
    }

    const startedAt = Date.now();

    const { solverText, humanizedText } =
      provider === "openai"
        ? await runOpenAiPipeline(parsed.question)
        : await runHuggingFacePipeline(parsed.question);

    const elapsedMs = Date.now() - startedAt;

    return NextResponse.json({
      solver: solverText,
      humanized: humanizedText,
      provider,
      elapsedMs,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues[0]?.message }, { status: 400 });
    }

    console.error("[Agent API]", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unexpected error while running the agent.",
      },
      { status: 500 },
    );
  }
}
