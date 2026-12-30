// Articles tirés du N°002 de WIL Mag. Faits et citations viennent du magazine ; rien n'est ajouté.
// Un article portant le même identifiant dans la base remplace celui d'ici.
import { publishedAt } from './content';
import { id002 } from './editions';

const more = (source: string) => `\n\n---\n\n*D’après le travail de ${source} dans [WIL Mag N°002](/magazine).*`;
const article = (name: string, order: number, source: string, a: { title: string; excerpt: string; category: string; image: string; content: string }) => ({
  id: id002(name), ...a, content: a.content.trim() + more(source), author: 'Rédaction WIL', source,
  date: '30 décembre 2026', createdAt: new Date(Date.UTC(2026, 11, 30, 12, 60 - order)).toISOString(), isPremium: false,
});

export const ARTICLES_002 = [
  article('ottou', 1, 'Théophile Vital Ndi', {
    title: 'Odette Crescence Ottou : à Bikok, une « dame de fer » au service de 57 villages',
    excerpt: 'Entrepreneure devenue maire en 2020, elle a fait de l’eau, de l’école et de l’autonomie des femmes les priorités de sa commune. Portrait.',
    category: 'Leadership', image: '/photos/odette-ottou.jpg',
    content: `
À 28 kilomètres de Yaoundé, la commune de Bikok compte environ 25 000 habitants répartis sur 57 villages. On y vit surtout de l’agriculture : cacao, café, manioc, banane plantain. Depuis février 2020, c’est une femme qui la dirige.

## De l’entreprise à la mairie

Rien ne destinait Odette Crescence Ottou à la politique. Son parcours s’est construit dans l’entrepreneuriat privé. Bikok est sa famille par alliance, et c’est par l’engagement associatif qu’elle y entre : elle fonde le RAGBI, un réseau d’associations et de groupements qui réunit des adhérents de 63 villages, principalement des femmes.

Le terrain lui montre vite les limites du cadre associatif. Pour agir sur l’ensemble des besoins, il fallait, dit-elle, une approche globale « que seul un engagement en politique pouvait permettre ».

## L’enfance d’abord

En novembre 2022, la commune noue un partenariat avec l’UNICEF et devient Commune Amie des Enfants. La maire décrit sa feuille de route comme un train de dix wagons : éducation, santé, eau, énergie, nutrition, protection sociale…

Sur le terrain, cela donne une cantine et des tablettes numériques à l’école publique de Bikok centre, une bibliothèque et une salle multimédia réhabilitées au lycée bilingue, des points d’eau et des latrines dans plusieurs écoles, et une brigade mobile pour enregistrer les naissances.

## L’autonomie des femmes, clé de voûte

Formations, appui au Centre de promotion de la femme et de la famille, soutien aux associations : pour la maire, l’autonomie financière est « la clé de voûte » de l’émancipation. Elle ne l’oppose pas au mariage. Elle y voit au contraire un appui à sa stabilité, quand un seul revenu suffit rarement aux charges d’une famille.

## Son conseil à celles qui hésitent

Aux femmes tentées par la politique, elle recommande de croire en leur potentiel et de faire preuve de détermination, « car leurs capacités ne sont pas moindres que celles de leurs confrères masculins ».

Elle se dit candidate à un nouveau mandat, si les populations et son parti lui renouvellent leur confiance.`,
  }),
  article('lionnes', 2, 'Théophile Vital Ndi', {
    title: 'CAN féminine 2026 : les Lionnes Indomptables, du repêchage au sacre',
    excerpt: 'Éliminées puis repêchées, les Camerounaises ont battu le Malawi 3-0 en finale à Rabat. Retour sur le premier titre continental de leur histoire.',
    category: 'Sport', image: '/photos/lionnes-championnes.jpg',
    content: `
Le dimanche 16 août 2026, à Rabat, le Cameroun remporte sa première Coupe d’Afrique des nations féminine. Score final : 3-0 face au Malawi. Dix ans plus tôt, à Yaoundé, les Lionnes avaient perdu la finale contre le Nigeria.

## Une équipe que personne n’attendait

En octobre 2025, l’Algérie élimine le Cameroun au deuxième tour des qualifications. L’histoire aurait pu s’arrêter là. Mais la compétition passe de 12 à 16 équipes, et le classement FIFA des Lionnes leur vaut d’être repêchées.

Le contexte reste difficile : changement d’entraîneur à quelques mois du tournoi, avec l’arrivée de Valentine Nguélé, et retrait de deux joueuses majeures.

## Un parcours sans défaite

- **Premier tour :** victoires contre le Mali (2-1) et le Ghana (1-0), match nul contre le Cap-Vert (1-1).
- **Quart de finale :** 1-0 face au Nigeria, sur un coup franc de Myriam Maëva Nyadjou.
- **Demi-finale :** qualification aux tirs au but contre le Maroc, pays hôte.
- **Finale :** 3-0 contre le Malawi, avec un doublé de Marie Gisèle Ngah Manga et un but de Naomie Ndjoah Eto.

## Michaely Bihina, la révélation

![Michaely Bihina, gardienne des Lionnes Indomptables](/photos/michaely-bihina.jpg)

En demi-finale, la gardienne camerounaise arrête un penalty à la 118e minute, puis trois tirs au but. Élue deux fois femme du match, elle termine meilleure gardienne de la compétition. Sa coéquipière Monique Ngock est désignée meilleure joueuse du tournoi.

Au-delà du trophée, c’est une génération qui s’est révélée, portée par la jeune capitaine Colette Ndzana. Prochain rendez-vous : la Coupe du monde 2027, au Brésil.`,
  }),
  article('ngono', 3, 'Sophia Nga Onomo', {
    title: 'Julie Doria Fernandez Ngono, l’ingénieure qui fait germer l’avenir',
    excerpt: 'On lui disait que le génie civil était « un métier d’homme ». Diplômée, elle dirige aujourd’hui Farm Industries, une ferme pensée en boucle.',
    category: 'Business', image: '/photos/julie-ngono.jpg',
    content: `
Quand Julie Doria Fernandez Ngono annonce qu’elle veut faire du génie civil, son père refuse. « Un métier d’homme », lui dit-on. Elle ne discute pas : elle travaille, jusqu’au master.

Née en 2003, quatrième d’une fratrie de cinq, elle revendique trois valeurs reçues en famille : responsabilité, solidarité, persévérance. Et une conviction : l’ingénierie doit servir à transformer les communautés.

## Un projet rangé, puis ressorti

En 2021, elle cherche un revenu pour financer ses activités sociales et rédige un projet d’élevage de lapins. Il lui manque l’argent et l’expertise. Elle range le dossier et continue de se former.

Quatre ans plus tard, en juillet 2025, elle obtient des fonds. Le projet ressort du tiroir, mieux préparé. Farm Industries est née.

## Une ferme où rien ne se perd

![Julie Doria Fernandez Ngono à la ferme](/photos/julie-ngono-ferme.jpg)

Le modèle est circulaire :

- **produire** de la viande de lapin, une protéine accessible pour les villes et leurs périphéries ;
- **nourrir** les animaux toute l’année avec du fourrage vert hydroponique, sans dépendre du climat ;
- **fertiliser** les sols avec les déjections transformées en biofertilisants.

Les premiers projets sont lancés dans le Sud du Cameroun. « Nous visons la souveraineté alimentaire et des métiers nouveaux », résume-t-elle.

## « Trouve cette conviction »

Engagée dans le réseau des femmes ingénieures de génie civil, elle encadre aussi des parlementaires juniors. À celles qui doutent d’avoir leur place, elle répond : « Ferme les yeux sur tes peurs et cherche au fond de toi la conviction profonde qui te manque encore. »`,
  }),
  article('valerieka', 4, 'Danielle Ngono Efondo', {
    title: 'Valérie Ka : quitter les podiums pour bâtir le « LVMH africain »',
    excerpt: 'Repérée à 14 ans par Alphadi, l’ancienne mannequin ouvre aux créateurs du continent les portes de Paris, des écoles et des grands magasins.',
    category: 'Culture', image: '/photos/valerie-ka.jpg',
    content: `
Née en Côte d’Ivoire, Valérie Ka a 14 ans lorsque le créateur nigérien Alphadi la remarque. Elle rejoint sa caravane de la mode, parcourt le continent, puis défile pour de grandes maisons, dont Saint Laurent et Vivienne Westwood.

## Créer ne suffit pas

Quand elle lance sa propre collection, elle découvre ce que personne ne lui avait appris : tenir des comptes, vendre, bâtir une stratégie. « J’aurais aimé qu’on me dise : c’est bien de créer, mais il faut vendre », confie-t-elle.

De ce manque naît un engagement. Elle fonde Share Africa, une plateforme consacrée aux jeunes entrepreneurs africains. Puis, en 2021, pendant la Fashion Week de Paris, elle lance Africa Fashion Up, un programme de formation et de visibilité pour les créateurs émergents, avec des partenaires comme la maison Balenciaga et l’école HEC.

## Aux Galeries Lafayette

![Valérie Ka](/photos/valerie-ka-podium.jpg)

En 2024, Studio Ka voit le jour, à la fois marque de vêtements et plateforme de vente. Sous cette bannière, des créateurs africains sont vendus pour la première fois aux Galeries Lafayette Paris Haussmann. L’opération est reconduite en 2025.

## Une ambition assumée

« Mon rêve, c’est d’être le “LVMH africain” », dit-elle. Son but : faire naître des marques africaines de luxe et réunir vêtements, accessoires et bijoux sur une même plateforme.

Sa conviction tient en une idée : le talent créatif ne suffit pas. L’industrie de la mode africaine s’imposera par la formation, l’accompagnement et la professionnalisation.`,
  }),
  article('ntoumi', 5, 'Danielle Ngono Efondo', {
    title: 'Francine Ntoumi, la scientifique qui a choisi de rentrer',
    excerpt: 'Spécialiste du paludisme, elle a fondé à Brazzaville un laboratoire de recherche médicale et se bat pour la place des femmes en science.',
    category: 'Inspiration', image: '/photos/francine-ntoumi.jpg',
    content: `
Pourquoi l’Afrique centrale est-elle si souvent absente des grandes avancées scientifiques ? Francine Ntoumi a fait de cette question le fil de sa vie.

Née à Brazzaville, elle part étudier en France à 15 ans. Docteure en 1992, elle se demande quelle maladie tue le plus et où son travail serait vraiment utile au Congo. Ce sera le paludisme.

## Le choix du retour

Une carrière confortable l’attendait en Europe. Après un premier poste au Gabon, elle rentre au Congo en 2005. L’accueil n’est pas simple dans un milieu peu habitué à voir une femme s’imposer. Elle se définit comme une combattante, et elle reste.

En 2008, elle crée la Fondation congolaise pour la recherche médicale. L’objectif : former des chercheurs sur place et rapprocher la science des populations.

## Ouvrir la porte aux autres

![Francine Ntoumi au laboratoire](/photos/francine-ntoumi-laboratoire.jpg)

Les femmes représentent à peine 33 % de la recherche scientifique et médicale dans le monde, et 10 % au Congo. En 2016, sa fondation lance « Femmes & Sciences », avec des bourses pour les jeunes Congolaises. En 2024, elle devient ambassadrice nationale de l’UNICEF.

## 2026, l’année des honneurs

En mai, elle est faite chevalière de la Légion d’honneur. En juin, elle est élue secrétaire générale de l’Académie africaine des sciences, avec plus de 71 % des suffrages.

Aux jeunes filles qui rêvent de science, elle dit « d’oser, sans se limiter par des complexes liés au genre ou à l’origine géographique ». Et elle ajoute : « Même de petites réussites aujourd’hui peuvent ouvrir la voie à de grandes réalisations demain. »`,
  }),
  article('marque', 6, 'Josseline Namekong', {
    title: 'Votre marque n’est pas un logo, c’est un patrimoine',
    excerpt: 'Pourquoi protéger son nom, par où commencer et combien prévoir : ce qu’il faut retenir de l’atelier sur la propriété intellectuelle au FONAEI.',
    category: 'Business', image: '/photos/atelier-marque.jpg',
    content: `
Une entrepreneure investit dans son local, ses machines, ses emballages. Et son nom ? Au Forum National de l’Emploi Inclusif, à Yaoundé, un atelier porté par Women Impact Stand Up a posé la question.

## Le logo se voit, la marque se construit

Le logo n’est qu’un signe. La marque, elle, porte une réputation, une histoire, une relation de confiance. Avec le temps, elle devient un bien que l’on peut exploiter, concéder ou transmettre.

Or être visible n’est pas être protégé. Plus un nom circule sur les réseaux sociaux, plus il est exposé.

## Combien prévoir ?

L’exemple donné pendant l’atelier : environ 360 000 FCFA pour une protection de base. Avec une classe supplémentaire et l’option couleur, on atteint 485 000 FCFA. Sur dix ans, cela représente à peu près 4 042 FCFA par mois.

Ces montants sont donnés à titre pédagogique. Vérifiez les tarifs en vigueur auprès des organismes compétents avant tout dépôt.

## Et sans gros moyens ?

Manquer d’argent ne doit pas conduire à renoncer, mais à mieux choisir ses priorités :

1. Identifier sa marque principale et son produit phare.
2. Choisir le marché le plus important.
3. Prévoir un budget, étape par étape.
4. Chercher un accompagnement : incubateurs, associations, institutions, programmes publics.
5. Protéger, puis faire travailler sa marque : vente, licence, franchise, partenariats.

## À retenir

Un dépôt à l’OAPI couvre 17 pays d’Afrique. Comme l’écrit Josseline Namekong dans son éditorial, protéger sa marque, « c’est protéger son héritage ».`,
  }),
  article('tontine', 7, 'Josseline Namekong', {
    title: 'De la tontine à l’autonomie : quand l’épargne devient un projet',
    excerpt: 'Petite cotisation, premier stock, puis entreprise : à quelles conditions la tontine peut-elle devenir un tremplin pour les femmes ?',
    category: 'Society', image: '/photos/tontine.jpg',
    content: `
Et si l’autonomie économique des femmes ne commençait pas à la banque ? C’est la question posée par Women Impact Stand Up (WISTUP) lors d’un brunch-atelier organisé au Palais des Congrès de Yaoundé, pendant le Forum National de l’Emploi Inclusif.

## Bien plus qu’une caisse

Prise seule, chaque cotisation est modeste. Ensemble, elles permettent de financer un stock, un équipement ou une formation. La tontine enseigne aussi la régularité, la responsabilité et l’art de prévoir.

Son vrai capital reste la confiance. Encore faut-il des règles claires, de la transparence et le respect des engagements : c’est la leçon de Marie Lucienne Nokam Mamto, forte d’environ quarante ans de pratique.

## Que faire quand vient son tour ?

Recevoir une somme ne rend pas autonome. Tout dépend de ce que l’on en fait. Avant de recevoir la tontine, posez-vous trois questions :

- **Investir :** cet argent va-t-il créer un revenu futur ?
- **Réinvestir :** quelle part du premier bénéfice vais-je garder pour l’activité ?
- **Protéger :** que se passe-t-il si un membre ne peut plus cotiser ?

## Construire autour de la femme

Une tontine seule ne suffit pas. Il faut des formations, un accompagnement, des financements complémentaires et des débouchés. C’est l’ambition du programme No More Dependent Women, porté par WISTUP : aller de l’idée au projet, du projet à l’entreprise, de l’entreprise à l’autonomie.

L’autonomie ne commence pas toujours par des millions. Elle peut commencer par une petite cotisation.`,
  }),
  article('inclusif', 8, 'Augustin Balamdou', {
    title: 'Emploi inclusif : quand l’inclusion doit cesser « d’être un simple slogan »',
    excerpt: 'Au premier FONAEI, l’association APIFED a porté la voix des communautés enclavées, et l’entreprise TNK Synergies celle du numérique utile.',
    category: 'Society', image: '/photos/marie-baane.jpg',
    content: `
Les 22 et 23 juillet 2026, le Palais des Congrès de Yaoundé accueillait la première édition du Forum National de l’Emploi Inclusif (FONAEI). Deux femmes y ont défendu une même idée : l’inclusion doit atteindre celles et ceux qui sont loin de tout.

## Marie Ba’ane, la voix des zones enclavées

Présidente de l’APIFED, elle travaille avec les personnes en situation de handicap, les populations autochtones, les femmes et les jeunes, surtout autour des aires protégées. Ces communautés restent trop souvent à l’écart de l’information et des financements.

Elle repart du forum avec « de véritables lueurs d’espoir », et une exigence : que l’emploi et la finance inclusifs deviennent une réalité palpable. Trop de recommandations passées, rappelle-t-elle, sont restées dans les tiroirs.

## Rea Ayimele Tsopfack, la technologie qui rapproche

![Rea Ayimele Tsopfack, cofondatrice de TNK Synergies](/photos/rea-ayimele.jpg)

Cofondatrice et directrice des opérations de TNK Synergies, elle a présenté une application camerounaise, sur mobile et sur ordinateur, qui facilite l’accès aux offres d’emploi et aux formations.

Son message aux jeunes et aux femmes : « Ne cessez jamais d’apprendre. » Pour elle, les compétences numériques sont l’une des clés de l’autonomie.

## La suite

Une association de terrain, une entreprise de technologie : leurs métiers diffèrent, leur attente est la même. Que les résolutions du forum se voient dans le quotidien des gens.`,
  }),
  article('nsee', 9, 'Sophia Nga Onomo', {
    title: 'Christelle Jovanie Nsee : reprendre le contrôle, puis transmettre',
    excerpt: 'Un master de droit pour ses parents, le bien-être par vocation : la fondatrice de l’Institut Jeune et Jolie raconte son chemin.',
    category: 'Inspiration', image: '/photos/jovanie-nsee.jpg',
    content: `
Enfant, on la surnommait « la grosse ». Christelle Jovanie Nsee a transformé cette blessure en métier : apprendre à prendre soin de soi, et l’apprendre aux autres.

## Un diplôme pour les parents, un métier pour elle

Ses parents voulaient du droit. Elle ira jusqu’au master. Mais dès la classe de première, elle passe ses journées dans les salons de coiffure pour apprendre. Plus tard, elle ajoute un BTS en diététique et une certification en cosmétique.

Pour ouvrir son institut, elle enchaîne les petits boulots et économise. La première difficulté, se souvient-elle, était de se faire connaître. La passion a fait le reste.

## Transmettre pour que d’autres choisissent

Après l’Institut Jeune et Jolie est venue l’académie du même nom. Elle y forme des femmes pour qu’elles n’aient plus à choisir entre le rêve de leurs parents et le leur.

Selon elle, les métiers du bien-être se conjuguent avec tous les autres : on peut être juriste ou médecin et s’y former.

## Ses repères au quotidien

- Bouger régulièrement et bien s’hydrater.
- Nettoyer son visage matin et soir, avec une serviette réservée à cet usage.
- Manger beaucoup de fruits et de légumes, éviter l’alcool.
- Trouver chaque jour un moyen de relâcher la pression.

Ces conseils sont les siens et ne remplacent pas l’avis d’un professionnel de santé.

Son mot de la fin s’adresse aux femmes qui portent tout, famille, entreprise et responsabilités : « Mettez sur pied de petites routines. »`,
  }),
];

/** Articles de la base et articles du N°002, du plus récent au plus ancien. */
export const withIssueArticles = <T extends { id: string }>(items: T[]): T[] => {
  const known = new Set(items.map(a => a.id));
  const time = (a: any) => publishedAt(a)?.getTime() ?? 0;
  return [...(ARTICLES_002 as unknown as T[]).filter(a => !known.has(a.id)), ...items].sort((a, b) => time(b) - time(a));
};
