// Chat via UnoRouter (formato OpenAI). A chave fica só nas Environment Variables da Vercel.
export const config = { runtime: "edge" };

export default async function handler(req) {
  if (req.method !== "POST") return new Response("Método não permitido", { status: 405 });
  const chave = process.env.VITE_UNOROUTER_API_KEY;
  if (!chave) return new Response(JSON.stringify({ erro: "UnoRouter não configurado" }), { status: 503 });
  const base = (process.env.VITE_UNOROUTER_BASE_URL || "https://api.unorouter.com/v1").replace(/\/$/, "");
  const { prompt, model, history = [], systemInstruction } = await req.json();
  const mensagens = [
    ...(systemInstruction ? [{ role: "system", content: systemInstruction }] : []),
    ...history.map((m) => ({ role: m.role === "assistant" ? "assistant" : "user", content: m.content })),
    { role: "user", content: prompt },
  ];
  const upstream = await fetch(`${base}/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${chave}` },
    body: JSON.stringify({ model: model || "gpt-5.4:free", messages: mensagens, stream: true }),
  });
  if (!upstream.ok || !upstream.body) {
    return new Response(JSON.stringify({ erro: "UnoRouter respondeu " + upstream.status }), { status: 502 });
  }
  const leitor = upstream.body.getReader();
  const dec = new TextDecoder();
  const enc = new TextEncoder();
  let buffer = "";
  const stream = new ReadableStream({
    async pull(controller) {
      const { done, value } = await leitor.read();
      if (done) { controller.enqueue(enc.encode("data: [DONE]\n\n")); controller.close(); return; }
      buffer += dec.decode(value, { stream: true });
      const linhas = buffer.split("\n");
      buffer = linhas.pop() || "";
      for (const linha of linhas) {
        const limpa = linha.trim();
        if (!limpa.startsWith("data:")) continue;
        const payload = limpa.slice(5).trim();
        if (!payload || payload === "[DONE]") continue;
        try {
          const ev = JSON.parse(payload);
          const delta = ev.choices?.[0]?.delta?.content || "";
          if (delta) controller.enqueue(enc.encode(`data: ${JSON.stringify({ delta })}\n\n`));
        } catch {}
      }
    },
  });
  return new Response(stream, { headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache" } });
}
