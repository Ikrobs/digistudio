import OpenAI from "openai";
import { EXTRACTION_SYSTEM_PROMPT, CONVERSATION_SYSTEM_PROMPT } from "../prompts.js";
import { camposFaltantes, type LeadProfile } from "../../types/lead.js";
import type { LLMProvider, HistoryTurn, ImageInput, GenerateReplyResult } from "./types.js";

function getClient(): OpenAI {
  const apiKey =
    process.env.GROQ_API_KEY ||
    process.env.OPENAI_API_KEY ||
    "dummy_key";

  const baseURL = process.env.GROQ_BASE_URL || "https://api.groq.com/openai/v1";

  return new OpenAI({
    apiKey,
    baseURL,
  });
}

function getModel(hasImage: boolean = false): string {
  if (hasImage) {
    return (
      process.env.GROQ_VISION_MODEL ||
      process.env.GROQ_MODEL ||
      "qwen-2.5-32b"
    );
  }
  return process.env.GROQ_MODEL || "qwen-2.5-32b";
}

const updateLeadProfileFunction: OpenAI.Chat.Completions.ChatCompletionTool = {
  type: "function",
  function: {
    name: "update_lead_profile",
    description:
      "Atualiza o perfil estruturado do lead com informações extraídas da " +
      "mensagem do cliente. Preencha apenas os campos mencionados.",
    parameters: {
      type: "object",
      properties: {
        nome: { type: "string" },
        endereco: { type: "string" },
        ideia: { type: "string" },
        localCorpo: { type: "string" },
        tamanho: { type: "string" },
        estilo: { type: "string" },
        faixaOrcamento: { type: "string" },
      },
    },
  },
};

const suggestQuickOptionsFunction: OpenAI.Chat.Completions.ChatCompletionTool = {
  type: "function",
  function: {
    name: "suggest_quick_options",
    description:
      "Sugira de 2 a 5 opções curtas de resposta quando a pergunta feita " +
      "comportar um conjunto pequeno de respostas prováveis.",
    parameters: {
      type: "object",
      properties: {
        opcoes: { type: "array", items: { type: "string" } },
      },
      required: ["opcoes"],
    },
  },
};

export class OpenAICompatibleProvider implements LLMProvider {
  async extractLeadProfile(
    lastUserMessage: string,
    currentProfile: LeadProfile,
    image?: ImageInput
  ): Promise<LeadProfile> {
    try {
      const userContent: OpenAI.Chat.Completions.ChatCompletionContentPart[] = [];
      if (image) {
        userContent.push({
          type: "image_url",
          image_url: { url: `data:${image.mediaType};base64,${image.base64}` },
        });
      }
      userContent.push({
        type: "text",
        text:
          `Perfil atual do lead: ${JSON.stringify(currentProfile)}\n\n` +
          `Mensagem do cliente: "${lastUserMessage}"`,
      });

      const model = getModel(Boolean(image));
      const response = await getClient().chat.completions.create({
        model,
        messages: [
          { role: "system", content: EXTRACTION_SYSTEM_PROMPT },
          { role: "user", content: userContent },
        ],
        tools: [updateLeadProfileFunction],
        tool_choice: "auto",
      });

      const toolCall = response.choices[0]?.message?.tool_calls?.[0] as any;
      if (toolCall && toolCall.function?.name === "update_lead_profile") {
        const extracted: Partial<LeadProfile> = JSON.parse(toolCall.function.arguments);
        return {
          ...currentProfile,
          ...Object.fromEntries(
            Object.entries(extracted).filter(([, v]) => v !== undefined && v !== "")
          ),
        };
      }

      // Fallback para modelos de visão sem suporte a tool_calls (ex: Qwen/Vision)
      const content = response.choices[0]?.message?.content;
      if (content) {
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const extracted = JSON.parse(jsonMatch[0]);
          return {
            ...currentProfile,
            ...Object.fromEntries(
              Object.entries(extracted).filter(([, v]) => v !== undefined && v !== "")
            ),
          };
        }
      }

      return currentProfile;
    } catch (err) {
      console.warn("[OpenAICompatibleProvider] Erro ao extrair perfil do lead:", err);
      return currentProfile;
    }
  }

  async generateReply(history: HistoryTurn[], profile: LeadProfile): Promise<GenerateReplyResult> {
    const faltando = camposFaltantes(profile);
    const contextBlock =
      `[CONTEXTO INTERNO — não mostrar ao cliente]\n` +
      `lead_profile atual: ${JSON.stringify(profile)}\n` +
      `camposFaltantes: ${JSON.stringify(faltando)}\n` +
      `[FIM DO CONTEXTO]`;

    try {
      const model = getModel();
      const response = await getClient().chat.completions.create({
        model,
        messages: [
          { role: "system", content: CONVERSATION_SYSTEM_PROMPT },
          ...history.map((turn) => ({ role: turn.role, content: turn.content })),
          { role: "user", content: contextBlock },
        ],
        tools: [suggestQuickOptionsFunction],
        tool_choice: "auto",
      });

      const message = response.choices[0]?.message;

      if (!message?.content && !message?.tool_calls?.length) {
        console.warn(
          "[OpenAICompatibleProvider] Resposta sem texto e sem tool_calls. Modelo:",
          model,
          "Resposta bruta:",
          JSON.stringify(response, null, 2)
        );
      }

      let quickOptions: string[] = [];
      const toolCall = message?.tool_calls?.find((t: any) => t.function?.name === "suggest_quick_options") as any;
      if (toolCall) {
        try {
          const parsed = JSON.parse(toolCall.function.arguments);
          if (Array.isArray(parsed.opcoes)) quickOptions = parsed.opcoes;
        } catch {
          // opções rápidas são um bônus, não crítico — ignora silenciosamente
        }
      }

      const reply =
        message?.content ||
        (quickOptions.length > 0
          ? "Show, só mais um detalhe:"
          : "Como posso te ajudar a dar andamento ao seu projeto de tatuagem?");

      return { reply, quickOptions };
    } catch (err) {
      console.error("[GroqProvider] Erro no atendimento via Groq AI (generateReply):", err);
      return {
        reply: "Desculpa, tive um problema de comunicação com a IA. Pode repetir por gentileza?",
        quickOptions: [],
      };
    }
  }
}

