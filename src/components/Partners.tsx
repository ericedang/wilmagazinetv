import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { usePartners } from '../hooks/usePartners';
import { small, type Partner } from '../lib/partners';

const LogoTile: React.FC<{ partner: Partner }> = ({ partner }) => (
  <span className="h-28 md:h-32 w-full bg-white border border-gray-100 p-3 flex items-center justify-center transition-shadow group-hover:shadow-lg">
    <img src={partner.logo} alt={partner.name} loading="lazy" className="max-h-full max-w-full object-contain" />
  </span>
);

/** Les logos : chacun mène à la fiche et aux publicités du partenaire. */
export const PartnerLogos = () => (
  <ul className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
    {usePartners().map(p => (
      <li key={p.id}>
        <Link to={`/partenaires#${p.id}`} className="group block" title={p.name}><LogoTile partner={p} /></Link>
      </li>
    ))}
  </ul>
);

/** Bas de la page d'accueil. */
export const PartnersSection = () => {
  const { t } = useTranslation();
  if (!usePartners().length) return null;
  return (
    <section id="partenaires" className="bg-gray-50 py-20 md:py-24">
      <div className="container-custom text-center">
        <h2 className="text-4xl md:text-5xl font-serif mb-4">{t('our_partners')}</h2>
        <div className="w-20 h-[1px] bg-gold mx-auto mb-12" />
        <PartnerLogos />
        <Link to="/partenaires" className="btn-premium mt-12 inline-flex items-center gap-3">{t('see_partners')} <ArrowRight size={16} /></Link>
      </div>
    </section>
  );
};

/** Une publicité de partenaire, sous un article : elle change d'un article à l'autre. */
export const PartnerAdSlot = ({ seed }: { seed: string }) => {
  const { t } = useTranslation();
  const partners = usePartners().filter(p => p.ads.length);
  if (!partners.length) return null;
  const p = partners[[...seed].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 9973, 7) % partners.length];
  return (
    <aside aria-label={t('advertising')} className="my-12 border-y border-gray-100 py-8 text-center">
      <p className="text-[11px] uppercase tracking-widest text-gray-500 mb-4">{t('advertising')} · {p.name}</p>
      <Link to={`/partenaires#${p.id}`} className="block">
        <img src={small(p.ads[0].src)} alt={`${t('advertising')} : ${p.name}`} loading="lazy" className="mx-auto max-h-[480px] w-auto max-w-full object-contain" />
      </Link>
    </aside>
  );
};
