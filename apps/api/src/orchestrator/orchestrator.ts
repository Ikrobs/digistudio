import type { ChatMessage, LeadProfile, MicroCardType } from "../../../../packages/shared/src/index.js";
import { calculateScore } from "../../../../packages/shared/src/index.js";

// ─── Dynamic Provider Import (Fallback Chain) ────────────────────────────────

async function getProvider() {
  const preferred = process.env.AI_PROVIDER ?? "gemini";
  const chain = preferred === "anthropic"
    ? ["anthropic", "gemini", "openai"]
    : preferred === "openai"
      ? ["openai", "gemini", "anthropic"]
      : ["gemini", "anthropic", "openai"];

  for (const provider of chain) {
    try {
      if (provider === "gemini" && process.env.GOOGLE_AI_API_KEY) {
        const mod = await import("./providers/gemini.js");
        return { provider: "gemini", mod };
      }
      if (provider === "anthropic" && process.env.ANTHROPIC_API_KEY) {
        const mod = await import("./providers/anthropic.js");
        return { provider: "anthropic", mod };
      }
    } catch { continue; }
  }
  throw new Error("Nenhum provedor de IA disponível. Verifique as chaves de API no .env");
}

// ─── Main Orchestrator: Analyze Image ────────────────────────────────────────

export async function analyzeImage(imageBase64: string): Promise<Record<string, unknown>> {
  const { provider, mod } = await getProvider();
  if (provider === "gemini") return (mod as typeof import("./providers/gemini.js")).analyzeImageGemini(imageBase64);
  if (provider === "anthropic") return (mod as typeof import("./providers/anthropic.js")).analyzeImageAnthropic(imageBase64);
  return {};
}

// ─── Main Orchestrator: Generate Stencil ─────────────────────────────────────

export async function generateStencil(imageBase64: string): Promise<string> {
  try {
    const { provider, mod } = await getProvider();
    if (provider === "gemini") {
      return (mod as typeof import("./providers/gemini.js")).generateStencilGemini(imageBase64);
    }
    return imageBase64; // Fallback: retorna a imagem original
  } catch {
    return imageBase64;
  }
}

// ─── Main Orchestrator: Chat ──────────────────────────────────────────────────

export async function orchestrateChat(
  history: ChatMessage[],
  profile: Partial<LeadProfile>
): Promise<{
  text: string;
  card?: MicroCardType;
  profileUpdate?: Partial<LeadProfile>;
  newScore: number;
}> {
  const { provider, mod } = await getProvider();

  let result: { text: string; card?: MicroCardType; profileUpdate?: Partial<LeadProfile> };

  if (provider === "gemini") {
    result = await (mod as typeof import("./providers/gemini.js")).chatGemini(history, profile);
  } else {
    result = await (mod as typeof import("./providers/anthropic.js")).chatAnthropic(history, profile);
  }

  const merged = { ...profile, ...result.profileUpdate };
  const newScore = calculateScore(merged);

  return { ...result, newScore };
}
