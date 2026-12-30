import React from 'react';
import { motion } from 'motion/react';
import { Play, ArrowRight, Calendar, Clock, BookOpen, Crown, Loader2, Send, MapPin, Phone, Mail as MailIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useFirestoreCollection } from '../../hooks/useFirestoreCollection';
import { Article, Video, Magazine, Event } from '../../types';
import { useTranslation } from 'react-i18next';
import { db, handleFirestoreError, OperationType } from '../../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useLocalizedField } from '../../lib/i18n-utils';
import { EditionBand, useEditions } from '../Editions';
import { useArticles } from '../../hooks/useArticles';
import { id002 } from '../../lib/editions';
import { articleImage, articlePath, categoryLabel, DEFAULT_COVER, displayDate, photo, isPastEvent, isPlaceholderVideo, parseDate, toLang } from '../../lib/content';

export const Hero = () => {
  const { t, i18n } = useTranslation();
  const lang = toLang(i18n.language);
  const latest = useEditions()[0];
  const lead = latest.topics.find(topic => topic.articleId);
  return (
    <section id="hero" className="relative min-h-[100dvh] w-full flex items-center overflow-hidden bg-black-rich text-white">
      <img src={photo(latest.cover, 700)} alt="" className="absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-30" />
      <div className="absolute inset-0 bg-gradient-to-r from-black-rich via-black-rich/80 to-black-rich/40" />
      <div className="container-custom relative z-10 w-full pt-28 pb-14 grid md:grid-cols-12 gap-10 items-center">
        <div className="md:col-span-7 order-2 md:order-1 text-center md:text-left">
          <p className="text-gold uppercase tracking-[0.3em] text-xs mb-6 font-medium">{t('on_the_cover')} · {latest.title} · {latest.date[lang]}</p>
          <h1 className="text-4xl md:text-5xl lg:text-7xl font-serif mb-8 leading-tight">{latest.headline[lang]}</h1>
          <p className="text-lg mb-10 max-w-xl mx-auto md:mx-0 text-gray-200 font-light">{latest.intro[lang]}</p>
          <div className="flex flex-col sm:flex-row justify-center md:justify-start gap-4">
            <Link to="/magazine" className="btn-premium">{t('discover_issue')}</Link>
            {lead && <Link to={`/articles/${lead.articleId}`} className="btn-gold">{t('read_portrait')}</Link>}
          </div>
        </div>
        <Link to="/magazine" className="md:col-span-5 order-1 md:order-2 block">
          <img src={photo(latest.cover, 1000)} alt={`${latest.title} – ${latest.headline[lang]}`} fetchPriority="high" width={1000} height={1329}
            className="w-auto max-h-[46dvh] md:max-h-[74dvh] h-auto mx-auto shadow-2xl" />
        </Link>
      </div>
    </section>
  );
};

/** Toutes les éditions, la plus récente d'abord. */
export const FeaturedMagazine = () => {
  const { t } = useTranslation();
  const editions = useEditions();
  return (
    <section id="magazine" className="bg-white">
      <div className="container-custom pt-24 pb-12 text-center">
        <h2 className="text-4xl md:text-5xl font-serif mb-4">{t('our_issues')}</h2>
        <div className="w-20 h-[1px] bg-gold mx-auto" />
      </div>
      {editions.map((e, i) => <EditionBand key={e.number || e.id} edition={e} latest={i === 0} />)}
    </section>
  );
};

