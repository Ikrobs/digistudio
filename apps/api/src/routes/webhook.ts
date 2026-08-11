import type { FastifyInstance } from "fastify";

export async function webhookRoutes(app: FastifyInstance) {
  // GET /api/webhook/whatsapp — Verificação do webhook da Meta
  app.get("/webhook/whatsapp", async (request, reply) => {
    const { "hub.mode": mode, "hub.verify_token": token, "hub.challenge": challenge } =
      request.query as Record<string, string>;

    if (mode === "subscribe" && token === process.env.WHATSAPP_VERIFY_TOKEN) {
      app.log.info("Webhook WhatsApp verificado com sucesso.");
      return reply.send(Number(challenge));
    }
    return reply.status(403).send({ error: "Token inválido." });
  });

  // POST /api/webhook/whatsapp — Receber mensagens do WhatsApp (Meta Cloud API)
  app.post("/webhook/whatsapp", async (request, reply) => {
    const body = request.body as Record<string, unknown>;
    app.log.info({ body }, "Webhook WhatsApp recebido");
    // TODO: processar payload da Meta e encaminhar ao orquestrador
    return reply.send({ ok: true });
  });

  // POST /api/webhook/evolution — Receber mensagens da Evolution API
  app.post("/webhook/evolution", async (request, reply) => {
    const body = request.body as Record<string, unknown>;
    app.log.info({ body }, "Webhook Evolution recebido");
    // TODO: processar payload da Evolution API e encaminhar ao orquestrador
    return reply.send({ ok: true });
  });
}
