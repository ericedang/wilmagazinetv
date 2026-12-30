// Titres et descriptions de chaque page, utilisés par le serveur (Google, partages) et par le site.
import type { Lang } from './content';

export const SITE_URL = 'https://wilmagazinetv.com';
export const SITE_NAME = 'WIL Magazine – Women Impact Level';

type Meta = { title: string; description: string };
export const PAGES: Record<string, Record<Lang, Meta>> = {
  '/': {
    fr: { title: 'WIL Magazine – Women Impact Level, Cameroun', description: 'Le magazine et la web TV du leadership féminin au Cameroun et en Afrique : portraits, entrepreneuriat, culture, société et événements.' },
    en: { title: "WIL Magazine – Women Impact Level, Cameroon", description: "The magazine and web TV on women's leadership in Cameroon and Africa: portraits, business, culture, society and events." },
    es: { title: 'WIL Magazine – Women Impact Level, Camerún', description: 'La revista y web TV del liderazgo femenino en Camerún y África: retratos, emprendimiento, cultura, sociedad y eventos.' },
  },
  '/magazine': {
    fr: { title: 'Le magazine : lire les numéros | WIL Magazine Cameroun', description: "Lisez WIL Magazine, « Le monde au féminin » : l'éditorial de Josseline Namekong, le premier numéro d'avril 2026 et les prochaines éditions." },
    en: { title: 'The magazine: read the issues | WIL Magazine Cameroon', description: "Read WIL Magazine: Josseline Namekong's editorial, the first issue of April 2026 and the editions to come." },
    es: { title: 'La revista: leer los números | WIL Magazine Camerún', description: 'Lea WIL Magazine: el editorial de Josseline Namekong, el primer número de abril de 2026 y las próximas ediciones.' },
  },
  '/tv': {
    fr: { title: 'WIL TV : interviews et reportages au féminin | WIL Magazine', description: 'WIL TV donne la parole aux femmes qui agissent : interviews, documentaires, masterclass et reportages du Cameroun et d’Afrique.' },
    en: { title: 'WIL TV: interviews and reports | WIL Magazine', description: 'WIL TV gives the floor to women who act: interviews, documentaries, masterclasses and reports from Cameroon and Africa.' },
    es: { title: 'WIL TV: entrevistas y reportajes | WIL Magazine', description: 'WIL TV da la palabra a las mujeres que actúan: entrevistas, documentales, clases magistrales y reportajes de Camerún y África.' },
  },
  '/articles': {
    fr: { title: 'Articles et portraits de femmes leaders | WIL Magazine Cameroun', description: "Portraits de femmes d'exception, entrepreneuriat, droits, science et culture : tous les articles de WIL Magazine, au Cameroun et en Afrique." },
    en: { title: 'Articles and portraits of women leaders | WIL Magazine Cameroon', description: 'Portraits of outstanding women, business, rights, science and culture: all WIL Magazine articles, from Cameroon and Africa.' },
    es: { title: 'Artículos y retratos de mujeres líderes | WIL Magazine Camerún', description: 'Retratos de mujeres excepcionales, emprendimiento, derechos, ciencia y cultura: todos los artículos de WIL Magazine.' },
  },
  '/events': {
    fr: { title: 'Événements et rencontres de femmes leaders | WIL Magazine Cameroun', description: 'Sommets, masterclass et rencontres organisés par Women Impact Level à Yaoundé et au Cameroun : dates, lieux et réservations.' },
    en: { title: 'Events for women leaders | WIL Magazine Cameroon', description: 'Summits, masterclasses and meetings held by Women Impact Level in Yaoundé and Cameroon: dates, venues and bookings.' },
    es: { title: 'Eventos de mujeres líderes | WIL Magazine Camerún', description: 'Cumbres, clases magistrales y encuentros de Women Impact Level en Yaundé y Camerún: fechas, lugares y reservas.' },
  },
  '/galeries': {
    fr: { title: 'Galerie photo des événements | WIL Magazine Cameroun', description: 'Revivez en images les événements de Women Impact Level et de WIL Magazine au Cameroun.' },
    en: { title: 'Event photo gallery | WIL Magazine Cameroon', description: 'Relive the events of Women Impact Level and WIL Magazine in Cameroon in pictures.' },
    es: { title: 'Galería de fotos de los eventos | WIL Magazine Camerún', description: 'Reviva en imágenes los eventos de Women Impact Level y WIL Magazine en Camerún.' },
  },
  '/partenaires': {
    fr: { title: 'Nos partenaires et annonceurs | WIL Magazine Cameroun', description: 'Banque, assurance, beauté, événementiel, formation : découvrez les partenaires de WIL Magazine, leurs offres et leurs coordonnées.' },
    en: { title: 'Our partners and advertisers | WIL Magazine Cameroon', description: 'Banking, insurance, beauty, events, training: discover the partners of WIL Magazine, their offers and contact details.' },
    es: { title: 'Nuestros socios y anunciantes | WIL Magazine Camerún', description: 'Banca, seguros, belleza, eventos, formación: descubra a los socios de WIL Magazine, sus ofertas y sus datos de contacto.' },
  },
  '/conditions-de-vente': {
    fr: { title: 'Conditions de vente et de remboursement | WIL Magazine', description: 'Paiement, livraison, annulation, remboursement et vie privée : les conditions de vente de WIL Magazine, à Yaoundé, au Cameroun.' },
    en: { title: 'Terms of sale and refunds | WIL Magazine', description: 'Payment, delivery, cancellation, refunds and privacy: the terms of sale of WIL Magazine, Yaoundé, Cameroon.' },
    es: { title: 'Condiciones de venta y reembolso | WIL Magazine', description: 'Pago, entrega, cancelación, reembolsos y privacidad: las condiciones de venta de WIL Magazine, Yaundé, Camerún.' },
  },
  '/subscribe': {
    fr: { title: "S'abonner à WIL Magazine : 1 500 FCFA par mois", description: 'Abonnez-vous à WIL Magazine dès 1 500 FCFA par mois ou 15 000 FCFA par an : articles réservés, magazine numérique et vidéos.' },
    en: { title: 'Subscribe to WIL Magazine: 1,500 FCFA per month', description: 'Subscribe to WIL Magazine from 1,500 FCFA per month or 15,000 FCFA per year: members-only articles, digital magazine and videos.' },
    es: { title: 'Suscribirse a WIL Magazine: 1 500 FCFA al mes', description: 'Suscríbase a WIL Magazine desde 1 500 FCFA al mes o 15 000 FCFA al año: artículos reservados, revista digital y vídeos.' },
  },
};
export const NOT_FOUND: Record<Lang, Meta> = {
  fr: { title: 'Page introuvable | WIL Magazine', description: "Cette page n'existe pas ou n'existe plus." },
  en: { title: 'Page not found | WIL Magazine', description: 'This page does not exist or no longer exists.' },
  es: { title: 'Página no encontrada | WIL Magazine', description: 'Esta página no existe o ya no existe.' },
};
export const withLang = (path: string, lang: Lang) => (lang === 'fr' ? path : `${path}?lang=${lang}`);
export const shorten = (text: string, max = 158) => {
  const clean = text.replace(/\s+/g, ' ').trim();
  return clean.length <= max ? clean : clean.slice(0, max - 1).replace(/\s+\S*$/, '') + '…';
};
