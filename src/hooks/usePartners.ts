import { useEffect, useMemo, useState } from 'react';
import { db, doc, onSnapshot } from '../firebase';
import { visiblePartners, type PartnerSettings } from '../lib/partners';

export const usePartnerSettings = () => {
  const [settings, setSettings] = useState<PartnerSettings>({});
  useEffect(() => onSnapshot(doc(db, 'settings', 'partenaires'), s => setSettings((s.data() as PartnerSettings) || {}), () => {}), []);
  return settings;
};
export const usePartners = () => {
  const settings = usePartnerSettings();
  return useMemo(() => visiblePartners(settings), [settings]);
};
