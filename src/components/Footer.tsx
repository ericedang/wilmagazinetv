import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { SocialLinks } from './SocialLinks';
import { addDoc, collection, db, serverTimestamp } from '../firebase';

export default function Footer() {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');

  // L'inscription arrive dans la messagerie du tableau de bord, comme les demandes de contact.
  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === 'sending') return;
    setStatus('sending');
    try {
      await addDoc(collection(db, 'messages'), {
        name: email, email, subject: 'Newsletter', message: 'Inscription à la newsletter depuis le site.',
        status: 'new', createdAt: serverTimestamp(),
      });
      setEmail('');
      setStatus('done');
    } catch (error) {
      console.error('Newsletter :', error);
      setStatus('error');
    }
  };
  
  return (
    <footer className="bg-black-rich text-white pt-20 pb-10">
      <div className="container-custom">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 mb-16">
          {/* Brand Section */}
          <div className="md:col-span-4">
            <h4 className="font-serif text-lg mb-6 text-gold">{t('contact')}</h4>
            <p className="text-gray-400 text-sm mb-4 leading-relaxed">
              WOMEN IMPACT MEDIA GROUP<br />
              Yaoundé, Cameroun<br />
              Tél: +237 697 061 084<br />
              Email: <a href="mailto:contact@womenimpactlevel.com" className="hover:text-gold transition-colors">contact@womenimpactlevel.com</a><br />
              Web: <Link to="/" className="hover:text-gold transition-colors">wilmagazinetv.com</Link>
            </p>
            <SocialLinks className="mt-6 text-gray-300" />
          </div>

          {/* Links Sections */}
          <div className="md:col-span-2">
            <h4 className="font-serif text-lg mb-6 text-gold">{t('magazine')}</h4>
            <ul className="space-y-4 text-sm text-gray-400">
              <li><Link to="/magazine" className="hover:text-white transition-colors">{t('latest_magazine')}</Link></li>
              <li><Link to="/magazine" className="hover:text-white transition-colors">{t('archives')}</Link></li>
              <li><Link to="/subscribe" className="hover:text-white transition-colors">{t('subscribe')}</Link></li>
              <li><Link to="/articles" className="hover:text-white transition-colors">{t('articles')}</Link></li>
              <li><Link to="/partenaires" className="hover:text-white transition-colors">{t('partners')}</Link></li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h4 className="font-serif text-lg mb-6 text-gold">{t('tv')} & {t('videos')}</h4>
            <ul className="space-y-4 text-sm text-gray-400">
              <li><Link to="/tv" className="hover:text-white transition-colors">{t('live_tv')}</Link></li>
              <li><Link to="/tv" className="hover:text-white transition-colors">{t('replay')}</Link></li>
              <li><Link to="/tv" className="hover:text-white transition-colors">{t('interviews')}</Link></li>
              <li><Link to="/tv" className="hover:text-white transition-colors">{t('documentaries')}</Link></li>
            </ul>
          </div>

          {/* Newsletter Section */}
          <div className="md:col-span-4">
            <h4 className="font-serif text-lg mb-6 text-gold">{t('newsletter')}</h4>
            <p className="text-gray-400 text-sm mb-6">
              {t('newsletter_description')}
            </p>
            <form className="flex" onSubmit={handleNewsletter}>
              <input 
                type="email" 
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-label={t('your_email')}
                placeholder={t('your_email')} 
                className="bg-white/5 border border-white/10 px-4 py-3 text-sm w-full focus:outline-none focus:border-gold transition-colors"
              />
              <button disabled={status === 'sending'} aria-label={t('subscribe')} className="bg-gold text-black-rich px-6 py-3 hover:bg-white transition-colors disabled:opacity-50">
                <Mail size={20} />
              </button>
            </form>
            <p role="status" className="text-sm mt-3 text-gold min-h-5">
              {status === 'done' && t('newsletter_done')}
              {status === 'error' && t('newsletter_error')}
            </p>
          </div>
        </div>

        <div className="pt-10 border-t border-white/10 flex flex-col md:flex-row justify-between items-center text-[10px] uppercase tracking-widest text-gray-500 space-y-4 md:space-y-0">
          <p>{t('footer_text')}</p>
          <Link to="/conditions-de-vente" className="hover:text-white transition-colors">{t('terms_of_sale')}</Link>
        </div>
      </div>
    </footer>
  );
}
