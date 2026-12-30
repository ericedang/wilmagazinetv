import { useEffect, useState } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';

export const NETWORKS = [
  ['facebook', 'Facebook'], ['instagram', 'Instagram'], ['youtube', 'YouTube'], ['tiktok', 'TikTok'],
  ['linkedin', 'LinkedIn'], ['x', 'X (Twitter)'], ['whatsapp', 'Chaîne WhatsApp'],
] as const;
export type SocialLinks = Partial<Record<(typeof NETWORKS)[number][0], string>>;
export const isLink = (url?: string) => !!url && /^https:\/\/\S+\.\S+/.test(url.trim());

/** Adresses des pages, saisies dans le tableau de bord (Paramètres → Réseaux sociaux). */
export const useSocialLinks = () => {
  const [links, setLinks] = useState<SocialLinks>({});
  useEffect(() => onSnapshot(doc(db, 'settings', 'reseaux'), s => setLinks((s.data() as SocialLinks) || {}), () => {}), []);
  return links;
};