export const TVSection = () => {
  const { data: allVideos, loading } = useFirestoreCollection<Video>('videos');
  const videos = allVideos.filter(v => !isPlaceholderVideo(v));
  const { t } = useTranslation();
  const getLocalized = useLocalizedField();

  if (loading || videos.length === 0) return null;

  return (
    <section id="tv" className="py-24 bg-black-rich text-white">
      <div className="container-custom mb-12 flex justify-between items-end">
        <div>
          <h2 className="text-4xl font-serif mb-2">WIL TV</h2>
          <p className="text-gold uppercase tracking-widest text-[10px]">{t('best_streaming')}</p>
        </div>
        <Link to="/tv" className="text-white hover:text-gold transition-colors flex items-center gap-2 uppercase tracking-widest text-xs">
          {t('see_all')} <ArrowRight size={14} />
        </Link>
      </div>
      <div className="relative">
        <div className="flex overflow-x-auto gap-6 px-[5%] no-scrollbar pb-10">
          {videos.map((video, idx) => (
            <motion.div 
              key={video.id}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.1 }}
              className="flex-none w-[300px] md:w-[450px] group cursor-pointer"
            >
              <div className="relative aspect-video overflow-hidden mb-4">
                <img src={photo(video.thumbnail, 800)} alt={getLocalized(video, 'title')} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" referrerPolicy="no-referrer" />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <div className="w-16 h-16 rounded-full border-2 border-white flex items-center justify-center">
                    <Play fill="white" size={24} />
                  </div>
                </div>
                <div className="absolute bottom-4 right-4 bg-black/80 px-2 py-1 text-[10px] tracking-widest">{video.duration}</div>
              </div>
              <h3 className="font-serif text-xl mb-1 group-hover:text-gold transition-colors">{getLocalized(video, 'title')}</h3>
              <p className="text-gray-500 text-xs uppercase tracking-widest">{getLocalized(video, 'category')}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export const ArticlesGrid = () => {
  const { data: allArticles, loading } = useArticles();
  const articles = allArticles.filter(a => !a.isHidden);
  const { t, i18n } = useTranslation();
  const lang = toLang(i18n.language);
  const getLocalized = useLocalizedField();

  if (loading || articles.length === 0) return null;

  return (
    <section id="articles" className="py-24 bg-gray-50">
      <div className="container-custom">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-serif mb-4">{t('featured_articles')}</h2>
          <div className="w-20 h-[1px] bg-gold mx-auto" />
        </div>
        <div className="editorial-grid">
          <div className="md:col-span-8">
            <Link to={articlePath(articles[0])} className="group block">
              <div className="relative overflow-hidden aspect-[16/9] mb-6 bg-gray-100">
                <img 
                  src={articleImage(articles[0].image, 1200)} 
                  alt={getLocalized(articles[0], 'title')} 
                  className="w-full h-full object-cover object-[50%_15%] transition-transform duration-700 group-hover:scale-105" 
                  referrerPolicy="no-referrer" 
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = DEFAULT_COVER;
                  }}
                />
                <div className="absolute top-6 left-6 bg-burgundy text-white px-4 py-1 text-[10px] uppercase tracking-widest">{categoryLabel(articles[0].category, lang)}</div>
              </div>
              <h3 className="text-3xl md:text-4xl font-serif mb-4 group-hover:text-burgundy transition-colors">{getLocalized(articles[0], 'title')}</h3>
              <p className="text-gray-600 mb-6 line-clamp-2">{getLocalized(articles[0], 'excerpt')}</p>
              <div className="flex items-center gap-4 text-[10px] uppercase tracking-[0.2em] text-gray-400">
                <span>{t('dashboard_by', 'By')} {articles[0].author}</span>
                <span className="w-1 h-1 bg-gold rounded-full" />
                <span>{displayDate(articles[0], lang)}</span>
              </div>
            </Link>
          </div>
          <div className="md:col-span-4 space-y-12">
            {articles.slice(1, 3).map((article) => (
              <Link key={article.id} to={articlePath(article)} className="group block">
                <div className="relative overflow-hidden aspect-video mb-4 bg-gray-100">
                  <img 
                    src={articleImage(article.image, 800)} 
                    loading="lazy"
                    alt={getLocalized(article, 'title')} 
                    className="w-full h-full object-cover object-[50%_15%] transition-transform duration-700 group-hover:scale-105" 
                    referrerPolicy="no-referrer" 
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = DEFAULT_COVER;
                    }}
                  />
                  {article.isPremium && <div className="absolute top-4 right-4 bg-gold text-black-rich p-2"><Crown size={12} /></div>}
                </div>
                <h4 className="text-xl font-serif mb-2 group-hover:text-burgundy transition-colors">{getLocalized(article, 'title')}</h4>
                <div className="flex items-center gap-3 text-[9px] uppercase tracking-widest text-gray-400">
                  <span>{categoryLabel(article.category, lang)}</span>
                  <span className="w-1 h-1 bg-gold rounded-full" />
                  <span>{displayDate(article, lang)}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export const PortraitOfMonth = () => {
  const { t } = useTranslation();
  return (
    <section id="portrait" className="bg-black-rich text-white">
      <div className="container-custom py-20 md:py-28 grid md:grid-cols-12 gap-12 items-center">
        <img src={photo('/photos/odette-ottou.jpg', 1000)} alt="Odette Crescence Ottou, maire de Bikok" loading="lazy" className="md:col-span-5 w-full max-w-md mx-auto aspect-[4/5] object-cover object-top" />
        <div className="md:col-span-7">
          <span className="text-gold uppercase tracking-[0.3em] text-xs mb-6 block">{t('portrait_month')}</span>
          <h2 className="text-4xl md:text-6xl font-serif mb-8 leading-tight">Odette Crescence Ottou</h2>
          <p className="text-gray-300 text-lg mb-10 leading-relaxed italic">« {t('ottou_quote')} »</p>
          <Link to={`/articles/${id002('ottou')}`} className="btn-gold">{t('read_portrait')}</Link>
        </div>
      </div>
    </section>
  );
};

export const EventsSection = () => {
  const { data: events, loading } = useFirestoreCollection<Event>('events');
  const { t } = useTranslation();
  const getLocalized = useLocalizedField();
  const event = events.filter(e => !isPastEvent(e)).sort((a, b) => (parseDate(a.date)?.getTime() ?? Infinity) - (parseDate(b.date)?.getTime() ?? Infinity))[0];
  const target = event ? parseDate(event.date) : null;
  const [now, setNow] = React.useState(Date.now());
  React.useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);
  const left = target ? Math.max(0, target.getTime() - now) : 0;

  if (loading || !event) return null;

  return (
    <section id="events" className="py-24 bg-white">
      <div className="container-custom">
        <div className="flex flex-col md:flex-row justify-between items-center mb-16 gap-8">
          <div>
            <h2 className="text-4xl md:text-5xl font-serif mb-2">{t('events')}</h2>
            <p className="text-burgundy uppercase tracking-widest text-xs font-bold">{t('dont_miss')}</p>
          </div>
          {left > 0 && <div className="flex gap-6 text-center">
            {[{ label: t('days'), val: Math.floor(left / 86400000) }, { label: t('hours'), val: Math.floor(left / 3600000) % 24 }, { label: t('minutes'), val: Math.floor(left / 60000) % 60 }].map((item) => (
              <div key={item.label} className="bg-gray-50 border border-gray-100 p-4 min-w-[80px]">
                <div className="text-2xl font-serif text-burgundy">{item.val}</div>
                <div className="text-[9px] uppercase tracking-widest text-gray-400">{item.label}</div>
              </div>
            ))}
          </div>}
        </div>
        <div className="relative group overflow-hidden">
          <img src={photo(event.image, 1600)} alt={getLocalized(event, 'title')} className="w-full h-[500px] object-cover transition-transform duration-1000 group-hover:scale-105" referrerPolicy="no-referrer" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex items-end p-12">
            <div className="text-white max-w-2xl">
              <div className="flex items-center gap-6 mb-6 text-gold uppercase tracking-widest text-xs">
                <span className="flex items-center gap-2"><Calendar size={14} /> {getLocalized(event, 'date')}</span>
              </div>
              <h3 className="text-4xl md:text-5xl font-serif mb-6">{getLocalized(event, 'title')}</h3>
              <p className="text-gray-300 mb-8">{getLocalized(event, 'description')}</p>
              <Link to="/events" className="btn-premium">{t('book_place')}</Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export const ContactSection = () => {
  const { t } = useTranslation();
  const [formData, setFormData] = React.useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [sending, setSending] = React.useState(false);
  const [sent, setSent] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending) return;
    
    setSending(true);
    setError(null);
    
    try {
      // Basic validation
      if (!formData.name || !formData.email || !formData.subject || !formData.message) {
        throw new Error(t('fill_all_fields'));
      }

      await addDoc(collection(db, 'messages'), {
        ...formData,
        createdAt: serverTimestamp(),
        status: 'new'
      });
      
      setSent(true);
      setFormData({ name: '', email: '', phone: '', subject: '', message: '' });
      
      // Reset success message after 10 seconds
      setTimeout(() => setSent(false), 10000);
    } catch (err: any) {
      console.error("Error sending message:", err);
      try {
        handleFirestoreError(err, OperationType.CREATE, 'messages');
      } catch (firestoreErr: any) {
        setError(firestoreErr.message || t('error_sending_message'));
      }
    } finally {
      setSending(false);
    }
  };

  const [error, setError] = React.useState<string | null>(null);

  return (
    <section id="contact" className="py-24 bg-gray-50">
      <div className="container-custom">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
          <div>
            <span className="text-burgundy uppercase tracking-widest text-xs font-bold mb-4 block">{t('contact_us')}</span>
            <h2 className="text-4xl md:text-5xl font-serif mb-8">{t('talk_about')} <span className="italic text-gold">{t('impact')}</span></h2>
            <p className="text-gray-600 mb-12 leading-relaxed">
              {t('contact_description')}
            </p>

            <div className="space-y-8">
              <div className="flex items-start gap-6">
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm text-gold flex-none">
                  <MapPin size={20} />
                </div>
                <div>
                  <h4 className="font-serif text-lg mb-1">{t('headquarters')}</h4>
                  <p className="text-gray-500 text-sm">Yaoundé, Cameroun</p>
                </div>
              </div>
              <div className="flex items-start gap-6">
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm text-gold flex-none">
                  <Phone size={20} />
                </div>
                <div>
                  <h4 className="font-serif text-lg mb-1">{t('phone')}</h4>
                  <p className="text-gray-500 text-sm">+237 697 061 084</p>
                </div>
              </div>
              <div className="flex items-start gap-6">
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm text-gold flex-none">
                  <MailIcon size={20} />
                </div>
                <div>
                  <h4 className="font-serif text-lg mb-1">{t('email')}</h4>
                  <p className="text-gray-500 text-sm">contact@womenimpactlevel.com</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white p-8 md:p-12 shadow-2xl rounded-sm">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-gray-400">{t('full_name')}</label>
                  <input 
                    required
                    type="text" 
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="w-full border-b border-gray-200 py-3 focus:outline-none focus:border-gold transition-colors text-sm"
                    placeholder={t('your_name')}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-gray-400">{t('email')}</label>
                  <input 
                    required
                    type="email" 
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    className="w-full border-b border-gray-200 py-3 focus:outline-none focus:border-gold transition-colors text-sm"
                    placeholder="votre@email.com"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-gray-400">{t('phone_whatsapp')}</label>
                  <input 
                    type="tel" 
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    className="w-full border-b border-gray-200 py-3 focus:outline-none focus:border-gold transition-colors text-sm"
                    placeholder="+237 ..."
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-gray-400">{t('subject')}</label>
                  <input 
                    required
                    type="text" 
                    value={formData.subject}
                    onChange={(e) => setFormData({...formData, subject: e.target.value})}
                    className="w-full border-b border-gray-200 py-3 focus:outline-none focus:border-gold transition-colors text-sm"
                    placeholder={t('what_talk_about')}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest font-bold text-gray-400">{t('message')}</label>
                <textarea 
                  required
                  rows={4}
                  value={formData.message}
                  onChange={(e) => setFormData({...formData, message: e.target.value})}
                  className="w-full border-b border-gray-200 py-3 focus:outline-none focus:border-gold transition-colors text-sm resize-none"
                  placeholder={t('your_message_here')}
                />
              </div>
              <button 
                disabled={sending}
                className="btn-premium w-full py-4 flex items-center justify-center gap-3 disabled:opacity-50"
              >
                {sending ? <Loader2 className="animate-spin" size={18} /> : <Send size={18} />}
                {sending ? t('sending') : t('send_message')}
              </button>
              {sent && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 bg-green-50 border border-green-100 rounded-lg"
                >
                  <p className="text-green-700 text-center text-xs font-bold uppercase tracking-widest">
                    {t('message_sent_success')}
                  </p>
                </motion.div>
              )}
              {error && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 bg-red-50 border border-red-100 rounded-lg"
                >
                  <p className="text-red-700 text-center text-[10px] font-bold uppercase tracking-widest">
                    {error.includes('{') ? t('permission_error') : error}
                  </p>
                </motion.div>
              )}
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};
