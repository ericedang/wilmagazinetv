import React, { useEffect, useState } from 'react';
import { Facebook, Instagram, Linkedin, MessageCircle, Music2, Twitter, Youtube } from 'lucide-react';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { isLink, NETWORKS, useSocialLinks, type SocialLinks as Links } from '../lib/social';

const ICONS = { facebook: Facebook, instagram: Instagram, youtube: Youtube, tiktok: Music2, linkedin: Linkedin, x: Twitter, whatsapp: MessageCircle };

/** Seuls les réseaux dont l'adresse est renseignée s'affichent. */
export const SocialLinks = ({ className = '' }: { className?: string }) => {
  const links = useSocialLinks();
  const shown = NETWORKS.filter(([key]) => isLink(links[key]));
  if (!shown.length) return null;
  return (
    <div className={`flex flex-wrap gap-3 ${className}`}>
      {shown.map(([key, name]) => {
        const Icon = ICONS[key];
        return (
          <a key={key} href={links[key]!.trim()} target="_blank" rel="noopener noreferrer me" aria-label={name} title={name}
            className="w-11 h-11 rounded-full border border-current flex items-center justify-center hover:bg-gold hover:border-gold hover:text-black-rich transition-colors">
            <Icon size={18} />
          </a>
        );
      })}
    </div>
  );
};

/** Formulaire du tableau de bord. */
export const SocialLinksForm = ({ onSaved }: { onSaved: (text: string, type?: 'success' | 'error') => void }) => {
  const saved = useSocialLinks();
  const [form, setForm] = useState<Links>({});
  useEffect(() => setForm(saved), [saved]);
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const wrong = NETWORKS.find(([k]) => form[k]?.trim() && !isLink(form[k]));
    if (wrong) return onSaved(`${wrong[1]} : l'adresse doit commencer par https://`, 'error');
    try {
      await setDoc(doc(db, 'settings', 'reseaux'), Object.fromEntries(NETWORKS.map(([k]) => [k, form[k]?.trim() || ''])));
      onSaved('Réseaux sociaux enregistrés.');
    } catch {
      onSaved("Les adresses n'ont pas été enregistrées. Vérifiez que vous êtes administrateur.", 'error');
    }
  };
  return (
    <form onSubmit={save} className="bg-white p-8 border border-gray-100 shadow-sm space-y-4">
      <h3 className="font-serif text-2xl border-b border-gray-100 pb-4">Réseaux sociaux</h3>
      <p className="text-sm text-gray-500">Collez l'adresse de chaque page. Un réseau laissé vide n'apparaît pas sur le site.</p>
      {NETWORKS.map(([key, name]) => (
        <label key={key} className="block text-xs font-bold">
          {name}
          <input type="url" value={form[key] || ''} placeholder="https://" onChange={e => setForm({ ...form, [key]: e.target.value })}
            className="mt-1 w-full p-3 border border-gray-200 text-sm font-normal focus:border-gold outline-none" />
        </label>
      ))}
      <button className="btn-gold px-8 py-3 w-full">Enregistrer les réseaux</button>
    </form>
  );
};
