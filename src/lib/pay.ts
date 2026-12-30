import { auth } from '../firebase';
import type { PayItem } from './access';

export interface PayState { state: 'paid' | 'pending' | 'failed'; code?: string; ref?: string; item: PayItem & { label: string; amount: number } }
export class PayFailure extends Error { constructor(public code: string) { super(code); } }

export async function call(path: string, body: unknown): Promise<any> {
  const token = await auth.currentUser?.getIdToken();
  let res: Response;
  try {
    res = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) }, body: JSON.stringify(body) });
  } catch { throw new PayFailure('network'); }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new PayFailure(data.code || 'gateway');
  return data;
}

// Le bon de commande est gardé sur l'appareil : un paiement validé après la fermeture de la page n'est pas perdu.
const KEY = 'wil-paiements';
export const savedOrders = (): string[] => { try { const v = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(v) ? v : []; } catch { return []; } };
const write = (orders: string[]) => { try { localStorage.setItem(KEY, JSON.stringify(orders.slice(-10))); } catch { /* navigation privée */ } };
export const keepOrder = (order: string) => write([...savedOrders().filter(o => o !== order), order]);
export const dropOrder = (order: string) => write(savedOrders().filter(o => o !== order));

const over = ['order_invalid', 'order_expired'];
/** Demande l'état au serveur. Le bon n'est retiré que lorsque tout est fini. */
export async function checkOrder(order: string, transactionId?: string): Promise<PayState> {
  try {
    const s: PayState = await call('/api/paiement/etat', { order, transactionId });
    if ((s.state === 'paid' && s.code !== 'grant_failed') || s.state === 'failed') dropOrder(order);
    return s;
  } catch (e) {
    if (e instanceof PayFailure && over.includes(e.code)) dropOrder(order);
    throw e;
  }
}
