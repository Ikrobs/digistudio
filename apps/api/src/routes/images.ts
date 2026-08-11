import type { FastifyInstance } from "fastify";
import { analyzeImage, generateStencil } from "../orchestrator/orchestrator.js";
import { prisma } from "../db/prisma.js";

export async function imagesRoutes(app: FastifyInstance) {
  // POST /api/images/analyze — Analisa imagem de referência de tatuagem
  app.post("/images/analyze", async (request, reply) => {
    try {
      const { imageBase64, sessionId } = request.body as {
        imageBase64: string;
        sessionId: string;
      };

      if (!imageBase64) {
        return reply.status(400).send({ error: "imageBase64 é obrigatório." });
      }

      // Analisar com IA
      const analysis = await analyzeImage(imageBase64);

      // Gerar stencil/decalque
      const decalqueBase64 = await generateStencil(imageBase64);

      // Salvar referência no lead
      if (sessionId) {
        const lead = await prisma.lead.findUnique({ where: { sessionId } });
        if (lead) {
          const estilo = (analysis.estilo_identificado as string) ?? undefined;
          const ideia = (analysis.elemento_principal as string) ?? undefined;
          await prisma.lead.update({
            where: { sessionId },
            data: {
              ...(estilo && { estilo }),
              ...(ideia && { ideia }),
            },
          });
        }
      }

      return reply.send({
        analysis,
        decalqueBase64,
        activeCard: "placement_studio",
      });
    } catch (err) {
      app.log.error(err);
      return reply.status(500).send({ error: "Erro ao analisar imagem." });
    }
  });
}
