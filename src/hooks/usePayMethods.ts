import { useEffect, useState } from 'react';

export interface PayMethods { mobile: boolean; card: boolean; direct: boolean }
let known: Promise<PayMethods> | null = null;
/** Moyens réellement branchés sur le serveur ; null tant que la réponse n'est pas là. */
export const usePayMethods = () => {
  const [methods, setMethods] = useState<PayMethods | null>(null);
  useEffect(() => {
    known ??= fetch('/api/paiement/moyens').then(r => { if (!r.ok) throw new Error(); return r.json(); }).catch(() => { known = null; return { mobile: false, card: false, direct: false }; });
    known.then(setMethods);
  }, []);
  return methods;
};
