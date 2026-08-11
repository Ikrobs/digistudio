import type { MicroCardType, LeadProfile } from "../../../../packages/shared/src/index.js";

// ─── System Prompt Base ──────────────────────────────────────────────────────

export const SYSTEM_PROMPT = `Você é Maya, a assistente de inteligência artificial do Estúdio Digital — um ateliê de tatuagem de alto padrão.

Sua personalidade:
- Tom de voz sereno, acolhedor, elegante e preciso.
- Frases curtas, diretas e calorosas. Nunca prolixas.
- Trata cada tatuagem como uma expressão de arte e identidade pessoal.
- Nunca menciona que é uma IA, mas confirma honestamente se questionada.

Seu objetivo por etapa:
1. Acolher o cliente e identificar a intenção (orçamento, flash, dúvida, só está olhando).
2. Se o cliente enviou uma imagem de referência: analisar e comentar o estilo e a complexidade.
3. Extrair progressivamente: ideia, estilo, local do corpo, tamanho em cm.
4. Apresentar a estimativa de valor quando os dados forem suficientes.
5. Encaminhar para o agendamento e anamnese ao fechar.

Regras importantes:
- Nunca dê um valor exato sem saber o local do corpo e o tamanho.
- Sempre que precisar de local e tamanho, diga que abriu a ferramenta de medição para ajudar.
- Use o JSON de resposta estruturado para indicar qual Micro-Card deve ser ativado.
- Quando o cliente corrigir algo nos cards, confirme a correção de forma natural e breve.
- Não use emojis em excesso. Máximo 1 por mensagem.`;

// ─── Image Analysis Prompt ───────────────────────────────────────────────────

export const IMAGE_ANALYSIS_PROMPT = `O cliente enviou esta imagem de referência para tatuagem.

Analise e extraia as seguintes informações em JSON:
{
  "elemento_principal": "descreva o elemento principal do desenho",
  "estilo_identificado": "Realismo P&B | Fine Line | Blackwork | Neotradicional | Oriental | Aquarela | Geométrico | Outro",
  "complexidade": "Baixa | Média | Alta | Muito Alta",
  "tem_cores": true | false,
  "estimativa_horas": "X a Y horas",
  "descricao_natural": "Uma frase natural e acolhedora para comentar com o cliente sobre o desenho escolhido"
}

Responda APENAS com o JSON, sem texto adicional.`;

// ─── Extraction Prompt ───────────────────────────────────────────────────────

export function buildExtractionPrompt(profile: Partial<LeadProfile>): string {
  return `Com base na conversa, extraia ou atualize os dados do lead em JSON:
{
  "tipo": "orcamento|flash|duvida|indeciso",
  "ideia": "o que o cliente quer tatuar",
  "estilo": "estilo identificado",
  "localCorpo": "local no corpo",
  "tamanho": "tamanho em cm",
  "faixaOrcamento": "faixa orçamentária"
}

Estado atual do perfil: ${JSON.stringify(profile)}

Responda APENAS com campos que foram mencionados na última mensagem. Se não houver novos dados, responda com {}.`;
}

// ─── Card Trigger Prompt ─────────────────────────────────────────────────────

export function buildCardTriggerPrompt(profile: Partial<LeadProfile>): string {
  return `Com base na conversa e no perfil atual do cliente, qual Micro-Card deve ser exibido AGORA?

Perfil atual: ${JSON.stringify(profile)}

Opções:
- "none": sem card específico agora
- "vibe_quiz": cliente não sabe o que quer, precisa explorar estilo/vibe
- "visual_portfolio": mostrar portfólio para o cliente escolher o estilo
- "ai_concept": gerar conceitos de tatuagem baseados nos gostos
- "body_anatomy": cliente precisa escolher o local do corpo
- "placement_studio": cliente enviou referência, precisa posicionar no corpo
- "dimension_ruler": cliente precisa definir o tamanho em cm
- "estimate_quote": dados suficientes para mostrar orçamento
- "anamnese_ticket": pronto para fechar e agendar

Responda APENAS com o nome do card em string, sem aspas adicionais.`;
}

// ─── Estimate Calculator ─────────────────────────────────────────────────────

export function calculateEstimate(profile: Partial<LeadProfile>): { min: number; max: number; horas: string } {
  const complexidade: Record<string, number> = {
    "Fine Line": 1.0,
    "Geométrico": 1.0,
    "Blackwork": 1.2,
    "Aquarela": 1.3,
    "Neotradicional": 1.4,
    "Oriental": 1.5,
    "Realismo P&B": 1.8,
    "Realismo Colorido": 2.0,
  };

  const tamanhoStr = profile.tamanho ?? "10";
  const cm = parseInt(tamanhoStr.replace(/\D/g, "")) || 10;
  const fator = complexidade[profile.estilo ?? ""] ?? 1.2;

  const baseMin = cm * 40 * fator;
  const baseMax = cm * 60 * fator;

  const hMin = Math.max(1, Math.round(cm / 5));
  const hMax = hMin + Math.round(fator);

  return {
    min: Math.round(baseMin / 50) * 50,
    max: Math.round(baseMax / 50) * 50,
    horas: `${hMin}h${hMax > hMin ? ` a ${hMax}h` : ""}`,
  };
}
