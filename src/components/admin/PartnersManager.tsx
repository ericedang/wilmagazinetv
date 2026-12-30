import React, { useState } from 'react';
import { Eye, EyeOff, Pencil, Plus, X } from 'lucide-react';
import { db, doc, setDoc } from '../../firebase';
import { usePartnerSettings } from '../../hooks/usePartners';
import { everyPartner, safeSite, type Partner, type PartnerSettings } from '../../lib/partners';
import ImageUploader from './ImageUploader';

const EMPTY: Partner = { id: '', name: '', sector: '', text: '', logo: '', ads: [], phones: [], whatsapp: '', email: '', site: '', address: '' };
type Notify = (text: string, type?: 'success' | 'error') => void;

/** Tableau de bord : ajouter, corriger, afficher ou masquer un partenaire. Rien n'est jamais effacé. */
export const PartnersManager = ({ onSaved }: { onSaved: Notify }) => {
  const settings = usePartnerSettings();
  const [form, setForm] = useState<Partner | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploads, setUploads] = useState(0);
  const partners = everyPartner(settings);

  const write = async (next: PartnerSettings, done: string) => {
    setSaving(true);
    try {
      await setDoc(doc(db, 'settings', 'partenaires'), { items: next.items || [], hidden: next.hidden || [] });
      onSaved(done);
      return true;
    } catch {
      onSaved("L'enregistrement n'a pas abouti. Vérifiez que vous êtes administrateur.", 'error');
      return false;
    } finally { setSaving(false); }
  };

  const toggle = (p: Partner) => {
    const hidden = settings.hidden || [];
    const off = hidden.includes(p.id);
    write({ ...settings, hidden: off ? hidden.filter(x => x !== p.id) : [...hidden, p.id] }, off ? `${p.name} est de nouveau visible.` : `${p.name} est masqué.`);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    if (!form.name.trim() || !form.logo) return onSaved('Indiquez au moins le nom et le logo.', 'error');
    if (form.site?.trim() && !safeSite(form.site)) return onSaved("L'adresse du site doit commencer par https://", 'error');
    const slug = form.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'partenaire';
    const id = form.id || (partners.some(p => p.id === slug) ? `${slug}-${Date.now()}` : slug);
    const item: Partner = {
      id, name: form.name.trim(), sector: form.sector.trim(), text: form.text?.trim() || '', logo: form.logo,
      ads: form.ads.map(a => ({ src: a.src, wide: !!a.wide })), phones: (form.phones || []).map(x => x.trim()).filter(Boolean),
      whatsapp: form.whatsapp?.trim() || '', email: form.email?.trim() || '', site: form.site?.trim() || '', address: form.address?.trim() || '',
    };
    const items = settings.items || [];
    if (await write({ ...settings, items: items.some(i => i.id === id) ? items.map(i => (i.id === id ? item : i)) : [...items, item] }, `${item.name} est enregistré.`)) setForm(null);
  };

  const input = (key: 'name' | 'sector' | 'whatsapp' | 'email' | 'site' | 'address', label: string, placeholder = '') => (
    <label className="block text-xs font-bold">{label}
      <input value={form?.[key] || ''} placeholder={placeholder} onChange={e => setForm(f => f && { ...f, [key]: e.target.value })} className="mt-1 w-full p-3 border border-gray-200 text-sm font-normal focus:border-gold outline-none" />
    </label>
  );

  return (
    <div className="bg-white p-8 border border-gray-100 shadow-sm space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 pb-4">
        <h3 className="font-serif text-2xl">Partenaires et publicités</h3>
        {!form && <button type="button" onClick={() => setForm(EMPTY)} className="btn-gold px-5 py-2 inline-flex items-center gap-2"><Plus size={16} /> Ajouter</button>}
      </div>
      {form ? (
        <form onSubmit={save} className="space-y-4">
          {input('name', 'Nom *')}
          {input('sector', 'Activité', 'Ex. : Banque')}
          <label className="block text-xs font-bold">Présentation
            <textarea rows={3} value={form.text || ''} onChange={e => setForm({ ...form, text: e.target.value })} className="mt-1 w-full p-3 border border-gray-200 text-sm font-normal focus:border-gold outline-none" />
          </label>
          <React.Fragment key={`logo-${form.id}`}><ImageUploader label="Logo *" currentUrl={form.logo} onUploadSuccess={url => setForm(f => f && { ...f, logo: url })} /></React.Fragment>
          <div>
            <p className="text-xs font-bold mb-2">Publicités</p>
            <div className="flex flex-wrap gap-4">
              {form.ads.map((a, i) => (
                <div key={a.src} className="border border-gray-200 p-2 text-xs">
                  <img src={a.src} alt="" className="h-28 w-auto max-w-[220px] object-contain mb-2" />
                  <label className="flex items-center gap-2"><input type="checkbox" checked={!!a.wide} onChange={e => setForm({ ...form, ads: form.ads.map((x, k) => (k === i ? { ...x, wide: e.target.checked } : x)) })} /> Bandeau large</label>
                  <button type="button" onClick={() => setForm({ ...form, ads: form.ads.filter((_, k) => k !== i) })} className="mt-2 inline-flex items-center gap-1 text-burgundy"><X size={13} /> Retirer</button>
                </div>
              ))}
            </div>
            <div className="mt-3"><React.Fragment key={`ad-${uploads}`}><ImageUploader label="Ajouter une publicité (image)" onUploadSuccess={url => { if (!url) return; setForm(f => f && { ...f, ads: [...f.ads.filter(a => a.src !== url), { src: url }] }); setUploads(n => n + 1); }} /></React.Fragment></div>
          </div>
          <label className="block text-xs font-bold">Téléphones (un par ligne, avec l'indicatif)
            <textarea rows={2} value={(form.phones || []).join('\n')} placeholder="+237 6XX XX XX XX" onChange={e => setForm({ ...form, phones: e.target.value.split('\n') })} className="mt-1 w-full p-3 border border-gray-200 text-sm font-normal focus:border-gold outline-none" />
          </label>
          {input('whatsapp', 'WhatsApp', '+237 6XX XX XX XX')}
          {input('email', 'E-mail')}
          {input('site', 'Site web', 'https://')}
          {input('address', 'Adresse')}
          <div className="flex flex-wrap gap-3">
            <button disabled={saving} className="btn-gold px-8 py-3 disabled:opacity-50">{saving ? 'Enregistrement…' : 'Enregistrer'}</button>
            <button type="button" onClick={() => setForm(null)} className="px-6 py-3 border border-gray-200 text-sm">Annuler</button>
          </div>
        </form>
      ) : (
        <ul className="divide-y divide-gray-100">
          {partners.map(p => {
            const off = settings.hidden?.includes(p.id);
            return (
              <li key={p.id} className={`flex items-center gap-4 py-3 ${off ? 'opacity-50' : ''}`}>
                <img src={p.logo} alt="" className="w-14 h-14 object-contain flex-none" />
                <div className="min-w-0 flex-grow"><p className="font-bold text-sm">{p.name}</p><p className="text-xs text-gray-500">{p.ads.length ? `${p.ads.length} publicité${p.ads.length > 1 ? 's' : ''}` : 'Logo seul'}{off ? ' · masqué' : ''}</p></div>
                <button type="button" onClick={() => setForm({ ...EMPTY, ...p })} aria-label={`Modifier ${p.name}`} title="Modifier" className="w-10 h-10 flex items-center justify-center hover:text-gold"><Pencil size={17} /></button>
                <button type="button" disabled={saving} onClick={() => toggle(p)} aria-label={`${off ? 'Afficher' : 'Masquer'} ${p.name}`} title={off ? 'Afficher' : 'Masquer'} className="w-10 h-10 flex items-center justify-center hover:text-gold">{off ? <Eye size={17} /> : <EyeOff size={17} />}</button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};
