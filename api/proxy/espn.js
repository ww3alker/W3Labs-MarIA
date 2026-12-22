export default async function handler(req, res) {
  const url = req.query.url;
  if (!url || !String(url).startsWith("https://site.api.espn.com/")) {
    return res.status(400).json({ erro: "URL não permitida" });
  }
  const r = await fetch(url);
  const dados = await r.json().catch(() => ({}));
  return res.status(r.status).json(dados);
}
