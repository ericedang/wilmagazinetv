import React, { useState } from 'react';
import { Loader2, Lock, Upload } from 'lucide-react';
import { isSealed, uploadSealed } from '../../lib/magazine-file';

/** Dépôt d'un PDF payant : son adresse n'est jamais affichée ni enregistrée en clair. */
export const SealedPdf: React.FC<{ value?: string; replace?: boolean; onSealed: (value: string) => void | Promise<void> }> = ({ value, replace, onSealed }) => {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const send = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true); setError('');
    try { await onSealed(await uploadSealed(file)); }
    catch (err: any) { setError(err.message); }
    setBusy(false);
  };
  return (
    <div className="space-y-2">
      <p className="text-xs flex items-center gap-1.5">
        {value ? isSealed(value) ? <><Lock size={12} className="text-green-600" /> PDF protégé</> : <span className="text-red-600 font-bold">PDF à remplacer : adresse visible</span> : 'Fichier PDF, 10 Mo au maximum'}
      </p>
      <label className={`inline-flex items-center gap-2 border border-gold px-3 py-2 text-xs cursor-pointer hover:bg-gold/10 ${busy ? 'opacity-60 pointer-events-none' : ''}`}>
        {busy ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
        {busy ? 'Envoi en cours…' : replace || value ? 'Remplacer le PDF' : 'Choisir le PDF'}
        <input type="file" accept=".pdf" className="sr-only" disabled={busy} onChange={send} />
      </label>
      {error && <p role="alert" className="text-xs text-red-600">{error}</p>}
    </div>
  );
};
