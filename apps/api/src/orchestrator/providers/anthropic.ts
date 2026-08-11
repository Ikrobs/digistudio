import Anthropic from "@anthropic-ai/sdk";
import {
  SYSTEM_PROMPT,
  IMAGE_ANALYSIS_PROMPT,
  buildExtractionPrompt,
  buildCardTriggerPrompt,
} from "../prompts.js";
import type { ChatMessage, LeadProfile, MicroCardType } from "../../../../../packages/shared/src/index.js";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY ?? "" });

// ─── Analyse Image ───────────────────────────────────────────────────────────

export async function analyzeImageAnthropic(imageBase64: string): Promise<Record<string, unknown>> {
  const response = await client.messages.create({
    model: "claude-haiku-4-5-20251001",
    max_tokens: 500,
    messages: [
      {
        role: "user",
        content: [
          { type: "text", text: IMAGE_ANALYSIS_PROMPT },
          { type: "image", source: { type: "base64", media_type: "image/jpeg", data: imageBase64 } },
        ],
      },
    ],
  });

  const text = response.content[0].type === "text" ? response.content[0].text : "{}";
  try {
    const clean = text.replace(/```json?\n?/g, "").replace(/```/g, "").trim();
    return JSON.parse(clean);
  } catch {
    return {};
  }
}

// ─── Chat Response ───────────────────────────────────────────────────────────

export async function chatAnthropic(
  history: ChatMessage[],
  profile: Partial<LeadProfile>
): Promise<{ text: string; card?: MicroCardType; profileUpdate?: Partial<LeadProfile> }> {
  const messages = history.map((m) => ({
    role: m.role as "user" | "assistant",
    content: m.content,
  }));

  // Passo 1: Resposta conversacional
  const chatResp = await client.messages.create({
    model: "claude-sonnet-4-5",
    max_tokens: 400,
    system: SYSTEM_PROMPT,
    messages,
  });

  const text = chatResp.content[0].type === "text" ? chatResp.content[0].text : "";

  // Passo 2: Extração de slots
  const lastUserMsg = history.filter((m) => m.role === "user").at(-1)?.content ?? "";
  let profileUpdate: Partial<LeadProfile> = {};

  if (lastUserMsg) {
    try {
      const extractResp = await client.messages.create({
        model: "claude-haiku-4-5-20251001",
        max_tokens: 200,
        system: buildExtractionPrompt(profile),
        messages: [{ role: "user", content: lastUserMsg }],
      });
      const extractText = extractResp.content[0].type === "text" ? extractResp.content[0].text : "{}";
      const clean = extractText.replace(/```json?\n?/g, "").replace(/```/g, "").trim();
      profileUpdate = JSON.parse(clean);
    } catch { /* silent fail */ }
  }

  // Passo 3: Card ativo
  let card: MicroCardType = "none";
  try {
    const merged = { ...profile, ...profileUpdate };
    const cardResp = await client.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 50,
      system: buildCardTriggerPrompt(merged),
      messages: [{ role: "user", content: lastUserMsg }],
    });
    card = (cardResp.content[0].type === "text" ? cardResp.content[0].text : "none").trim() as MicroCardType;
  } catch { /* silent fail */ }

  return { text, card, profileUpdate };
}
