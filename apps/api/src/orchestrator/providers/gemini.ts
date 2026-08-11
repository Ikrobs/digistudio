import { GoogleGenAI } from "@google/genai";
import {
  SYSTEM_PROMPT,
  IMAGE_ANALYSIS_PROMPT,
  buildExtractionPrompt,
  buildCardTriggerPrompt,
} from "../prompts.js";
import type { ChatMessage, LeadProfile, MicroCardType } from "../../../../../packages/shared/src/index.js";

const genai = new GoogleGenAI({ apiKey: process.env.GOOGLE_AI_API_KEY ?? "" });

const VISION_MODEL = "gemini-2.0-flash";
const CHAT_MODEL = "gemini-2.0-flash";

// ─── Analyse Image ───────────────────────────────────────────────────────────

export async function analyzeImageGemini(imageBase64: string): Promise<Record<string, unknown>> {
  const model = genai.models;
  const response = await model.generateContent({
    model: VISION_MODEL,
    contents: [
      {
        role: "user",
        parts: [
          { text: IMAGE_ANALYSIS_PROMPT },
          { inlineData: { mimeType: "image/jpeg", data: imageBase64 } },
        ],
      },
    ],
  });

  const text = response.candidates?.[0]?.content?.parts?.[0]?.text ?? "{}";
  try {
    const clean = text.replace(/```json?\n?/g, "").replace(/```/g, "").trim();
    return JSON.parse(clean);
  } catch {
    return {};
  }
}

// ─── Generate Stencil (remove background) ───────────────────────────────────

export async function generateStencilGemini(imageBase64: string): Promise<string> {
  const model = genai.models;
  const response = await model.generateContent({
    model: VISION_MODEL,
    contents: [
      {
        role: "user",
        parts: [
          {
            text: `Converta este desenho de tatuagem em um stencil de traço limpo, com fundo transparente (PNG). 
Mantenha apenas os contornos e elementos essenciais do desenho em preto, removendo cores e fundo.
Retorne a imagem como base64 PNG.`,
          },
          { inlineData: { mimeType: "image/jpeg", data: imageBase64 } },
        ],
      },
    ],
    generationConfig: {
      responseModalities: ["image", "text"],
    } as unknown as Record<string, unknown>,
  });

  const part = response.candidates?.[0]?.content?.parts?.find(
    (p: Record<string, unknown>) => p.inlineData
  ) as { inlineData: { data: string } } | undefined;

  return part?.inlineData?.data ?? imageBase64;
}

// ─── Chat Response ───────────────────────────────────────────────────────────

export async function chatGemini(
  history: ChatMessage[],
  profile: Partial<LeadProfile>
): Promise<{ text: string; card?: MicroCardType; profileUpdate?: Partial<LeadProfile> }> {
  const model = genai.models;

  const contents = history.map((m) => ({
    role: m.role === "user" ? "user" : "model",
    parts: [{ text: m.content }],
  }));

  // Passo 1: Gerar resposta conversacional
  const chatResponse = await model.generateContent({
    model: CHAT_MODEL,
    systemInstruction: SYSTEM_PROMPT,
    contents,
    generationConfig: { maxOutputTokens: 400, temperature: 0.7 },
  });

  const text = chatResponse.candidates?.[0]?.content?.parts?.[0]?.text ?? "";

  // Passo 2: Extrair dados do lead da última mensagem do usuário
  const lastUserMsg = history.filter((m) => m.role === "user").at(-1)?.content ?? "";
  let profileUpdate: Partial<LeadProfile> = {};

  if (lastUserMsg) {
    try {
      const extractResponse = await model.generateContent({
        model: CHAT_MODEL,
        systemInstruction: buildExtractionPrompt(profile),
        contents: [{ role: "user", parts: [{ text: lastUserMsg }] }],
        generationConfig: { maxOutputTokens: 200, temperature: 0 },
      });
      const extractText = extractResponse.candidates?.[0]?.content?.parts?.[0]?.text ?? "{}";
      const clean = extractText.replace(/```json?\n?/g, "").replace(/```/g, "").trim();
      profileUpdate = JSON.parse(clean);
    } catch { /* silent fail */ }
  }

  // Passo 3: Inferir o card ativo
  let card: MicroCardType = "none";
  try {
    const merged = { ...profile, ...profileUpdate };
    const cardResponse = await model.generateContent({
      model: CHAT_MODEL,
      systemInstruction: buildCardTriggerPrompt(merged),
      contents: [{ role: "user", parts: [{ text: lastUserMsg }] }],
      generationConfig: { maxOutputTokens: 50, temperature: 0 },
    });
    const cardText = (cardResponse.candidates?.[0]?.content?.parts?.[0]?.text ?? "none").trim() as MicroCardType;
    card = cardText;
  } catch { /* silent fail */ }

  return { text, card, profileUpdate };
}
