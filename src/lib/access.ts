// Offres et droits d'accès : une seule définition pour le site et le serveur.
export type PlanId = 'monthly' | 'yearly';
export const PLANS: Record<PlanId, { amount: number; euros: string; months: number; label: string }> = {
  monthly: { amount: 1500, euros: '2,50', months: 1, label: 'Abonnement mensuel' },
  yearly: { amount: 15000, euros: '25,00', months: 12, label: 'Abonnement annuel' },
};

export type ItemKind = 'plan' | 'magazine' | 'article' | 'event';
export interface PayItem { kind: ItemKind; id: string; ticket?: string }
export interface Payment { ref: string; label: string; amount: number; method: 'momo' | 'card' | 'mobile'; at: string }

/** « 3 500 FCFA » → 3500 ; « Gratuit » ou vide → 0. */
export const toAmount = (price?: string | number | null): number => {
  const n = parseFloat(String(price ?? '').replace(/\s/g, '').replace(/[^\d.]/g, ''));
  return Number.isFinite(n) ? Math.round(n) : 0;
};
export const ARTICLE_PRICE = 1000; // prix d'un article réservé quand la rédaction n'en a pas fixé
export const money = (n: number) => `${String(n).replace(/\B(?=(\d{3})+$)/g, ' ')} FCFA`;

export const isTeam = (p?: any) => ['editor', 'admin', 'super-admin'].includes(p?.role);
/** Abonnement en cours. Sans date de fin (anciens abonnés, activation à la main), il reste valable. */
export const isSubscriber = (p?: any) => p?.subscriptionStatus === 'premium' && (!p.premiumUntil || new Date(p.premiumUntil).getTime() > Date.now());
export const hasPremium = (p?: any) => isTeam(p) || isSubscriber(p);

export const addMonths = (from: Date, months: number) => {
  const d = new Date(from);
  const day = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + months);
  d.setUTCDate(Math.min(day, new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate()));
  return d;
};

/** Début des adresses de PDF chiffrées par le serveur. */
export const SEALED = 'scelle:';
