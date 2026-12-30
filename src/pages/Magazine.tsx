import React, { lazy, Suspense, useState, useEffect } from 'react';
import { AnimatePresence } from 'motion/react';
import PageBuilder from '../components/sections/PageBuilder';
import { EditionBand, useEditions } from '../components/Editions';
import { photo } from '../lib/photos';
import type { Edition } from '../lib/editions';
import { useTranslation } from 'react-i18next';
import BackButton from '../components/BackButton';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';

const MagazineViewer = lazy(() => import('../components/MagazineViewer')); // le lecteur PDF est lourd

export default function Magazine() {
  const { t } = useTranslation();
  const editions = useEditions();
  const [selected, setSelected] = useState<Edition | null>(null);
  const [editorial, setEditorial] = useState<{ title: string, author: string, role: string, content: string, image: string } | null>(null);

  useEffect(() => {
    const unsub = onSnapshot(doc(db, 'settings', 'magazineEditorial'), (snap) => {
      if (snap.exists()) {
        setEditorial(snap.data() as any);
      }
    });
    return () => unsub();
  }, []);

  const nativeSections = [
    {
      id: 'magazine-header',
      orderIndex: 0,
      component: (
        <div className="pt-32 pb-12 container-custom">
          <BackButton className="mb-8" />
          <div className="text-center max-w-2xl mx-auto">
            <h1 className="text-5xl md:text-6xl font-serif mb-6">{t('the_magazine')}</h1>
            <p className="text-gray-600 uppercase tracking-widest text-[10px] font-bold">{t('magazine_subtitle')}</p>
          </div>
        </div>
      )
    },
    {
      id: 'magazine-editorial',
      orderIndex: 10,
      component: editorial && editorial.content ? (
        <div className="container-custom mb-32">
          <div className="bg-gray-50 border border-gray-100 shadow-xl overflow-hidden flex flex-col md:flex-row">
            {editorial.image && (
              <div className="w-full md:w-2/5 aspect-square md:aspect-auto relative bg-gray-200">
                <img 
                  src={photo(editorial.image, 1000)} 
                  alt={editorial.author} 
                  className="w-full h-full object-cover object-top absolute inset-0"
                  referrerPolicy="no-referrer"
                />
              </div>
            )}
            <div className="w-full md:w-3/5 p-12 md:p-16 flex flex-col justify-center">
              <h2 className="text-4xl font-serif mb-8 text-burgundy">{editorial.title || 'Éditorial'}</h2>
              <div 
                className="prose prose-burgundy max-w-none font-serif leading-relaxed text-gray-700 mb-10"
                dangerouslySetInnerHTML={{ __html: editorial.content }}
              />
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center text-burgundy font-bold uppercase overflow-hidden">
                   {editorial.image ? (
                     <img src={photo(editorial.image, 1000)} alt="author" className="w-full h-full object-cover" />
                   ) : editorial.author ? editorial.author.charAt(0) : 'A'}
                </div>
                <div>
                  <div className="text-sm font-bold uppercase tracking-widest text-burgundy">{editorial.author}</div>
                  <div className="text-[10px] text-gray-500 uppercase tracking-widest">{editorial.role}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null
    },
    {
      id: 'magazine-grid',
      orderIndex: 5, // les éditions passent avant l'éditorial
      component: <div className="mb-24">{editions.map((e, k) => <EditionBand key={e.number || e.id} edition={e} latest={k === 0} onRead={setSelected} />)}</div>
    }
  ];

  return (
    <div className="min-h-[100dvh]">
      <PageBuilder pageSlug="magazine" nativeSections={nativeSections} />
      
      <AnimatePresence>
        {selected?.pdfUrl && (
          <Suspense fallback={null}>
            <MagazineViewer pdfUrl={selected.pdfUrl} title={selected.title} magazineId={selected.id} price={selected.price || '2000'} onClose={() => setSelected(null)} />
          </Suspense>
        )}
      </AnimatePresence>
    </div>
  );
}
