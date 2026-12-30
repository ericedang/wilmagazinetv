import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, CheckCircle2, CreditCard, Loader2, Smartphone } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';
import { usePayMethods } from '../hooks/usePayMethods';
import { money, type PayItem } from '../lib/access';
import { call, checkOrder, keepOrder, PayFailure, type PayState } from '../lib/pay';

interface Props {
  item: PayItem;
  amount: number;
  dark?: boolean;
  buyer?: { name: string; email: string; phone: string };
  /** Contrôle du formulaire voisin avant de payer. */
  ready?: () => boolean;
  onPaid?: (s: PayState) => void;
}
type Choice = 'orange' | 'mtn' | 'card';

/** L'écran de paiement, le même partout : Orange Money, MTN MoMo ou carte bancaire. */
export const PaymentBox: React.FC<Props> = ({ item, amount, dark, buyer, ready, onPaid }) => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const methods = usePayMethods();
  const [choice, setChoice] = useState<Choice | null>(null);
  const [phone, setPhone] = useState('');
  const [step, setStep] = useState<'form' | 'sending' | 'duplicate' | 'waiting' | 'late' | 'paid'>('form');
  const [error, setError] = useState<string | null>(null);
  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);

  const guest = item.kind === 'event';
  const selected: Choice | null = choice ?? (methods?.mobile ? 'orange' : methods?.card ? 'card' : null);
  const say = (code: string) => t(`pay_err_${code}`, { defaultValue: t('pay_err_gateway') });

  const follow = async (order: string) => {
    setStep('waiting');
    const end = Date.now() + 4 * 60 * 1000;
    while (alive.current && Date.now() < end) {
      await new Promise(r => setTimeout(r, 6000));
      if (!alive.current) return;
      let s: PayState;
      try { s = await checkOrder(order); } catch { continue; } // coupure passagère : on redemande
      if (!alive.current) return;
      if (s.state === 'paid') {
        if (s.code) { setError(`${t('pay_err_grant_failed')} ${s.ref}`); setStep('form'); return; }
        setStep('paid'); onPaid?.(s); return;
      }
      if (s.state === 'failed') { setError(say(s.code || 'gateway')); setStep('form'); return; }
    }
    if (alive.current) setStep('late');
  };

  const pay = async (confirmed = false) => {
    if (!selected || (ready && !ready())) return;
    setError(null);
    setStep('sending');
    try {
      const r = await call('/api/paiement', { ...item, method: selected === 'card' ? 'card' : 'mobile', phone, expected: amount, confirmed, buyer });
      if (r.duplicate) return setStep('duplicate');
      keepOrder(r.order);
      if (r.link) { window.location.assign(r.link); return; }
      await follow(r.order);
    } catch (e) {
      setError(say(e instanceof PayFailure ? e.code : 'gateway'));
      setStep('form');
    }
  };

  const soft = dark ? 'text-gray-300' : 'text-gray-600';
  const line = dark ? 'border-gray-700' : 'border-gray-200';
  const main = `w-full py-4 text-sm font-bold flex items-center justify-center gap-2 transition-colors disabled:opacity-50 ${dark ? 'bg-gold text-black-rich hover:bg-white' : 'bg-burgundy text-white hover:bg-gold hover:text-black-rich'}`;

  if (!user && !guest) return (
    <div className="space-y-4">
      <p className="font-serif text-3xl text-gold">{money(amount)}</p>
      <Link to="/dashboard" className={main}>{t('pay_login')}</Link>
    </div>
  );
  if (!methods) return <Loader2 className="animate-spin text-gold mx-auto my-8" aria-label={t('pay_loading')} />;
  if (!selected) return <p role="alert" className={`text-sm ${soft}`}>{t('pay_err_method_unavailable')}</p>;
  if (step === 'paid') return <p role="status" className="py-8 text-center font-serif text-xl flex flex-col items-center gap-3"><CheckCircle2 className="text-green-600" size={44} />{t('pay_done')}</p>;
  if (step === 'waiting') return (
    <div role="status" className="py-6 text-center">
      <Loader2 className="animate-spin text-gold mx-auto mb-4" size={36} />
      <p className="font-serif text-xl mb-2">{t('pay_waiting')}</p>
      <p className={`text-sm ${soft}`}>{t('pay_waiting_desc', { amount: money(amount) })}</p>
    </div>
  );
  if (step === 'late') return <p role="status" className={`text-sm leading-relaxed ${soft}`}>{t('pay_late')}</p>;
  if (step === 'duplicate') return (
    <div className="space-y-4">
      <p role="alert" className={`text-sm flex gap-3 ${soft}`}><AlertCircle className="flex-none text-gold" size={20} />{t('pay_duplicate')}</p>
      <button type="button" onClick={() => pay(true)} className={main}>{t('pay_again')}</button>
      <button type="button" onClick={() => setStep('form')} className={`w-full py-3 text-sm border ${line}`}>{t('pay_cancel')}</button>
    </div>
  );

  const tiles: { id: Choice; name: string; mark: React.ReactNode }[] = [
    ...(methods.mobile ? [
      { id: 'orange' as const, name: 'Orange Money', mark: <span className="w-10 h-10 rounded-lg bg-[#FF6600] text-white text-[11px] font-bold flex items-center justify-center flex-none">OM</span> },
      { id: 'mtn' as const, name: 'MTN MoMo', mark: <span className="w-10 h-10 rounded-lg bg-[#FFCC00] text-black text-[11px] font-bold flex items-center justify-center flex-none">MTN</span> },
    ] : []),
    ...(methods.card ? [{ id: 'card' as const, name: t('pay_card'), mark: <span className="w-10 h-10 rounded-lg bg-[#1f3a68] text-white flex items-center justify-center flex-none"><CreditCard size={20} /></span> }] : []),
  ];
  const busy = step === 'sending';
  return (
    <form onSubmit={e => { e.preventDefault(); pay(); }} className="space-y-5 text-left">
      <p className="font-serif text-3xl text-gold">{money(amount)}</p>
      <fieldset disabled={busy} className="grid gap-3">
        <legend className={`text-sm mb-3 ${soft}`}>{t('pay_method')}</legend>
        {tiles.map(m => (
          <label key={m.id} className={`flex items-center gap-4 p-3 border rounded-lg cursor-pointer focus-within:ring-2 focus-within:ring-gold ${selected === m.id ? 'border-gold bg-gold/10' : line}`}>
            <input type="radio" name="moyen" checked={selected === m.id} onChange={() => { setChoice(m.id); setError(null); }} className="sr-only" />
            {m.mark}<span className="text-sm font-bold">{m.name}</span>
            {m.id === 'card' && <span className={`ml-auto text-xs ${soft}`}>Visa, Mastercard</span>}
          </label>
        ))}
      </fieldset>
      {selected === 'card' || !methods.direct ? <p className={`text-sm leading-relaxed ${soft}`}>{t(selected === 'card' ? 'pay_card_desc' : 'pay_mobile_desc')}</p> : (
        <label className="block text-sm">
          <span className={`flex items-center gap-2 mb-2 ${soft}`}><Smartphone size={16} />{t('pay_phone', { operator: selected === 'mtn' ? 'MTN' : 'Orange' })}</span>
          <input required type="tel" inputMode="tel" autoComplete="tel" value={phone} disabled={busy} onChange={e => setPhone(e.target.value)} placeholder="6XX XX XX XX"
            className={`w-full border px-4 py-3 text-base rounded-lg outline-none focus:border-gold ${line} ${dark ? 'bg-gray-900 text-white' : 'bg-white text-black-rich'}`} />
        </label>
      )}
      {error && <p role="alert" className={`text-sm flex gap-2 ${dark ? 'text-red-300' : 'text-red-700'}`}><AlertCircle className="flex-none mt-0.5" size={16} />{error}</p>}
      <p className={`text-xs ${soft}`}><Link to="/conditions-de-vente" className="underline">{t('terms_of_sale')}</Link></p>
      <button type="submit" disabled={busy} className={main}>{busy ? <><Loader2 size={18} className="animate-spin" />{t('pay_sending')}</> : t('pay_button', { amount: money(amount) })}</button>
    </form>
  );
};
