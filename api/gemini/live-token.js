export default function handler(req, res) {
  const configurado = Boolean(process.env.VITE_GEMINI_LIVE_API_KEY || process.env.GEMINI_API_KEY);
  return res.status(configurado ? 200 : 503).json({ ok: configurado, geminiLive: configurado });
}
