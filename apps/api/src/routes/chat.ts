import type { FastifyInstance } from "fastify";
import { prisma } from "../db/prisma.js";
import { orchestrateChat } from "../orchestrator/orchestrator.js";
import { ChatRequestSchema } from "../../../../packages/shared/src/index.js";
import type { ChatMessage, LeadProfile } from "../../../../packages/shared/src/index.js";

// Memory storage fallback (caso o PostgreSQL não esteja rodando localmente)
const memoryStore = new Map<string, { messages: ChatMessage[]; profile: Partial<LeadProfile> }>();

export async function chatRoutes(app: FastifyInstance) {
  // POST /api/chat — Turno principal de conversa
  app.post("/chat", async (request, reply) => {
    try {
      const body = ChatRequestSchema.parse(request.body);
      const { sessionId, message, profileUpdate } = body;

      // Garantir memória local para fallback
      if (!memoryStore.has(sessionId)) {
        memoryStore.set(sessionId, { messages: [], profile: { tipo: "indeciso" } });
      }
      const memSession = memoryStore.get(sessionId)!;

      // Tentar salvar e buscar no Prisma com fallback para memória
      let currentProfile = memSession.profile;

      try {
        if (prisma) {
          let session = await prisma.session.findUnique({ where: { id: sessionId } });
          if (!session) await prisma.session.create({ data: { id: sessionId, phase: "onboarding" } });

          let lead = await prisma.lead.findUnique({ where: { sessionId } });
          if (!lead) lead = await prisma.lead.create({ data: { sessionId } });

          if (profileUpdate) {
            lead = await prisma.lead.update({
              where: { sessionId },
              data: {
                ...(profileUpdate.ideia && { ideia: profileUpdate.ideia }),
                ...(profileUpdate.estilo && { estilo: profileUpdate.estilo }),
                ...(profileUpdate.localCorpo && { localCorpo: profileUpdate.localCorpo }),
                ...(profileUpdate.tamanho && { tamanho: profileUpdate.tamanho }),
                ...(profileUpdate.faixaOrcamento && { faixaOrcamento: profileUpdate.faixaOrcamento }),
              },
            });
          }
          currentProfile = {
            tipo: lead.tipo as "orcamento" | "flash" | "duvida" | "indeciso",
            ideia: lead.ideia ?? undefined,
            estilo: lead.estilo ?? undefined,
            localCorpo: lead.localCorpo ?? undefined,
            tamanho: lead.tamanho ?? undefined,
            faixaOrcamento: lead.faixaOrcamento ?? undefined,
          };
        }
      } catch {
        if (profileUpdate) Object.assign(memSession.profile, profileUpdate);
        currentProfile = memSession.profile;
      }

      if (!message) {
        return reply.send({ ok: true, profile: currentProfile });
      }

      // Adicionar mensagem do usuário
      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        role: "user",
        type: "text",
        content: message,
        timestamp: new Date(),
      };
      memSession.messages.push(userMsg);

      try {
        if (prisma) {
          await prisma.message.create({ data: { sessionId, role: "user", content: message } });
        }
      } catch { /* silent fallback */ }

      // Orquestrar resposta da IA
      const { text, card, profileUpdate: aiUpdate, newScore } = await orchestrateChat(
        memSession.messages,
        currentProfile
      );

      const aiMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: "assistant",
        type: "text",
        content: text,
        timestamp: new Date(),
      };
      memSession.messages.push(aiMsg);

      if (aiUpdate) Object.assign(memSession.profile, aiUpdate);

      try {
        if (prisma) {
          await prisma.message.create({ data: { sessionId, role: "assistant", content: text } });
          if (aiUpdate) {
            await prisma.lead.update({
              where: { sessionId },
              data: {
                ...(aiUpdate.ideia && { ideia: aiUpdate.ideia }),
                ...(aiUpdate.estilo && { estilo: aiUpdate.estilo }),
                ...(aiUpdate.localCorpo && { localCorpo: aiUpdate.localCorpo }),
                ...(aiUpdate.tamanho && { tamanho: aiUpdate.tamanho }),
                ...(aiUpdate.faixaOrcamento && { faixaOrcamento: aiUpdate.faixaOrcamento }),
                score: newScore,
              },
            });
          }
        }
      } catch { /* silent fallback */ }

      return reply.send({
        text,
        activeCard: card ?? "none",
        profileUpdate: aiUpdate,
        score: newScore,
      });
    } catch (err) {
      app.log.error(err);
      return reply.status(500).send({ error: "Erro no processamento da mensagem." });
    }
  });

  // GET /api/chat/:sessionId/history — Histórico completo
  app.get("/chat/:sessionId/history", async (request, reply) => {
    const { sessionId } = request.params as { sessionId: string };
    const mem = memoryStore.get(sessionId);
    return reply.send({
      messages: mem?.messages ?? [],
      lead: mem?.profile ?? {},
    });
  });

  // DELETE /api/chat/:sessionId — Limpar sessão
  app.delete("/chat/:sessionId", async (request, reply) => {
    const { sessionId } = request.params as { sessionId: string };
    memoryStore.delete(sessionId);
    try {
      if (prisma) {
        await prisma.message.deleteMany({ where: { sessionId } });
        await prisma.lead.deleteMany({ where: { sessionId } });
        await prisma.session.deleteMany({ where: { id: sessionId } });
      }
    } catch { /* silent fallback */ }
    return reply.send({ ok: true });
  });
}
