// Les éditions de WIL Mag : la plus récente est toujours à la une, les autres suivent.
// Le PDF vient du tableau de bord, le prix aussi s'il y est indiqué ; le numéro écrit dans le titre fait le lien.
import type { Lang } from './content';

type Text = Record<Lang, string>;
export interface Edition {
  number: number;
  id?: string;
  pdfUrl?: string;
  loading?: boolean;
  price?: string;
  title: string;
  date: Text;
  cover: string;
  headline: Text;
  intro: Text;
  topics: { label: Text; text: string; articleId?: string }[];
}

/** Identifiant des articles du N°002 : vingt caractères, comme ceux de la base. */
export const id002 = (name: string) => `wil002${name}`.padEnd(20, '0');

const T = (fr: string, en: string, es: string): Text => ({ fr, en, es });

export const EDITIONS: Edition[] = [
  {
    number: 2, price: '3500', title: 'WIL Mag N°002', cover: '/photos/couverture-002.jpg',
    date: T('Août 2026', 'August 2026', 'Agosto de 2026'),
    headline: T('Odette Crescence Ottou, la dame de fer', 'Odette Crescence Ottou, the iron lady', 'Odette Crescence Ottou, la dama de hierro'),
    intro: T(
      'La maire de Bikok raconte six ans d’action au service de 57 villages. Et aussi : le sacre africain des Lionnes, la marque comme patrimoine, la science, la mode et la tontine.',
      'The mayor of Bikok looks back on six years of work for 57 villages. Also in this issue: the Lionesses’ African title, brands as assets, science, fashion and savings groups.',
      'La alcaldesa de Bikok relata seis años de acción al servicio de 57 aldeas. Además: el título africano de las Leonas, la marca como patrimonio, la ciencia, la moda y la tontina.'),
    topics: [
      { label: T('Femme politique', 'Politics', 'Política'), text: 'Odette Crescence Ottou', articleId: id002('ottou') },
      { label: T('Sport & excellence', 'Sport & excellence', 'Deporte y excelencia'), text: 'Les Lionnes Indomptables', articleId: id002('lionnes') },
      { label: T('Entrepreneuriat', 'Entrepreneurship', 'Emprendimiento'), text: 'Julie Doria Fernandez Ngono', articleId: id002('ngono') },
      { label: T('Culture', 'Culture', 'Cultura'), text: 'Valérie Ka', articleId: id002('valerieka') },
    ],
  },
  {
    number: 1, price: '3500', title: 'WIL Mag N°001', cover: '/photos/couverture-001.jpg',
    date: T('Avril 2026', 'April 2026', 'Abril de 2026'),
    headline: T('Lucie Sobtejou Matsouaka, l’essence du leadership', 'Lucie Sobtejou Matsouaka, the essence of leadership', 'Lucie Sobtejou Matsouaka, la esencia del liderazgo'),
    intro: T(
      'Le tout premier numéro : un horizon de justice avec Lucie Sobtejou Matsouaka, la voix de la science africaine et des femmes qui entreprennent.',
      'The very first issue: a horizon of justice with Lucie Sobtejou Matsouaka, the voice of African science and women who build businesses.',
      'El primer número: un horizonte de justicia con Lucie Sobtejou Matsouaka, la voz de la ciencia africana y mujeres que emprenden.'),
    topics: [
      { label: T('Recherche scientifique', 'Scientific research', 'Investigación científica'), text: 'Rose Leke', articleId: 'MFxWSNr2t4jKsvB7hoo5' },
      { label: T('Business & stratégie', 'Business & strategy', 'Negocios y estrategia'), text: 'Propriété intellectuelle au Cameroun', articleId: 'wex12gOdPc4WTjArQnNg' },
      { label: T('Entrepreneuriat', 'Entrepreneurship', 'Emprendimiento'), text: 'Madame Mvondo', articleId: 'PaiLOeZj4iBqd9d1Iq3b' },
      { label: T('Coopération', 'Cooperation', 'Cooperación'), text: 'Cap sur la Guinée équatoriale', articleId: 'i2ZbiZLhQjphJPzm0sBS' },
    ],
  },
];

/** Lit le numéro dans un titre : « N°002 », « OO1 » (écrit avec des lettres O) ou « #12 ». */
export const issueNumber = (title = ''): number => {
  const found = title.match(/(?:^|[^A-Za-z0-9])([O0]{0,2}\d{1,3})(?![A-Za-z0-9])/i);
  return found ? Number(found[1].replace(/o/gi, '0')) : 0;
};

/** Réunit les éditions connues et les numéros ajoutés au tableau de bord, du plus récent au plus ancien. */
export const allEditions = (records: any[]): Edition[] => {
  const link = (r: any) => ({ id: r.id, pdfUrl: r.pdfUrl, price: r.price });
  const known = EDITIONS.map(e => {
    const r = records.find(m => issueNumber(m.title) === e.number);
    return r ? { ...e, ...link(r), price: r.price || e.price } : e;
  });
  const others: Edition[] = records.filter(r => !EDITIONS.some(e => e.number === issueNumber(r.title))).map(r => ({
    ...link(r), number: issueNumber(r.title), title: r.title || 'WIL Mag', cover: r.coverImage,
    date: T(r.issueDate || '', r.issueDate_en || r.issueDate || '', r.issueDate_es || r.issueDate || ''),
    headline: T(r.title || '', r.title_en || r.title || '', r.title_es || r.title || ''),
    intro: T(r.description || '', r.description_en || r.description || '', r.description_es || r.description || ''),
    topics: [],
  }));
  return [...known, ...others].sort((a, b) => b.number - a.number);
};
