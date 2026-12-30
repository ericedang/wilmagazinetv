// Le site n'utilise que des photos parues dans WIL Mag (dossier public/photos).
// Chaque ancienne image est remplacée par la photo du magazine qui correspond au sujet.
// Une image ajoutée plus tard depuis le tableau de bord s'affiche normalement.
export const DEFAULT_COVER = '/couverture-wil.png';

const REPLACED: [string, string][] = [
  // Articles du N°001 : photo principale
  ['IMG_8706.JPG_fg9pdw', 'agathe-belobo'], ['WhatsApp_Image_2026-03-27_at_6.57.05_PM_wpsji8', 'ufea-kouemou'],
  ['fgb_vwlwph', 'apifed-foret'], ['seed/camerounculture/', 'cameroun-chutes'], ['WhatsApp_Image_2026-16_at_16.13.45_bastxv', 'droits-des-femmes'],
  ['seed/guineeequatorialewil/', 'guinee-equatoriale'], ['seed/madamemvondo/', 'mvondo'], ['WhatsApp_Image_2026-04-16_16.13.46_xbxywx', 'entrepreneuriat'],
  ['seed/salomemetogo/', 'metogo'], ['Rose_LEKE_aerw5u', 'rose-leke'],
  // Articles du N°001 : photo dans le texte
  ['seed/agathebelobo/', 'agathe-belobo-miss'], ['seed/ufeakouemoucoach/', 'ufea-kouemou-festival'], ['seed/apifedcommunity/', 'apifed-portrait'],
  ['seed/culturecameroun/', 'cameroun-artisanat'], ['seed/womensrights/', 'wistup-groupe'], ['seed/guineeequatoriale/', 'guinee-equatoriale-rencontre'],
  ['seed/crecheenfants/', 'mvondo-creche'], ['seed/entrepreneurshipafrica/', 'entrepreneuriat-atelier'], ['seed/femmepolitique/', 'metogo-portrait'],
  ['seed/scienceafrica/', 'rose-leke-portrait'],
  // Éditorial et sections de l'accueil
  ['file_00000000a17872468f9586adbb2c9d91', 'josseline-namekong'],
  ['photo-1573164713988', 'atelier-marque'], ['photo-1573496359142', 'lucie-matsouaka'], ['photo-1589156280159', 'atelier-public'],
  ['photo-1544027993', 'wistup-groupe'], ['photo-1531482615713', 'tontine-groupe'], ['photo-1511795409834', 'atelier-panel'],
  ['photo-1506126613408', 'lucie-conference'], ['photo-1490730141103', 'cameroun-chutes'],
];

/** Adresse d'une image du site, à la bonne taille. Les photos d'illustration restantes deviennent la couverture WIL. */
export const photo = (url: string | undefined, width = 1200): string => {
  if (!url) return DEFAULT_COVER;
  const known = REPLACED.find(([part]) => url.includes(part));
  const src = known ? `/photos/${known[1]}.jpg` : url;
  if (src.startsWith('/photos/')) return width <= 800 ? src.replace(/\.jpg$/, '-m.jpg') : src;
  if (/picsum\.photos|images\.unsplash\.com/.test(src)) return DEFAULT_COVER;
  return src.replace(/(res\.cloudinary\.com\/[^/]+\/image\/upload\/)(?=v\d+\/)/, `$1f_auto,q_auto,c_limit,w_${width}/`);
};
