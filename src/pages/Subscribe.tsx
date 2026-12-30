import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Building2, Check, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-hot-toast';
import { db, serverTimestamp, collection, addDoc } from '../firebase';
import { isSubscriber, money, PLANS, type PlanId } from '../lib/access';
import BackButton from '../components/BackButton';
import { PaymentBox } from '../components/PaymentBox';

const BANK = { bank: 'Afriland First Bank', holder: 'Nemgne Nokam josseline', account: '10005 - 00001 - 05116631101 - 28' };

export default function Subscribe() {
  const { user, profile } = useAuth();
  const [selected, setSelected] = useState<PlanId | null>(null);
  const [transfer, setTransfer] = useState(false);
  const [sending, setSending] = useState(false);
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();

  const plans: { id: PlanId; name: string; period: string; features: string[]; popular: boolean }[] = [
    { id: 'monthly', name: t('monthly'), period: t('per_month'), popular: false,
      features: [t('unlimited_articles'), t('digital_magazine_included'), t('premium_videos'), t('exclusive_newsletter')] },
    { id: 'yearly', name: t('yearly'), period: t('per_year'), popular: true,
      features: [t('all_monthly_content'), t('print_magazine_delivered'), t('vip_event_invitations'), t('2_months_free'), t('founding_member_badge')] },
  ];
  const plan = plans.find(p => p.id === selected);
  const until = isSubscriber(profile) && (profile as any)?.premiumUntil;

  // Le virement se contrôle à la main : la demande arrive dans la messagerie du tableau de bord.
  const announceTransfer = async () => {
    if (!user) return navigate('/dashboard');
    if (!plan || sending) return;
    setSending(true);
    try {
      await addDoc(collection(db, 'messages'), {
        name: profile?.displayName || user.displayName || user.email || 'Abonné', email: user.email || '', phone: '',
        subject: 'Virement annoncé - Abonnement',
        message: `Virement annoncé de ${money(PLANS[plan.id].amount)} pour l'abonnement ${plan.name}. Référence à retrouver sur le relevé : ${user.uid.slice(0, 8).toUpperCase()}.\n\nUne fois le virement reçu, ouvrez « Utilisateurs » dans le tableau de bord et activez l'abonnement de cette personne.`,
        status: 'new', createdAt: serverTimestamp(),
      });
      toast.success(t('transfer_sent'), { duration: 8000 });
      navigate('/dashboard');
    } catch {
      toast.error(t('transfer_error'));
      setSending(false);
    }
  };

  return (
    <div className="pt-32 pb-20 container-custom min-h-[100dvh]">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <BackButton className="mx-auto mb-8" />
        <h1 className="text-5xl font-serif mb-6">{t('join_community')}</h1>
        <p className="text-gray-600">{t('support_media')}</p>
        {until && <p className="mt-6 text-burgundy font-bold">{t('pay_until')} {new Date(until).toLocaleDateString(i18n.language)}</p>}
      </div>

      {!plan ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 max-w-5xl mx-auto">
          {plans.map(p => (
            <div key={p.id} className={`border p-8 md:p-12 text-center relative flex flex-col ${p.popular ? 'border-burgundy border-2 shadow-xl' : 'border-gray-200'}`}>
              {p.popular && <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-burgundy text-white px-6 py-1 text-xs whitespace-nowrap font-bold">{t('most_popular')}</div>}
              <h2 className="font-serif text-3xl mb-4">{p.name}</h2>
              <div className="text-4xl md:text-5xl font-serif text-burgundy mb-2">{money(PLANS[p.id].amount)}</div>
              <div className="text-lg text-gray-500 mb-8">{PLANS[p.id].euros} € · {p.period}</div>
              <ul className="text-sm text-gray-600 space-y-5 mb-12 flex-grow text-left max-w-xs mx-auto">
                {p.features.map(f => <li key={f} className="flex items-start gap-3"><Check size={16} className="text-gold mt-0.5 flex-none" /><span>{f}</span></li>)}
              </ul>
              <button onClick={() => setSelected(p.id)} className={`${p.popular ? 'btn-premium' : 'btn-gold'} w-full py-4`}>{t('choose_plan')}</button>
            </div>
          ))}
        </div>
      ) : (
        <div className="max-w-xl mx-auto">
          <button onClick={() => { setSelected(null); setTransfer(false); }} className="mb-6 text-sm text-gray-600 hover:text-gold">← {t('back_to_plans')}</button>
          <div className="bg-white border border-gray-100 shadow-2xl p-6 md:p-10">
            <h2 className="text-3xl font-serif mb-6">{plan.name}</h2>
            <PaymentBox key={plan.id} item={{ kind: 'plan', id: plan.id }} amount={PLANS[plan.id].amount} />
            <div className="mt-8 pt-6 border-t border-gray-100">
              <button type="button" onClick={() => setTransfer(v => !v)} aria-expanded={transfer} className="text-sm font-bold flex items-center gap-3 hover:text-gold"><Building2 size={18} />{t('pay_or_transfer')}</button>
              {transfer && (
                <div className="mt-5 space-y-4 text-sm">
                  <dl className="grid gap-3">
                    {[[t('bank'), BANK.bank], [t('account_name'), BANK.holder], [t('account_number'), BANK.account], ...(user ? [[t('reference_to_indicate'), user.uid.slice(0, 8).toUpperCase()]] : [])].map(([k, v]) => (
                      <div key={k} className="border border-gray-100 p-3"><dt className="text-gray-500">{k}</dt><dd className="font-bold break-words">{v}</dd></div>
                    ))}
                  </dl>
                  <button type="button" disabled={sending} onClick={announceTransfer} className="btn-gold w-full py-4 disabled:opacity-50">{user ? t('confirm_transfer') : t('pay_login')}</button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <p className="mt-14 text-center text-sm text-gray-500 flex items-center justify-center gap-2 max-w-md mx-auto"><ShieldCheck size={18} className="text-gold flex-none" />{t('pay_no_renewal')}</p>
    </div>
  );
}
