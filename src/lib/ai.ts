import { auth } from '../firebase';

/** L'assistant passe par le serveur : la clé Gemini n'est jamais envoyée au navigateur. */
export async function generateWithAi(request: { contents: unknown; config?: unknown }): Promise<{ text: string }> {
  const token = await auth.currentUser?.getIdToken();
  if (!token) throw new Error('Connectez-vous pour utiliser l\'assistant.');
  const res = await fetch('/api/ai/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(request),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "L'assistant n'a pas répondu. Réessayez.");
  return data;
}
