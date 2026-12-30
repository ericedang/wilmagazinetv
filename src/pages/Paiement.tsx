import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Clock, Loader2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';
import { money } from '../lib/access';
import { checkOrder, savedOrders, type PayState } from '../lib/pay';

/** Retour de la page sécurisée de la banque. */
export default function Paiement() {
  const { t } = useTranslation();
  const { isAuthReady } = useAuth();
  const [params] = useSearchParams();
  const [s, setS] = useState<PayState | 'checking' | 'unknown'>('checking');
  const cancelled = params.get('status') === 'cancelled';

  useEffect(() => {
    if (!isAuthReady) return;
    let alive = true;
    (async () => {
      const order = savedOrders().find(o => { try { return JSON.parse(atob(o.split('.')[0].replace(/-/g, '+').replace(/_/g, '/'))).ref === params.get('tx_ref'); } catch { return false; } });
      if (!order || cancelled) return setS('unknown');
      let last: PayState | null = null;
      for (let i = 0; i < 8 && alive; i++) {
        try { last = await checkOrder(order, params.get('transaction_id') || undefined); } catch { /* on redemande */ }
        if (last && last.state !== 'pending') break;
        await new Promise(r => setTimeout(r, 4000));
      }
      if (alive) setS(last || 'unknown');
    })();
    return () => { alive = false; };
  }, [isAuthReady]);

  const ok = typeof s === 'object' && s.state === 'paid' && !s.code;
  const pending = typeof s === 'object' && s.state === 'pending';
  const go = typeof s === 'object' ? { plan: '/articles', magazine: '/magazine', article: '/articles', event: '/events' }[s.item.kind] : '/';
  const text = s === 'checking' ? t('pay_checking') : ok ? t('pay_done') : pending ? t('pay_late') : cancelled ? t('pay_err_cancelled')
    : s === 'unknown' ? t('pay_unknown') : s.code === 'grant_failed' ? `${t('pay_err_grant_failed')} ${s.ref}` : t(`pay_err_${s.code}`, { defaultValue: t('pay_err_gateway') });
  return (
    <div className="pt-40 pb-24 container-custom min-h-[100dvh] text-center">
      <div role="status" className="max-w-xl mx-auto">
        {s === 'checking' ? <Loader2 className="animate-spin text-gold mx-auto mb-8" size={56} /> : ok ? <CheckCircle2 className="text-green-600 mx-auto mb-8" size={56} /> : pending ? <Clock className="text-gold mx-auto mb-8" size={56} /> : <AlertCircle className="text-burgundy mx-auto mb-8" size={56} />}
        <h1 className="font-serif text-3xl md:text-4xl leading-tight mb-6">{text}</h1>
        {typeof s === 'object' && <p className="text-gray-600 mb-10">{s.item.label} · {money(s.item.amount)}</p>}
        {s !== 'checking' && <Link to={go} className="btn-premium">{ok ? t('pay_enjoy') : t('back_to_home')}</Link>}
      </div>
    </div>
  );
}
