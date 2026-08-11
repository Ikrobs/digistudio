import type { FastifyInstance } from "fastify";
import { prisma } from "../db/prisma.js";

export async function leadsRoutes(app: FastifyInstance) {
  // GET /api/leads — Listar todos os leads (painel do estúdio)
  app.get("/leads", async (_request, reply) => {
    const leads = await prisma.lead.findMany({
      include: { session: true },
      orderBy: { updatedAt: "desc" },
    });
    return reply.send(leads);
  });

  // GET /api/leads/:sessionId — Detalhes de um lead
  app.get("/leads/:sessionId", async (request, reply) => {
    const { sessionId } = request.params as { sessionId: string };
    const lead = await prisma.lead.findUnique({
      where: { sessionId },
      include: { session: { include: { messages: { orderBy: { createdAt: "asc" } } } } },
    });
    if (!lead) return reply.status(404).send({ error: "Lead não encontrado." });
    return reply.send(lead);
  });

  // PATCH /api/leads/:sessionId — Atualizar status (aprovar/rejeitar) — painel do estúdio
  app.patch("/leads/:sessionId", async (request, reply) => {
    const { sessionId } = request.params as { sessionId: string };
    const { status } = request.body as { status: string };
    const lead = await prisma.lead.update({
      where: { sessionId },
      data: { status },
    });
    return reply.send(lead);
  });
}
