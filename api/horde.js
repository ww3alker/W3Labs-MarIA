// Proxy da AI Horde (gratuita, sem chave): o navegador chama aqui e o servidor fala com a Horde.
export const config = { runtime: "edge" };
const BASE = "https://stablehorde.net/api/v2";
const HEADERS = { "Content-Type": "application/json", apikey: "0000000000", "Client-Agent": "MarIA-W3Labs:1.0" };
export default async function handler(req) {
  const url = new URL(req.url);
  const acao = url.searchParams.get("acao");
  try {
    if (acao === "gerar" && req.method === "POST") {
      const corpo = await req.json();
      const r = await fetch(BASE + "/generate/async", { method: "POST", headers: HEADERS, body: JSON.stringify(corpo) });
      return new Response(await r.text(), { status: r.status, headers: { "Content-Type": "application/json" } });
    }
    if ((acao === "check" || acao === "status")) {
      const id = url.searchParams.get("id") || "";
      const r = await fetch(`${BASE}/generate/${acao}/${id}`, { headers: HEADERS });
      return new Response(await r.text(), { status: r.status, headers: { "Content-Type": "application/json" } });
    }
    return Response.json({ erro: "ação inválida" }, { status: 400 });
  } catch (e) {
    return Response.json({ erro: "AI Horde inacessível: " + e.message }, { status: 502 });
  }
}
