// Fonctions pures, partagées par le site et par le serveur (pas de React ni de Firebase ici).
export type Lang = 'fr' | 'en' | 'es';

export const slugify = (text: string) =>
  text
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
    .replace(/-+$/, '');

/** /articles/titre-de-l-article-IDENTIFIANT : lisible, et l'identifiant suffit à retrouver l'article. */
export const articlePath = (a: { id: string; title?: string }) => {
  const slug = slugify(a.title || '');
  return `/articles/${slug ? `${slug}-` : ''}${a.id}`;
};

/** Accepte les nouvelles adresses comme les anciennes (/articles/IDENTIFIANT). */
export const articleIdFromParam = (param: string) => param.match(/(?:^|-)([A-Za-z0-9]{20})$/)?.[1] ?? param;

const MONTHS: Record<string, number> = {
  janvier: 0, fevrier: 1, mars: 2, avril: 3, mai: 4, juin: 5, juillet: 6, aout: 7, septembre: 8, octobre: 9, novembre: 10, decembre: 11,
  january: 0, february: 1, march: 2, april: 3, may: 4, june: 5, july: 6, august: 7, september: 8, october: 9, november: 10, december: 11,
};

/** Lit « 20 Juin 2026 », « May 5, 2026 » ou « 2026-06-20 ». Renvoie null si la date n'est pas comprise. */
export const parseDate = (text?: string): Date | null => {
  if (!text) return null;
  const clean = text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const iso = clean.match(/(\d{4})-(\d{2})-(\d{2})/);
  if (iso) return new Date(+iso[1], +iso[2] - 1, +iso[3]);
  const month = Object.keys(MONTHS).find(m => new RegExp(`\\b${m}\\b`).test(clean));
  const year = clean.match(/\b(20\d{2})\b/);
  // Le dernier jour cité compte : « 20 au 22 juin » se termine le 22.
  const days = clean.replace(/\b20\d{2}\b/g, '').match(/\b\d{1,2}\b/g);
  if (!month || !year || !days) return null;
  return new Date(+year[1], MONTHS[month], +days[days.length - 1]);
};

/** Un événement est passé le lendemain de sa date. Une date illisible n'est jamais déclarée passée. */
export const isPastEvent = (e: { date?: string }, now = new Date()) => {
  const d = parseDate(e.date);
  return !!d && now.getTime() >= new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime();
};

/** Lien d'exemple laissé par l'outil de création du site : ce n'est pas une émission de WIL TV. */
export const isPlaceholderVideo = (v: { videoUrl?: string }) => !v.videoUrl || v.videoUrl.includes('dQw4w9WgXcQ');

/** Photos tirées au hasard (picsum) : sans rapport avec l'article, elles sont remplacées par la couverture WIL. */
export const DEFAULT_COVER = '/couverture-wil.png';
export const articleImage = (url: string | undefined, width: number) => {
  if (!url || url.includes('picsum.photos')) return DEFAULT_COVER;
  return url.replace(/(res\.cloudinary\.com\/[^/]+\/image\/upload\/)(?=v\d+\/)/, `$1f_auto,q_auto,c_limit,w_${width}/`);
};

const CATEGORIES: Record<string, Record<Lang, string>> = {
  society: { fr: 'Société', en: 'Society', es: 'Sociedad' },
  cooperation: { fr: 'Coopération', en: 'Cooperation', es: 'Cooperación' },
  business: { fr: 'Business', en: 'Business', es: 'Negocios' },
  inspiration: { fr: 'Inspiration', en: 'Inspiration', es: 'Inspiración' },
  leadership: { fr: 'Leadership', en: 'Leadership', es: 'Liderazgo' },
  culture: { fr: 'Culture', en: 'Culture', es: 'Cultura' },
};
export const categoryLabel = (category: string | undefined, lang: Lang) =>
  CATEGORIES[(category || '').toLowerCase()]?.[lang] ?? category ?? '';

/** createdAt vaut un Timestamp Firestore dans le navigateur, un texte ISO sur le serveur. */
export const publishedAt = (a: { createdAt?: any; date?: string }): Date | null => {
  const c = a.createdAt;
  const d = c?.toDate ? c.toDate() : typeof c === 'string' ? new Date(c) : null;
  return d && !isNaN(d.getTime()) ? d : parseDate(a.date);
};
export const displayDate = (a: { createdAt?: any; date?: string }, lang: Lang) => {
  const d = parseDate(a.date) || publishedAt(a);
  return d ? d.toLocaleDateString({ fr: 'fr-FR', en: 'en-GB', es: 'es-ES' }[lang], { day: 'numeric', month: 'long', year: 'numeric' }) : a.date || '';
};

export const toLang = (value?: string | null): Lang => {
  const l = (value || '').slice(0, 2).toLowerCase();
  return l === 'en' || l === 'es' ? l : 'fr';
};
