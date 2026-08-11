import { z } from "zod";

// ─── Lead Profile ────────────────────────────────────────────────────────────

export const LeadProfileSchema = z.object({
  tipo: z.enum(["orcamento", "flash", "duvida", "indeciso"]).default("indeciso"),
  ideia: z.string().optional(),
  estilo: z.string().optional(),
  localCorpo: z.string().optional(),
  tamanho: z.string().optional(),
  faixaOrcamento: z.string().optional(),
  referenciaUrl: z.string().optional(),
  referenciaBase64: z.string().optional(),
  decalqueBase64: z.string().optional(),
  possuiTatuagem: z.boolean().optional(),
  coverUp: z.boolean().optional(),
  score: z.number().min(0).max(100).default(0),
});

export type LeadProfile = z.infer<typeof LeadProfileSchema>;

// ─── Active Micro-Card ───────────────────────────────────────────────────────

export type MicroCardType =
  | "none"
  | "vibe_quiz"
  | "visual_portfolio"
  | "ai_concept"
  | "body_anatomy"
  | "placement_studio"
  | "dimension_ruler"
  | "estimate_quote"
  | "anamnese_ticket";

// ─── Chat Messages ───────────────────────────────────────────────────────────

export type MessageRole = "user" | "assistant";
export type MessageType = "text" | "image" | "audio";

export interface ChatMessage {
  id: string;
  role: MessageRole;
  type: MessageType;
  content: string;
  imageUrl?: string;
  timestamp: Date;
}

// ─── AI Response ─────────────────────────────────────────────────────────────

export const AiResponseSchema = z.object({
  text: z.string(),
  audioUrl: z.string().optional(),
  activeCard: z.string().optional() as z.ZodType<MicroCardType | undefined>,
  profileUpdate: LeadProfileSchema.partial().optional(),
});

export type AiResponse = z.infer<typeof AiResponseSchema>;

// ─── Session State ───────────────────────────────────────────────────────────

export type SessionPhase = "onboarding" | "active" | "closing";

export interface SessionState {
  sessionId: string;
  phase: SessionPhase;
  profile: LeadProfile;
  activeCard: MicroCardType;
  messages: ChatMessage[];
  createdAt: Date;
}

// ─── API Payloads ─────────────────────────────────────────────────────────────

export const ChatRequestSchema = z.object({
  sessionId: z.string(),
  message: z.string().optional(),
  imageBase64: z.string().optional(),
  profileUpdate: LeadProfileSchema.partial().optional(),
});

export type ChatRequest = z.infer<typeof ChatRequestSchema>;

// ─── Score Calculator ─────────────────────────────────────────────────────────

export function calculateScore(profile: Partial<LeadProfile>): number {
  let score = 0;
  if (profile.ideia) score += 20;
  if (profile.estilo) score += 15;
  if (profile.localCorpo) score += 20;
  if (profile.tamanho) score += 20;
  if (profile.faixaOrcamento) score += 10;
  if (profile.referenciaUrl || profile.referenciaBase64) score += 10;
  if (profile.tipo && profile.tipo !== "indeciso") score += 5;
  return Math.min(score, 100);
}

// ─── Card Trigger Logic ──────────────────────────────────────────────────────

export function inferActiveCard(
  profile: Partial<LeadProfile>,
  aiSuggestion?: MicroCardType
): MicroCardType {
  if (aiSuggestion && aiSuggestion !== "none") return aiSuggestion;
  if (!profile.estilo && !profile.ideia) return "vibe_quiz";
  if (profile.ideia && !profile.estilo) return "visual_portfolio";
  if (profile.estilo && !profile.localCorpo) return "body_anatomy";
  if (profile.localCorpo && (profile.referenciaBase64 || profile.decalqueBase64)) return "placement_studio";
  if (profile.localCorpo && !profile.tamanho) return "dimension_ruler";
  if (profile.tamanho && !profile.faixaOrcamento) return "estimate_quote";
  if (profile.faixaOrcamento) return "anamnese_ticket";
  return "none";
}
