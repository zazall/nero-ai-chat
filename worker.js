const MODEL = "@cf/zai-org/glm-4.7-flash";
const ALLOWED_ORIGIN = "https://zazall.github.io";

function reply(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
      "Vary": "Origin"
    }
  });
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";

    if (origin && origin !== ALLOWED_ORIGIN) {
      return reply({ error: "Origin not allowed" }, 403);
    }

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
          "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type, Authorization",
          "Access-Control-Max-Age": "86400",
          "Vary": "Origin"
        }
      });
    }

    const url = new URL(request.url);

    if (request.method === "GET" && url.pathname === "/health") {
      return reply({ ok: true, provider: "Cloudflare Workers AI", model: MODEL });
    }

    if (request.method !== "POST" || url.pathname !== "/api/chat") {
      return reply({ error: "Not found" }, 404);
    }

    if (!env.NERO_ACCESS_TOKEN) {
      return reply({ error: "Server setup incomplete: NERO_ACCESS_TOKEN secret is missing." }, 503);
    }

    if (request.headers.get("Authorization") !== `Bearer ${env.NERO_ACCESS_TOKEN}`) {
      return reply({ error: "Unauthorized" }, 401);
    }

    if (!env.AI) {
      return reply({ error: "Workers AI binding is missing. Add an AI binding named AI." }, 503);
    }

    try {
      const body = await request.json();
      if (!Array.isArray(body.messages) || body.messages.length === 0) {
        return reply({ error: "messages must be a non-empty array" }, 400);
      }

      const messages = body.messages.slice(-30).map((m) => ({
        role: ["system", "user", "assistant"].includes(m.role) ? m.role : "user",
        content: String(m.content ?? "").slice(0, 12000)
      }));

      const result = await env.AI.run(MODEL, {
        messages,
        max_tokens: 1800
      });

      const content =
        result?.choices?.[0]?.message?.content ??
        result?.response ??
        result?.result?.response;

      if (typeof content !== "string" || !content.trim()) {
        return reply({ error: "The AI model returned an empty response." }, 502);
      }

      return reply({ reply: content, model: MODEL });
    } catch (error) {
      return reply({ error: error?.message || "AI request failed" }, 500);
    }
  }
};
