import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useFirestoreCollection } from '../hooks/useFirestoreCollection';
import { allEditions, type Edition } from '../lib/editions';
import { photo } from '../lib/photos';
import { toLang } from '../lib/content';

export const useEditions = () => {
  const { data, loading } = useFirestoreCollection<any>('magazines');
  return React.useMemo(() => allEditions(data).map(e => ({ ...e, loading })), [data, loading]);
};

/** Une édition en pleine largeur : couverture, sujets et lecture. La plus récente est sur fond sombre. */
export const EditionBand: React.FC<{ edition: Edition; latest: boolean; onRead?: (e: Edition) => void }> = ({ edition, latest, onRead }) => {
  const { t, i18n } = useTranslation();
  const lang = toLang(i18n.language);
  const Title = onRead ? 'h2' : 'h3';
  // Pendant le chargement, le bouton mène à la page du magazine : on n'annonce pas « bientôt » un numéro déjà en vente.
  const action = edition.loading && !edition.pdfUrl
    ? <Link to="/magazine" className="btn-premium gap-2"><BookOpen size={16} /> {t('read_issue')}</Link>
    : !edition.pdfUrl
    ? <span className="inline-flex items-center px-8 py-3 border border-current text-xs uppercase tracking-widest opacity-70">{t('issue_coming')}</span>
    : onRead
      ? <button onClick={() => onRead(edition)} className="btn-premium gap-2"><BookOpen size={16} /> {t('read_issue')}</button>
      : <Link to="/magazine" className="btn-premium gap-2"><BookOpen size={16} /> {t('read_issue')}</Link>;

  return (
    <article className={latest ? 'bg-black-rich text-white' : 'bg-gray-50 text-black-rich'}>
      <div className="container-custom py-16 md:py-24 grid md:grid-cols-12 gap-10 md:gap-16 items-center">
        <div className={`md:col-span-5 ${latest ? '' : 'md:order-2'}`}>
          <img src={photo(edition.cover, 1000)} alt={`${edition.title} – ${edition.headline[lang]}`} loading="lazy" width={1000} height={1329}
            className={`w-full h-auto shadow-2xl mx-auto ${latest ? 'max-w-md' : 'max-w-sm'}`} />
        </div>
        <div className="md:col-span-7">
          <p className="flex flex-wrap items-center gap-3 text-xs uppercase tracking-widest font-bold mb-5">
            {latest && <span className="bg-gold text-black-rich px-3 py-1">{t('on_the_cover')}</span>}
            <span className={latest ? 'text-gold' : 'text-burgundy'}>{edition.title}</span>
            <span className="opacity-60 font-medium">{edition.date[lang]}</span>
          </p>
          <Title className={`font-serif leading-tight mb-6 ${latest ? 'text-4xl md:text-6xl' : 'text-3xl md:text-5xl'}`}>{edition.headline[lang]}</Title>
          {edition.intro[lang] && <p className={`text-lg leading-relaxed mb-8 max-w-xl ${latest ? 'text-gray-300' : 'text-gray-600'}`}>{edition.intro[lang]}</p>}
          {edition.topics.length > 0 && (
            <ul className="grid sm:grid-cols-2 gap-x-8 mb-10">
              {edition.topics.map(topic => (
                <li key={topic.text} className={`border-t ${latest ? 'border-white/15' : 'border-gray-200'}`}>
                  <Link to={topic.articleId ? `/articles/${topic.articleId}` : '/articles'} className="group flex items-center justify-between gap-3 py-4">
                    <span>
                      <span className={`block text-[11px] uppercase tracking-widest mb-1 ${latest ? 'text-gold' : 'text-burgundy'}`}>{topic.label[lang]}</span>
                      <span className="font-serif text-lg group-hover:underline underline-offset-4">{topic.text}</span>
                    </span>
                    <ArrowRight size={16} className="flex-none opacity-60 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <div className="flex flex-wrap gap-4">
            {action}
            <Link to="/subscribe" className="btn-gold">{t('subscribe')}</Link>
          </div>
        </div>
      </div>
    </article>
  );
};
