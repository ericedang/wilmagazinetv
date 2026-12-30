import { auth } from '../firebase';
import { SEALED } from './access';

const header = async () => ({ Authorization: `Bearer ${await auth.currentUser?.getIdToken()}` });

export const isSealed = (value?: string) => !!value?.startsWith(SEALED);
/** Lu page par page à travers le serveur. */
export const readByServer = (value?: string) => isSealed(value) || (!!value?.includes('cloudinary.com') && /\.pdf$/i.test(value));

export type PageError = 'end' | 'locked' | 'login' | 'slow_down' | 'gateway';
export async function pageImage(id: string, page: number, signal?: AbortSignal): Promise<string> {
  const res = await fetch(`/api/magazines/${encodeURIComponent(id)}/pages/${page}`, { headers: await header(), signal });
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).code || 'gateway');
  return URL.createObjectURL(await res.blob());
}

/** Dépose un PDF sous un nom au hasard, sans le noter dans la médiathèque publique, et rend son adresse chiffrée. */
export async function uploadSealed(file: File): Promise<string> {
  if (!/\.pdf$/i.test(file.name)) throw new Error('Choisissez un fichier PDF.');
  if (file.size > 10 * 1024 * 1024) throw new Error('Fichier trop lourd : 10 Mo au maximum. Compressez-le.');
  const form = new FormData();
  form.append('file', file, `${crypto.randomUUID()}.pdf`);
  form.append('upload_preset', 'ml_default');
  const up = await fetch('https://api.cloudinary.com/v1_1/dih0ch67r/image/upload', { method: 'POST', body: form });
  if (!up.ok) throw new Error("Le fichier n'a pas pu être envoyé. Réessayez.");
  const res = await fetch('/api/magazines/proteger', { method: 'POST', headers: { 'Content-Type': 'application/json', ...(await header()) }, body: JSON.stringify({ url: (await up.json()).secure_url }) });
  if (!res.ok) throw new Error("Le fichier n'a pas pu être protégé. Réessayez.");
  return (await res.json()).sealed;
}
