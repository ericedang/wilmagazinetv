import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Link } from 'react-router-dom';
import { Crown, Lock, Loader2, Search, X } from 'lucide-react';
import { motion } from 'motion/react';
import { useFirestoreCollection } from '../hooks/useFirestoreCollection';
import { Article } from '../types';
import { useTranslation } from 'react-i18next';
import { useLocalizedField } from '../lib/i18n-utils';
import { articleImage, articlePath, categoryLabel, DEFAULT_COVER, displayDate, toLang } from '../lib/content';
import BackButton from '../components/BackButton';

export default function Articles() {
  const { profile } = useAuth();
  const { t, i18n } = useTranslation();
  const lang = toLang(i18n.language);
  const getLocalized = useLocalizedField();
  const isPremium = profile?.subscriptionStatus === 'premium';
  const { data: articles, loading } = useFirestoreCollection<Article>('articles');
  const [activeCategory, setActiveCategory] = React.useState('Tous');
  const [searchQuery, setSearchQuery] = React.useState('');

  // Seules les rubriques qui contiennent des articles sont proposées.
  const categories: string[] = ['Tous', ...Array.from(new Set<string>(articles.filter(a => !a.isHidden && a.category).map(a => a.category)))];

  const filteredArticles = articles.filter(a => {
    if (a.isHidden) return false;
    if (activeCategory !== 'Tous' && a.category !== activeCategory) return false;
    
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      const title = getLocalized(a, 'title')?.toLowerCase() || '';
      const excerpt = getLocalized(a, 'excerpt')?.toLowerCase() || '';
      const content = a.content ? a.content.toLowerCase() : '';
      return title.includes(query) || excerpt.includes(query) || content.includes(query);
    }
    
    return true;
  });

  if (loading) {
    return (
      <div className="pt-32 min-h-[100dvh] flex items-center justify-center">
        <Loader2 className="animate-spin text-gold" size={48} />
      </div>
    );
  }

  return (
    <div className="pt-32 pb-20 container-custom min-h-[100dvh]">
      <BackButton className="mb-8" />
      <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-8">
        <div>
          <h1 className="text-5xl md:text-6xl font-serif mb-4">{t('articles')}</h1>
          <p className="text-gray-500 uppercase tracking-widest text-[10px]">{t('articles_subtitle')}</p>
        </div>
        <div className="w-full md:w-auto flex flex-col md:items-end gap-6">
          <div className="relative w-full md:w-80">
            <input 
              type="text"
              placeholder={t('search_articles') || "Rechercher des articles..."}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full p-3 pr-10 border border-gray-200 focus:border-gold outline-none text-sm rounded-none bg-white"
            />
            {searchQuery ? (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-burgundy transition-colors"
                aria-label="Effacer la recherche"
              >
                <X size={16} />
              </button>
            ) : (
                <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            )}
          </div>
          <div className="flex flex-wrap gap-6 text-[10px] uppercase tracking-widest font-bold border-b border-gray-100 pb-2">
            {categories.map(cat => (
              <button 
                key={cat} 
                onClick={() => setActiveCategory(cat)}
                className={`hover:text-gold transition-colors relative group ${activeCategory === cat ? 'text-gold' : ''}`}
              >
                {cat === 'Tous' ? t('all') : categoryLabel(cat, lang)}
                <span className={`absolute -bottom-2 left-0 h-[1px] bg-gold transition-all ${activeCategory === cat ? 'w-full' : 'w-0 group-hover:w-full'}`} />
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
        {filteredArticles.map((article, idx) => (
          <motion.div 
            key={article.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="group cursor-pointer"
          >
            <div className="aspect-video bg-gray-100 mb-8 overflow-hidden relative shadow-sm">
              <img 
                src={articleImage(article.image, 800)} 
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                alt={getLocalized(article, 'title')}
                referrerPolicy="no-referrer"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = DEFAULT_COVER;
                }}
              />
              {article.isPremium && (
                <div className="absolute top-4 right-4 bg-gold text-black-rich p-2 shadow-lg">
                  <Crown size={14} />
                </div>
              )}
              {article.isPremium && !isPremium && (
                <div className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-[2px]">
                  <div className="text-center text-white p-6">
                    <Lock size={24} className="mx-auto mb-4 text-gold" />
                    <p className="text-xs uppercase tracking-widest font-bold mb-4">{t('premium_content')}</p>
                    <Link to="/subscribe" className="btn-gold py-2 px-6 text-[10px]">{t('subscribe_to_read')}</Link>
                  </div>
                </div>
              )}
            </div>
            
            <div className="flex items-center gap-3 text-[10px] uppercase tracking-widest text-gold mb-4 font-bold">
              <span>{categoryLabel(article.category, lang)}</span>
              {article.isPremium && <span className="w-1 h-1 bg-gray-300 rounded-full" />}
              {article.isPremium && <span className="text-gray-400">Premium</span>}
            </div>

            <h2 className="font-serif text-2xl mb-4 group-hover:text-burgundy transition-colors leading-tight">
              <Link to={articlePath(article)}>{getLocalized(article, 'title')}</Link>
            </h2>
            
            <p className="text-gray-600 text-sm mb-8 line-clamp-3 leading-relaxed">
              {getLocalized(article, 'excerpt')}
            </p>

            <div className="flex items-center justify-between pt-6 border-t border-gray-100">
              <div className="text-[9px] uppercase tracking-widest text-gray-400 font-medium">
                {displayDate(article, lang)}
              </div>
              <Link 
                to={article.isPremium && !isPremium ? "/subscribe" : articlePath(article)}
                className="text-[10px] uppercase tracking-widest font-bold text-black-rich hover:text-gold transition-colors flex items-center gap-2"
              >
                {t('read_more')}
              </Link>
            </div>
          </motion.div>
        ))}
      </div>

      {filteredArticles.length === 0 && (
        <div className="text-center py-20 text-gray-500">
          <p className="text-lg mb-2">{t('no_article_found')}</p>
          <button 
            onClick={() => { setSearchQuery(''); setActiveCategory('Tous'); }}
            className="text-gold hover:text-burgundy transition-colors text-sm font-bold uppercase tracking-widest"
          >
            {t('reset_filters')}
          </button>
        </div>
      )}
    </div>
  );
}
