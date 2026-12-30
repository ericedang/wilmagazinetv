import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { pageImage } from '../lib/magazine-file';

/** Le numéro page par page : chaque image vient du serveur, qui a vérifié le droit de lire. */
export const ProtectedPages: React.FC<{ id: string; title: string }> = ({ id, title }) => {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const [last, setLast] = useState<number | null>(null);
  const [src, setSrc] = useState('');
  const [error, setError] = useState('');
  const [again, setAgain] = useState(0);
  const pages = useRef(new Map<number, Promise<string>>());
  const top = useRef<HTMLDivElement>(null);

  const load = (n: number) => {
    let p = pages.current.get(n);
    if (!p) {
      p = pageImage(id, n);
      pages.current.set(n, p);
      p.catch((e: Error) => { if (e.message !== 'end') pages.current.delete(n); });
    }
    return p;
  };

  useEffect(() => {
    let live = true;
    setSrc(''); setError('');
    load(page).then(url => {
      if (!live) return;
      setSrc(url);
      top.current?.scrollTo(0, 0);
      load(page + 1).catch((e: Error) => { if (live && e.message === 'end') setLast(page); }); // la suivante est prête d'avance
    }).catch((e: Error) => {
      if (!live) return;
      if (e.message === 'end' && page > 1) { setLast(page - 1); setPage(page - 1); } else setError(e.message);
    });
    return () => { live = false; };
  }, [id, page, again]);

  useEffect(() => () => { pages.current.forEach(p => p.then(URL.revokeObjectURL, () => {})); pages.current.clear(); }, [id]);

  const nav = 'p-3 text-white disabled:text-gray-600 hover:text-gold transition-colors flex items-center gap-2';
  return (
    <div className="h-full w-full flex flex-col overflow-hidden">
      <div ref={top} className="flex-grow overflow-y-auto w-full flex justify-center p-4 custom-scrollbar relative">
        {error ? (
          <div role="alert" className="m-auto text-center text-white max-w-md">
            <p className="mb-6">{t(error === 'locked' ? 'read_locked' : 'read_error')}</p>
            <button onClick={() => setAgain(n => n + 1)} className="btn-gold">{t('read_retry')}</button>
          </div>
        ) : src
          ? <img src={src} alt={`${title}, page ${page}`} className="shadow-2xl shadow-black max-w-full h-auto object-contain self-start" style={{ width: 1000 }} />
          : <Loader2 className="animate-spin text-gold m-auto" size={48} aria-label={t('processing')} />}
      </div>
      <div className="h-20 bg-black-rich border-t border-white/5 flex items-center justify-between px-4 md:px-8 w-full flex-shrink-0">
        <button onClick={() => setPage(p => p - 1)} disabled={page <= 1} className={nav}><ChevronLeft /> {t('previous_page')}</button>
        <span className="text-gray-300 text-sm bg-black/50 px-6 py-2 rounded-full border border-white/10">{page}{last ? ` / ${last}` : ''}</span>
        <button onClick={() => setPage(p => p + 1)} disabled={!src || page === last} className={nav}>{t('next_page')} <ChevronRight /></button>
      </div>
    </div>
  );
};
