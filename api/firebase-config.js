// Config pública do Firebase (web) servida a partir das Environment Variables.
// A config web do Firebase é pública por design; a segurança fica nas regras do Firestore/Auth.
export const config = { runtime: "edge" };
export default function handler() {
  const e = process.env;
  return Response.json({
    VITE_FIREBASE_API_KEY: e.VITE_FIREBASE_API_KEY || "",
    VITE_FIREBASE_AUTH_DOMAIN: e.VITE_FIREBASE_AUTH_DOMAIN || "",
    VITE_FIREBASE_PROJECT_ID: e.VITE_FIREBASE_PROJECT_ID || "",
    VITE_FIREBASE_STORAGE_BUCKET: e.VITE_FIREBASE_STORAGE_BUCKET || "",
    VITE_FIREBASE_MESSAGING_SENDER_ID: e.VITE_FIREBASE_MESSAGING_SENDER_ID || "",
    VITE_FIREBASE_APP_ID: e.VITE_FIREBASE_APP_ID || "",
    VITE_FIREBASE_MEASUREMENT_ID: e.VITE_FIREBASE_MEASUREMENT_ID || "",
  });
}
