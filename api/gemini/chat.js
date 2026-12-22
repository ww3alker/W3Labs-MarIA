export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ erro: "Método não permitido" });
  const chave = process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_LIVE_API_KEY;
  if (!chave) return res.status(503).json({ erro: "Gemini não configurado" });
  const { prompt, history = [], systemInstruction } = req.body || {};
  const modelo = "gemini-2.5-flash";
  const contents = [
    ...history.map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] })),
    { role: "user", parts: [{ text: prompt }] },
  ];
  const r = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${modelo}:generateContent?key=${chave}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents,
        ...(systemInstruction ? { systemInstruction: { parts: [{ text: systemInstruction }] } } : {}),
      }),
    }
  );
  const d = await r.json().catch(() => ({}));
  const texto = d.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") || "";
  if (!r.ok || !texto) return res.status(502).json({ erro: "Gemini respondeu " + r.status });
  return res.status(200).json({ resposta: texto });
}
