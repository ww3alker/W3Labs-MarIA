// Chat via UnoRouter (formato OpenAI) com rotação de modelos gratuitos.
// A chave fica só nas Environment Variables da Vercel.
export const config = { runtime: "edge" };

const MODELOS_GRATIS = [
  "gpt-6:free", "gemini-3.5-flash-lite:free", "gemini-3.6-flash:free", "gemma-4-26b:free",
  "gemini-3-flash:free", "gpt-6-luna:free", "gpt-5.4:free", "gpt-5.4-mini:free", "gpt-4o:free",
  "deepseek-v4.1-flash:free", "deepseek-v4-flash:free", "claude-haiku-4.5:free",
  "llama-3.3-70b:free", "qwen3-max:free", "mistral-large:free", "grok-4.1:free",
  "nemotron-3-super-120b-a12b:free", "gpt-oss-120b:free", "gpt-oss-20b:free",
  "qwen2.5-coder-32b:free", "llama-3.2-11b-vision:free", "mistral-small:free",
];

export default async function handler(req) {
  if (req.method !== "POST") return new Response("Método não permitido", { status: 405 });
  const chave = process.env.VITE_UNOROUTER_API_KEY || process.env.UNOROUTER_API_KEY;
  if (!chave) return new Response(JSON.stringify({ erro: "UnoRouter não configurado: cadastre VITE_UNOROUTER_API_KEY nas Environment Variables da Vercel e faça Redeploy." }), { status: 503 });
  let base = (process.env.VITE_UNOROUTER_BASE_URL || process.env.UNOROUTER_BASE_URL || "https://api.unorouter.com/v1").replace(/\/$/, "");
  if (!/\/v1$/.test(base)) base += "/v1";
  const { prompt, model, history = [], systemInstruction } = await req.json().catch(() => ({}));
  const mensagens = [
    ...(systemInstruction ? [{ role: "system", content: systemInstruction }] : []),
    ...history.map((m) => ({ role: m.role === "assistant" ? "assistant" : "user", content: m.content })),
    { role: "user", content: prompt || "" },
  ];
  const fila = [model || "gpt-5.4:free", ...MODELOS_GRATIS.filter((m) => m !== model)];
  let ultimoErro = "";
  for (const modelo of fila) {
    try {
      const upstream = await fetch(`${base}/chat/completions`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${chave}` },
        body: JSON.stringify({ model: modelo, messages: mensagens, stream: true }),
      });
      if (!upstream.ok || !upstream.body) {
        ultimoErro = modelo + " respondeu " + upstream.status;
        continue;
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
      return new Response(stream, { headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache", "X-Modelo-Usado": modelo } });
    } catch (e) {
      ultimoErro = modelo + ": " + e.message;
    }
  }
  // Reserva: Gemini direto (chave do Google AI Studio nas variáveis)
  const chaveGemini = process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_LIVE_API_KEY;
  if (chaveGemini) {
    for (const modelo of ["gemini-2.5-flash", "gemini-2.5-flash-lite", "gemini-2.0-flash"]) {
      try {
        const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${modelo}:generateContent`, {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": chaveGemini },
          body: JSON.stringify({
            contents: mensagens.filter((m) => m.role !== "system")
              .map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] })),
            ...(systemInstruction ? { systemInstruction: { parts: [{ text: systemInstruction }] } } : {}),
          }),
        });
        const d = await r.json().catch(() => ({}));
        const texto = d.candidates?.[0]?.content?.parts?.map((x) => x.text || "").join("") || "";
        if (r.ok && texto) {
          return new Response(`data: ${JSON.stringify({ delta: texto })}\n\ndata: [DONE]\n\n`,
            { headers: { "Content-Type": "text/event-stream", "X-Modelo-Usado": modelo } });
        }
        ultimoErro += " · " + modelo + " respondeu " + r.status;
      } catch (e) { ultimoErro += " · " + modelo + ": " + e.message; }
    }
  }
  return new Response(JSON.stringify({ erro: "Modelos sem cota agora (" + ultimoErro + "). A cota gratuita da UnoRouter renova sozinha; ou cadastre uma chave válida do Google AI Studio em GEMINI_API_KEY na Vercel." }), { status: 502 });
}
