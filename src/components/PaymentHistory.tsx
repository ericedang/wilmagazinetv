import React from 'react';
import { useTranslation } from 'react-i18next';
import { money, type Payment } from '../lib/access';

const METHOD = { card: 'pay_card', mobile: 'Mobile Money', momo: 'Mobile Money' } as const;
type Row = Payment & { who?: string };

/** Paiements d'une personne, ou de tout le monde pour l'équipe (colonne « qui »). */
export const PaymentHistory: React.FC<{ rows: Row[]; everyone?: boolean }> = ({ rows, everyone }) => {
  const { t, i18n } = useTranslation();
  const list = [...rows].sort((a, b) => b.at.localeCompare(a.at));
  if (!list.length) return <p className="text-sm text-gray-600">{t('pay_none')}</p>;
  return (
    <div>
      {everyone && <p className="mb-4 text-sm">{list.length} paiement{list.length > 1 ? 's' : ''} · <strong>{money(list.reduce((n, p) => n + p.amount, 0))}</strong></p>}
      <ul className="divide-y divide-gray-100">
        {list.map(p => (
          <li key={p.ref} className="py-3 flex flex-wrap justify-between gap-x-6 gap-y-1 text-sm">
            <span className="min-w-0"><span className="font-bold">{p.label}</span>{p.who && <span className="block text-gray-600 break-words">{p.who}</span>}<span className="block text-xs text-gray-500 break-all">{new Date(p.at).toLocaleString(i18n.language)} · {p.method === 'card' ? t(METHOD.card) : METHOD[p.method]} · {p.ref}</span></span>
            <span className="font-bold whitespace-nowrap">{money(p.amount)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};
