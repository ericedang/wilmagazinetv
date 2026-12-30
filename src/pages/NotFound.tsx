import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function NotFound() {
  const { t } = useTranslation();
  return (
    <div className="pt-40 pb-32 container-custom text-center min-h-[70vh]">
      <p className="text-gold font-serif text-6xl mb-6">404</p>
      <h1 className="text-4xl md:text-5xl font-serif mb-6">{t('page_not_found')}</h1>
      <p className="text-gray-600 mb-10">{t('page_not_found_desc')}</p>
      <div className="flex flex-wrap justify-center gap-4">
        <Link to="/" className="btn-premium">{t('home')}</Link>
        <Link to="/articles" className="btn-gold">{t('all_articles')}</Link>
      </div>
    </div>
  );
}
