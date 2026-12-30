// Partenaires et annonceurs de WIL Mag. Textes et coordonnées viennent du magazine.
// Affiches de Jeune & Jolie, M.L Mamto, Paule & Océane et Nel’s : créées par WIL Mag, absentes des numéros imprimés.
// Le tableau de bord (settings/partenaires) peut ajouter, corriger ou masquer un partenaire.
export interface PartnerAd { src: string; wide?: boolean }
export interface Partner {
  id: string;
  name: string;
  sector: string;
  text?: string;
  logo: string;
  ads: PartnerAd[];
  phones?: string[];
  whatsapp?: string;
  email?: string;
  site?: string;
  address?: string;
}
export interface PartnerSettings { items?: Partner[]; hidden?: string[] }

const A = '/annonceurs/';
const logo = (id: string) => `${A}logo-${id}.png`;
const ad = (id: string, wide = false): PartnerAd => ({ src: `${A}${id}.jpg`, wide });

export const PARTNERS: Partner[] = [
  { id: 'nsia', name: 'NSIA Assurances', sector: 'Assurance', logo: logo('nsia'), ads: ['nsia', 'nsia-2', 'nsia-3', 'nsia-4', 'nsia-5'].map(x => ad(x)),
    text: 'NSIA Tontines : une solution d’assurance pensée pour les tontines, les associations et les groupes d’épargne.',
    whatsapp: '+237 640 65 75 03', email: 'infos@groupensia.com', site: 'https://www.groupensia.com' },
  { id: 'oapi', name: 'OAPI', sector: 'Propriété intellectuelle', logo: logo('oapi'), ads: [ad('oapi')],
    text: 'Organisation Africaine de la Propriété Intellectuelle. Protéger et promouvoir la propriété intellectuelle depuis 1962, dans 17 États membres.' },
  { id: 'bange', name: 'BANGE Bank Cameroun', sector: 'Banque', logo: logo('bange'), ads: [ad('bange')],
    text: 'La banque de tous. Envoyez et recevez de l’argent dans le monde à travers tout son réseau d’agences.',
    site: 'https://www.bangecmr.com', address: 'Agences à Douala, Yaoundé, Kribi, Sangmélima et Kye-Ossi' },
  { id: 'mmgate', name: 'MMGate', sector: 'Mobile Money', logo: logo('mmgate'), ads: [ad('mmgate', true)],
    text: 'Votre passerelle Mobile Money : d’Orange Money à MTN MoMo, sans bouger de votre chaise.', site: 'https://www.mmgate.org' },
  { id: 'afro-nature', name: 'Afro Nature', sector: 'Cosmétiques', logo: logo('afro-nature'), ads: [ad('afro-nature')],
    text: 'L’essence de la beauté. Découvrez la gamme Teint Caramel.',
    phones: ['+237 690 52 55 97', '+237 699 67 63 64', '+237 672 63 70 78', '+237 697 35 82 26', '+33 6 50 54 59 14'],
    address: 'Bafoussam, entre la pharmacie Madelon et la direction générale de Canal+ Horizon. Aussi à Dschang, à Yaoundé et en France.' },
  { id: 'peps', name: 'Peps Kombucha', sector: 'Boissons', logo: logo('peps'), ads: [ad('peps')],
    text: 'Simple, naturel, efficace. En bouteille de 500 ml ou de 1 litre.', phones: ['+237 651 89 21 22'] },
  { id: 'sunrise', name: 'Sunrise Appart', sector: 'Appartements meublés', logo: logo('sunrise'), ads: [ad('sunrise', true)],
    text: 'Appartements meublés de haut standing : deux chambres climatisées, cuisine équipée, salon moderne et parking.',
    phones: ['+237 651 79 11 22'], address: 'Yaoundé, Montesquieu, Mvog Ada (face au Mirador Hôtel)' },
  { id: 'innovevent', name: 'InnovEvent', sector: 'Événementiel', logo: logo('innovevent'), ads: [ad('innovevent', true)],
    text: 'Décoration d’intérieur, mariages et cérémonies, événements d’entreprise, traiteur et réception.', phones: ['+237 673 00 39 93'] },
  { id: 'acamed', name: 'ACAMED', sector: 'Formation', logo: logo('acamed'), ads: [ad('acamed', true), ad('acamed-2')],
    text: 'Académie des Métiers de l’Événementiel, du Design et du Digital. Formations d’un mois, de quatre mois ou d’un an.',
    phones: ['+237 673 00 39 93', '+237 683 81 16 59'] },
  { id: 'wistup', name: 'WISTUP – Women Impact Stand Up', sector: 'Association', logo: logo('wistup'), ads: [ad('wistup')],
    text: 'Se lever, s’unir, impacter : une association qui accompagne les femmes vers l’excellence et l’autonomie.',
    phones: ['+237 671 03 38 96'], email: 'womanimpactstandup@gmail.com' },
  { id: 'minproff', name: 'MINPROFF', sector: 'Ministère de la Promotion de la Femme et de la Famille', logo: logo('minproff'), ads: [] },
  { id: 'jeune-jolie', name: 'Jeune & Jolie', sector: 'Bien-être intérieur et physique', logo: logo('jeune-jolie'), ads: [ad('jeune-jolie')],
    text: 'La référence du bien-être intérieur et physique : un institut de soins et une académie qui forme aux métiers du bien-être.' },
  { id: 'ml-mamto', name: 'M.L Mamto', sector: 'Maison de couture', logo: logo('ml-mamto'), ads: [ad('ml-mamto')],
    text: 'L’élégance au service de l’indépendance : atelier de couture solidaire et centre de formation professionnelle en haute couture, stylisme et modélisme.' },
  { id: 'paule-oceane', name: 'Paule & Océane', sector: 'Prêt-à-porter', logo: logo('paule-oceane'), ads: [ad('paule-oceane')] },
  { id: 'nels', name: 'Nel’s', sector: 'Partenaire du magazine', logo: logo('nels'), ads: [ad('nels')] },
];

/** Liste complète : les fiches du tableau de bord remplacent celles d'ici qui portent le même identifiant. */
export const everyPartner = (s?: PartnerSettings | null): Partner[] => {
  const items = (s?.items || []).filter(p => p?.id && p.name).map(p => ({ ...p, ads: p.ads || [] }));
  return [...PARTNERS.map(p => items.find(i => i.id === p.id) || p), ...items.filter(i => !PARTNERS.some(p => p.id === i.id))];
};
export const visiblePartners = (s?: PartnerSettings | null) => everyPartner(s).filter(p => !s?.hidden?.includes(p.id));

export const small = (src: string) => (src.startsWith(A) ? src.replace(/\.jpg$/, '-m.jpg') : src);
export const safeSite = (url?: string) => (url && /^https?:\/\/\S+\.\S+/.test(url.trim()) ? url.trim() : undefined);
export const digits = (phone: string) => phone.replace(/\D/g, '');
