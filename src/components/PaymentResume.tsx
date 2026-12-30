import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';
import { checkOrder, savedOrders } from '../lib/pay';

/** À l'ouverture du site, retrouve un paiement validé après la fermeture de la page et ouvre l'accès. */
export default function PaymentResume() {
  const { isAuthReady, user } = useAuth();
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const done = useRef('');
  useEffect(() => {
    const who = user?.uid || 'visiteur';
    if (!isAuthReady || pathname === '/paiement' || done.current === who) return;
    done.current = who;
    (async () => {
      for (const order of savedOrders()) {
        try {
          const s = await checkOrder(order);
          if (s.state === 'paid' && !s.code) toast.success(`${t('pay_done')} ${s.item.label}`, { duration: 8000 });
        } catch { /* on réessaiera à la prochaine visite */ }
      }
    })();
  }, [isAuthReady, user, pathname]);
  return null;
}
