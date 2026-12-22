export default function handler(req, res) {
  const env = process.env;
  res.status(200).json({
    ok: true,
    app: "MarIA",
    integracoesEnv: {
      firebaseConfigurado: Boolean(env.VITE_FIREBASE_API_KEY && env.VITE_FIREBASE_PROJECT_ID),
      unoRouterConfigurado: Boolean(env.VITE_UNOROUTER_API_KEY),
      geminiConfigurado: Boolean(env.VITE_GEMINI_LIVE_API_KEY || env.GEMINI_API_KEY),
    },
  });
}
