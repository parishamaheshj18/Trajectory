import Anthropic from "@anthropic-ai/sdk";
import OpenAI from "openai";
import { ANALYSIS_SCHEMA } from "./schema";
import { SYSTEM_PROMPT, buildUserText } from "./prompt";
import type { Analysis, Provider, UploadedDoc, UserContext } from "../types";

export const DEFAULT_MODELS: Record<Provider, string> = {
  anthropic: "claude-opus-4-8",
  openai: "gpt-5.1",
};

export interface RunOptions {
  provider: Provider;
  apiKey: string;
  model: string;
  docs: UploadedDoc[];
  ctx: UserContext;
  onProgress: (streamedChars: number) => void;
}

export async function runAnalysis(opts: RunOptions): Promise<Analysis> {
  const raw =
    opts.provider === "anthropic"
      ? await runAnthropic(opts)
      : await runOpenAI(opts);
  return JSON.parse(raw) as Analysis;
}

async function runAnthropic(opts: RunOptions): Promise<string> {
  // BYOK: the key lives in the browser and requests go straight to Anthropic.
  const client = new Anthropic({
    apiKey: opts.apiKey,
    dangerouslyAllowBrowser: true,
  });

  const content: Anthropic.ContentBlockParam[] = [
    ...opts.docs.map(
      (d): Anthropic.ContentBlockParam => ({
        type: "document",
        source: {
          type: "base64",
          media_type: "application/pdf",
          data: d.base64,
        },
        title: d.name,
      }),
    ),
    { type: "text", text: buildUserText(opts.ctx, opts.docs.length) },
  ];

  let streamed = 0;
  const stream = client.messages.stream({
    model: opts.model,
    max_tokens: 32000,
    thinking: { type: "adaptive" },
    system: SYSTEM_PROMPT,
    output_config: {
      format: {
        type: "json_schema",
        schema: ANALYSIS_SCHEMA as unknown as Record<string, unknown>,
      },
    },
    messages: [{ role: "user", content }],
  });

  stream.on("text", (delta) => {
    streamed += delta.length;
    opts.onProgress(streamed);
  });

  const message = await stream.finalMessage();
  if (message.stop_reason === "refusal") {
    throw new Error("The model declined to analyze these documents.");
  }
  if (message.stop_reason === "max_tokens") {
    throw new Error("The response was cut off (max_tokens). Try fewer documents.");
  }
  const text = message.content.find((b) => b.type === "text");
  if (!text || text.type !== "text") {
    throw new Error("No text content returned by the model.");
  }
  return text.text;
}

async function runOpenAI(opts: RunOptions): Promise<string> {
  const client = new OpenAI({
    apiKey: opts.apiKey,
    dangerouslyAllowBrowser: true,
  });

  const stream = await client.responses.create({
    model: opts.model,
    stream: true,
    input: [
      {
        role: "user",
        content: [
          ...opts.docs.map((d) => ({
            type: "input_file" as const,
            filename: d.name,
            file_data: `data:application/pdf;base64,${d.base64}`,
          })),
          {
            type: "input_text" as const,
            text: `${SYSTEM_PROMPT}\n\n${buildUserText(opts.ctx, opts.docs.length)}`,
          },
        ],
      },
    ],
    text: {
      format: {
        type: "json_schema",
        name: "trajectory_analysis",
        schema: ANALYSIS_SCHEMA as unknown as Record<string, unknown>,
        strict: true,
      },
    },
  });

  let out = "";
  for await (const event of stream) {
    if (event.type === "response.output_text.delta") {
      out += event.delta;
      opts.onProgress(out.length);
    } else if (event.type === "response.failed") {
      throw new Error(
        event.response.error?.message ?? "OpenAI request failed.",
      );
    }
  }
  if (!out) throw new Error("No text content returned by the model.");
  return out;
}

/** Human-readable message for common API failures. */
export function describeError(err: unknown): string {
  if (err instanceof Anthropic.AuthenticationError) {
    return "Anthropic rejected the API key. Check that it starts with sk-ant- and is active.";
  }
  if (err instanceof Anthropic.RateLimitError) {
    return "Anthropic rate limit hit — wait a minute and retry.";
  }
  if (err instanceof Anthropic.APIError) {
    return `Anthropic API error (${err.status}): ${err.message}`;
  }
  if (err instanceof OpenAI.AuthenticationError) {
    return "OpenAI rejected the API key. Check that it starts with sk- and is active.";
  }
  if (err instanceof OpenAI.RateLimitError) {
    return "OpenAI rate limit hit — wait a minute and retry.";
  }
  if (err instanceof OpenAI.APIError) {
    return `OpenAI API error (${err.status}): ${err.message}`;
  }
  if (err instanceof SyntaxError) {
    return "The model returned malformed JSON — please retry.";
  }
  return err instanceof Error ? err.message : String(err);
}
