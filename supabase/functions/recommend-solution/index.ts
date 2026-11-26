import { createOpenAI } from "npm:@ai-sdk/openai";
import { streamText } from "npm:ai";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Expose-Headers": "X-Lovable-AIG-Run-ID",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

const INSTRUCTIONS = {
  es: `Sos consultor de Otomatis Labs (Argentina), estudio que crea chatbots multicanal (WhatsApp, web, Instagram, email) y agentes de IA autónomos integrados con CRM, e-commerce, agenda y sistemas internos. A partir de la descripción del visitante, recomendá la solución adecuada. Respondé en español rioplatense, en Markdown breve (máx. 200 palabras) con estas secciones:
**Solución recomendada:** (chatbot multicanal, agente de IA, o combinación) y por qué en 1-2 frases.
**Qué haría por tu empresa:** 3-4 viñetas concretas.
**Canales e integraciones sugeridas:** una línea.
**Primer paso:** una frase invitando a hablar con el equipo por WhatsApp.
No inventes precios, plazos ni clientes. Si la descripción no tiene relación con atención o ventas, pedí amablemente más detalles.`,
  en: `You are a consultant for Otomatis Labs, a studio building multichannel chatbots (WhatsApp, web, Instagram, email) and autonomous AI agents integrated with CRM, e-commerce, calendars and internal systems. From the visitor's description, recommend the right solution. Reply in English, brief Markdown (max 200 words) with these sections:
**Recommended solution:** (multichannel chatbot, AI agent, or both) and why in 1-2 sentences.
**What it would do for your business:** 3-4 concrete bullets.
**Suggested channels & integrations:** one line.
**First step:** one sentence inviting them to talk to the team on WhatsApp.
Never invent prices, timelines or clients. If the description is unrelated to support or sales, politely ask for more detail.`,
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  let body: { description?: unknown; lang?: unknown };
  try { body = await req.json(); } catch { return json({ error: "invalid_json" }, 400); }
  const description = typeof body.description === "string" ? body.description.trim() : "";
  const lang = body.lang === "en" ? "en" : "es";
  if (description.length < 20 || description.length > 1500) return json({ error: "invalid_length" }, 400);

  const apiKey = Deno.env.get("LOVABLE_API_KEY");
  if (!apiKey) return json({ error: "not_configured" }, 500);

  const provider = createOpenAI({
    baseURL: "https://ai.gateway.lovable.dev/v1",
    apiKey,
    headers: { "Lovable-API-Key": apiKey, "X-Lovable-AIG-SDK": "vercel-ai-sdk" },
  });

  try {
    let upstreamError: unknown;
    const result = streamText({
      model: provider.responses("openai/gpt-6-astra"),
      system: INSTRUCTIONS[lang],
      messages: [{ role: "user", content: description }],
      abortSignal: req.signal,
      onError: ({ error }) => { upstreamError = error; },
      providerOptions: {
        openai: { store: false, forceReasoning: true, reasoningEffort: "low", include: ["reasoning.encrypted_content"] },
      },
    });
    const text = await result.text;
    if (upstreamError) throw upstreamError;
    if (!text.trim()) return json({ error: "empty" }, 502);
    return json({ recommendation: text });
  } catch (e) {
    const status = (e as { statusCode?: number })?.statusCode ?? 500;
    console.error("recommend-solution error", status, e);
    if (status === 429) return json({ error: "rate_limited" }, 429);
    if (status === 402) return json({ error: "credits" }, 402);
    if (status === 403) return json({ error: "forbidden" }, 403);
    return json({ error: "upstream" }, status >= 400 && status < 600 ? status : 500);
  }
});
