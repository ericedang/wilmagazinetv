import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { NOT_FOUND, PAGES, SITE_URL, withLang } from '../lib/seo';
import { toLang } from '../lib/content';

const setMeta = (selector: string, attr: string, value: string) =>
  document.head.querySelector(selector)?.setAttribute(attr, value);

/** Tient à jour titre, description et adresse officielle quand on change de page sans recharger. */
export function useSeo(meta: { title: string; description: string; path: string } | null) {
  useEffect(() => {
    if (!meta) return;
    const url = SITE_URL + meta.path;
    document.title = meta.title;
    setMeta('meta[name="description"]', 'content', meta.description);
    setMeta('link[rel="canonical"]', 'href', url);
    setMeta('meta[property="og:title"]', 'content', meta.title);
    setMeta('meta[property="og:description"]', 'content', meta.description);
    setMeta('meta[property="og:url"]', 'content', url);
  }, [meta?.title, meta?.description, meta?.path]);
}

export default function Seo() {
  const { pathname } = useLocation();
  const { i18n } = useTranslation();
  const lang = toLang(i18n.language);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  const isArticle = pathname.startsWith('/articles/'); // l'article gère lui-même son titre
  const page = pathname === '/dashboard'
    ? { title: 'Mon compte | WIL Magazine', description: '' }
    : (PAGES[pathname]?.[lang] ?? NOT_FOUND[lang]);
  useSeo(isArticle ? null : { ...page, path: withLang(pathname, lang) });
  return null;
}
