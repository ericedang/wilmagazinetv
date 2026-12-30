import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Globe, Mail, MapPin, MessageCircle, Phone, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import BackButton from '../components/BackButton';
import { PartnerLogos } from '../components/Partners';
import { usePartners } from '../hooks/usePartners';
import { digits, safeSite, small, type Partner } from '../lib/partners';

const Viewer: React.FC<{ partner: Partner; start: number; onClose: () => void }> = ({ partner, start, onClose }) => {
  const { t } = useTranslation();
  const [i, setI] = useState(start);
  const ref = useRef<HTMLDialogElement>(null);
  const n = partner.ads.length;
  const go = (d: number) => setI(x => (x + d + n) % n);
  useEffect(() => { if (!ref.current?.open) ref.current?.showModal(); }, []);
  const arrow = 'fixed top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-burgundy';
  return (
    <dialog ref={ref} onClose={onClose} onClick={e => e.target === e.currentTarget && ref.current?.close()}
      onKeyDown={e => { if (n > 1 && e.key === 'ArrowRight') go(1); if (n > 1 && e.key === 'ArrowLeft') go(-1); }}
      aria-label={partner.name} className="m-auto max-w-[96vw] max-h-[96dvh] bg-transparent backdrop:bg-black/85">
      <img src={partner.ads[i].src} alt={`${t('advertising')} : ${partner.name}`} className="max-w-[94vw] max-h-[92dvh] w-auto object-contain" />
      <button onClick={() => ref.current?.close()} aria-label={t('close')} className="fixed top-4 right-4 w-12 h-12 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-burgundy"><X size={22} /></button>
      {n > 1 && <button onClick={() => go(-1)} aria-label={t('previous')} className={`${arrow} left-3`}><ChevronLeft /></button>}
      {n > 1 && <button onClick={() => go(1)} aria-label={t('next')} className={`${arrow} right-3`}><ChevronRight /></button>}
    </dialog>
  );
};

const Contacts: React.FC<{ partner: Partner }> = ({ partner: p }) => {
  const { t } = useTranslation();
  const site = safeSite(p.site);
  const row = 'flex items-start gap-3 py-2 text-sm text-gray-700 hover:text-burgundy break-words min-w-0';
  return (
    <div className="mt-6">
      {p.phones?.map(x => <a key={x} href={`tel:+${digits(x)}`} className={row}><Phone size={17} className="flex-none mt-0.5" />{x}</a>)}
      {p.whatsapp && <a href={`https://wa.me/${digits(p.whatsapp)}`} target="_blank" rel="sponsored noopener noreferrer" className={row}><MessageCircle size={17} className="flex-none mt-0.5" />WhatsApp : {p.whatsapp}</a>}
      {p.email && <a href={`mailto:${p.email}`} className={row}><Mail size={17} className="flex-none mt-0.5" />{p.email}</a>}
      {p.address && <p className="flex items-start gap-3 py-2 text-sm text-gray-700"><MapPin size={17} className="flex-none mt-0.5" />{p.address}</p>}
      {site && <a href={site} target="_blank" rel="sponsored noopener noreferrer" className="btn-gold mt-5 inline-flex items-center gap-2"><Globe size={16} /> {t('visit_site')}</a>}
    </div>
  );
};

