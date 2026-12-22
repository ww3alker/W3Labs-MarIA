# MarIA — W3 Labs

Assistente de IA da W3 Labs, com Nossa Senhora Aparecida em vetor como avatar oficial.
Chat, VarzIA (ESPN) e Estudos, em Apple Liquid Glass com Material Design Icons,
responsiva em 9:16 (iPhone/Android), tablet e PC. Respostas em Markdown.

## Publicação (Vercel)

1. Importe este repositório na Vercel (framework: Other, sem build).
2. Em **Settings → Environment Variables**, cadastre as variáveis do `.env.example`
   com os valores reais. **Nunca** coloque os valores no código nem no GitHub.
3. Faça o deploy. A MarIA sai do modo local automaticamente.

## Endpoints do servidor

| Rota | Função |
|---|---|
| `GET /api/status` | Status das integrações (Firebase, UnoRouter, Gemini) |
| `POST /api/chat` | Chat em streaming via UnoRouter (SSE com `delta`) |
| `POST /api/gemini/chat` | Chat via Google Gemini |
| `POST /api/gemini/live-token` | Verificação da chave do Gemini Live (voz) |
| `GET /api/proxy/espn?url=...` | Proxy da ESPN para a VarzIA |

## Estrutura

- `index.html` — a MarIA completa (login + dashboard)
- `api/` — funções serverless da Vercel
- `APIS/` — módulos fornecidos (ESPN, Firebase, Gemini, Open-Meteo, UnoRouter, WebSearch)
- `logos/` — logos dos provedores e tecnologias