const PartnerBlock: React.FC<{ partner: Partner; flip: boolean; onOpen: (i: number) => void }> = ({ partner: p, flip, onOpen }) => {
  const { t } = useTranslation();
  const [first, ...others] = p.ads;
  const label = `${t('enlarge_ad')} : ${p.name}`;
  return (
    <section id={p.id} className="scroll-mt-28 border-t border-gray-200 py-14 md:py-20">
      <div className="grid md:grid-cols-12 gap-10 items-center">
        <div className={`${first.wide ? 'md:col-span-12' : 'md:col-span-7'} ${flip && !first.wide ? 'md:order-2' : ''}`}>
          <button onClick={() => onOpen(0)} aria-label={label} className="block w-full cursor-zoom-in">
            <img src={small(first.src)} srcSet={small(first.src) !== first.src ? `${small(first.src)} 720w, ${first.src} 1400w` : undefined} sizes={first.wide ? '(min-width: 768px) 1200px, 100vw' : '(min-width: 768px) 700px, 100vw'}
              alt={`${t('advertising')} : ${p.name}`} loading="lazy" className={first.wide ? 'w-full h-auto shadow-lg' : 'mx-auto max-h-[80dvh] w-auto max-w-full object-contain shadow-lg'} />
          </button>
          {others.length > 0 && (
            <div className="flex flex-wrap justify-center gap-3 mt-4">
              {others.map((a, i) => (
                <button key={a.src} onClick={() => onOpen(i + 1)} aria-label={`${label} (${i + 2})`} className="cursor-zoom-in border border-gray-200 hover:border-gold">
                  <img src={small(a.src)} alt="" loading="lazy" className="h-28 md:h-32 w-auto" />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className={first.wide ? 'md:col-span-12 md:grid md:grid-cols-2 md:gap-12 md:items-start' : 'md:col-span-5'}>
          <div>
            <img src={p.logo} alt="" loading="lazy" className="h-20 w-auto max-w-[200px] object-contain mb-6" />
            <p className="text-xs uppercase tracking-widest font-bold text-burgundy mb-3">{p.sector}</p>
            <h2 className="font-serif text-3xl md:text-4xl leading-tight mb-4">{p.name}</h2>
            {p.text && <p className="text-gray-600 leading-relaxed">{p.text}</p>}
          </div>
          <Contacts partner={p} />
        </div>
      </div>
    </section>
  );
};

export default function Partenaires() {
  const { t } = useTranslation();
  const { hash } = useLocation();
  const partners = usePartners();
  const [open, setOpen] = useState<{ partner: Partner; i: number } | null>(null);
  const withAds = partners.filter(p => p.ads.length);
  const others = partners.filter(p => !p.ads.length);

  // Arrivée depuis un logo : on descend jusqu'au partenaire demandé, une fois la page en place.
  useEffect(() => {
    if (!hash) return;
    const timer = setTimeout(() => document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView({ block: 'start' }), 350);
    return () => clearTimeout(timer);
  }, [hash]);

  return (
    <div className="pt-32 pb-20 container-custom min-h-[100dvh]">
      <BackButton className="mb-8" />
      <div className="text-center max-w-3xl mx-auto mb-14">
        <h1 className="text-5xl md:text-7xl font-serif mb-6">{t('our_partners')}</h1>
        <p className="text-gray-600 text-lg leading-relaxed">{t('partners_intro')}</p>
      </div>
      <PartnerLogos />
      <div className="mt-16">
        {withAds.map((p, i) => <PartnerBlock key={p.id} partner={p} flip={i % 2 === 1} onOpen={n => setOpen({ partner: p, i: n })} />)}
      </div>
      {others.length > 0 && (
        <section className="border-t border-gray-200 py-14 md:py-20">
          <h2 className="font-serif text-3xl md:text-4xl mb-10 text-center">{t('also_with_us')}</h2>
          <ul className="flex flex-wrap justify-center gap-6">
            {others.map(p => (
              <li key={p.id} id={p.id} className="scroll-mt-28 w-full sm:w-96 border border-gray-100 p-6 flex items-center gap-5">
                <img src={p.logo} alt="" loading="lazy" className="w-24 h-24 object-contain flex-none" />
                <div className="min-w-0"><h3 className="font-serif text-xl">{p.name}</h3><p className="text-sm text-gray-600">{p.sector}</p>{p.text && <p className="text-sm text-gray-600 mt-2">{p.text}</p>}<Contacts partner={p} /></div>
              </li>
            ))}
          </ul>
        </section>
      )}
      <section className="bg-black-rich text-white text-center p-10 md:p-16">
        <h2 className="font-serif text-3xl md:text-4xl mb-4">{t('advertise_title')}</h2>
        <p className="text-gray-300 max-w-xl mx-auto mb-8">{t('advertise_text')}</p>
        <Link to="/#contact" className="btn-gold">{t('become_partner')}</Link>
      </section>
      {open && <Viewer partner={open.partner} start={open.i} onClose={() => setOpen(null)} />}
    </div>
  );
}
