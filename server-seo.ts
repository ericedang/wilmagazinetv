// Prépare chaque page côté serveur : titre, description, image de partage, fiche Google et texte lisible.
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ReactMarkdown from "react-markdown";
import firebaseConfig from "./firebase-applet-config.json" with { type: "json" };
import { articleIdFromParam, articleImage, articlePath, categoryLabel, displayDate, isPastEvent, isPlaceholderVideo, parseDate, publishedAt, toLang, type Lang } from "./src/lib/content";
import { withIssueArticles } from "./src/lib/articles-002";
import { allEditions } from "./src/lib/editions";
import { CONDITIONS } from "./src/lib/conditions";
import { visiblePartners } from "./src/lib/partners";
import { NOT_FOUND, PAGES, SITE_NAME, SITE_URL, shorten, withLang } from "./src/lib/seo";

export const DB_NAME = `projects/${firebaseConfig.projectId}/databases/${firebaseConfig.firestoreDatabaseId}`;
export const DOCS = `https://firestore.googleapis.com/v1/${DB_NAME}/documents`;

export const decode = (v: any): any => {
  if (v.arrayValue) return (v.arrayValue.values || []).map(decode);
  if (v.mapValue) return Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, decode(x)]));
  return v.stringValue ?? v.booleanValue ?? v.timestampValue ?? v.doubleValue ?? (v.integerValue !== undefined ? Number(v.integerValue) : null);
};

// Les contenus publics sont gardés cinq minutes ; si la base ne répond pas, la dernière copie est servie.
const cache = new Map<string, { at: number; items: any[] }>();
const TTL = 5 * 60 * 1000;
/** « fresh » relit la base : un prix à payer ne vient jamais d'une copie gardée. */
export async function list(name: string, fresh = false): Promise<any[]> {
  const hit = cache.get(name);
  if (!fresh && hit && Date.now() - hit.at < TTL) return hit.items;
  try {
    const res = await fetch(`${DOCS}:runQuery?key=${firebaseConfig.apiKey}`, {
      method: "POST",
      signal: AbortSignal.timeout(6000),
      body: JSON.stringify({ structuredQuery: { from: [{ collectionId: name }], orderBy: [{ field: { fieldPath: "createdAt" }, direction: "DESCENDING" }] } }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const rows = await res.json();
    const items = rows.filter((r: any) => r.document).map((r: any) => ({
      id: r.document.name.split("/").pop(),
      ...Object.fromEntries(Object.entries(r.document.fields || {}).map(([k, v]) => [k, decode(v)])),
    }));
    cache.set(name, { at: Date.now(), items });
    return items;
  } catch (error: any) {
    console.error(`Lecture de « ${name} » impossible :`, error.message);
    if (hit && !fresh) return hit.items;
    throw error;
  }
}

/** Un réglage du tableau de bord ; absent ou injoignable, la page garde ses contenus d'origine. */
async function setting(id: string): Promise<any> {
  const key = `settings/${id}`;
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < TTL) return hit.items[0];
  try {
    const res = await fetch(`${DOCS}/settings/${id}?key=${firebaseConfig.apiKey}`, { signal: AbortSignal.timeout(6000) });
    if (!res.ok && res.status !== 404) throw new Error(`HTTP ${res.status}`);
    const fields = res.ok ? (await res.json()).fields || {} : {};
    const value = Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, decode(v)]));
    cache.set(key, { at: Date.now(), items: [value] });
    return value;
  } catch { return hit?.items[0] || {}; }
}

const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const json = (o: unknown) => JSON.stringify(o).replace(/</g, "\\u003c");
const abs = (url: string) => (url.startsWith("/") ? SITE_URL + url : url);
const loc = (item: any, field: string, lang: Lang) => (lang !== "fr" && item[`${field}_${lang}`]) || item[field] || "";
const publicArticles = async () => withIssueArticles(await list("articles")).filter(a => !a.isHidden && a.title);

const NAV: Record<Lang, [string, string][]> = {
  fr: [["/magazine", "Magazine"], ["/tv", "WIL TV"], ["/articles", "Articles"], ["/events", "Événements"], ["/galeries", "Galeries"], ["/partenaires", "Partenaires"], ["/subscribe", "S'abonner"]],
  en: [["/magazine", "Magazine"], ["/tv", "WIL TV"], ["/articles", "Articles"], ["/events", "Events"], ["/galeries", "Gallery"], ["/partenaires", "Partners"], ["/subscribe", "Subscribe"]],
  es: [["/magazine", "Revista"], ["/tv", "WIL TV"], ["/articles", "Artículos"], ["/events", "Eventos"], ["/galeries", "Galería"], ["/partenaires", "Socios"], ["/subscribe", "Suscribirse"]],
};

const publisher = {
  "@type": "NewsMediaOrganization",
  "@id": `${SITE_URL}/#editeur`,
  name: SITE_NAME,
  alternateName: ["WIL Magazine", "Women Impact Level", "WIL TV"],
  url: SITE_URL,
  logo: { "@type": "ImageObject", url: `${SITE_URL}/couverture-wil.png` },
  telephone: "+237697061084",
  address: { "@type": "PostalAddress", addressLocality: "Yaoundé", addressCountry: "CM" },
};

type Page = { status: number; title: string; description: string; path: string; body: string; image?: string; type?: string; ld?: any[]; langs?: Lang[]; noindex?: boolean };

const articleList = (articles: any[], lang: Lang) =>
  `<ul>${articles.map(a => `<li><a href="${esc(withLang(articlePath(a), a[`title_${lang}`] ? lang : "fr"))}">${esc(loc(a, "title", lang))}</a><p>${esc(loc(a, "excerpt", lang))}</p></li>`).join("")}</ul>`;

async function build(pathname: string, lang: Lang): Promise<Page | { redirect: string }> {
  const missing: Page = { status: 404, ...NOT_FOUND[lang], path: pathname, body: `<h1>${esc(NOT_FOUND[lang].title)}</h1><p>${esc(NOT_FOUND[lang].description)}</p>`, noindex: true };

  if (pathname === "/paiement") return { status: 200, title: "Votre paiement | WIL Magazine", description: "", path: pathname, body: "", noindex: true };
  if (pathname === "/dashboard") return { status: 200, title: "Mon compte | WIL Magazine", description: "", path: pathname, body: "", noindex: true };

  const param = pathname.match(/^\/articles\/([^/]+)$/)?.[1];
  if (param) {
    const id = articleIdFromParam(param);
    const article = (await publicArticles()).find(a => a.id === id);
    if (!article) return missing;
    const path = articlePath(article);
    if (pathname !== path) return { redirect: withLang(path, lang) };

    const langs = (["fr", "en", "es"] as Lang[]).filter(l => l === "fr" || (article[`title_${l}`] && article[`content_${l}`]));
    const l = langs.includes(lang) ? lang : "fr";
    const title = loc(article, "title", l);
    const description = shorten(loc(article, "excerpt", l) || loc(article, "content", l));
    const full = String(loc(article, "content", l));
    // Un article réservé reste réservé : seul son début est écrit dans la page.
    const content = article.isPremium ? `${full.slice(0, 300)}…` : full;
    const image = articleImage(article.image, 1200);
    const date = publishedAt(article);
    return {
      status: 200, title: `${title} | WIL Magazine`, description, path, image, type: "article", langs,
      body: `<article><h1>${esc(title)}</h1><p>${esc(categoryLabel(article.category, l))} · ${esc(displayDate(article, l))}</p><img src="${esc(image)}" alt="${esc(title)}">${renderToStaticMarkup(React.createElement(ReactMarkdown, { components: { img: (p: any) => React.createElement("img", { src: articleImage(p.src, 1200), alt: p.alt || "" }) } } as any, content))}</article>`,
      ld: [
        {
          "@type": "Article", headline: title.slice(0, 110), description, image: [abs(image)], inLanguage: l,
          mainEntityOfPage: SITE_URL + withLang(path, l), articleSection: categoryLabel(article.category, l),
          ...(date && { datePublished: date.toISOString() }),
          author: { "@id": `${SITE_URL}/#editeur` }, publisher: { "@id": `${SITE_URL}/#editeur` },
          isAccessibleForFree: !article.isPremium,
        },
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "WIL Magazine", item: SITE_URL + withLang("/", l) },
            { "@type": "ListItem", position: 2, name: "Articles", item: SITE_URL + withLang("/articles", l) },
            { "@type": "ListItem", position: 3, name: title },
          ],
        },
      ],
    };
  }

  const meta = PAGES[pathname]?.[lang];
  if (!meta) return missing;
  const page: Page = { status: 200, ...meta, path: pathname, body: `<h1>${esc(meta.title)}</h1><p>${esc(meta.description)}</p>`, langs: ["fr", "en", "es"], ld: [] };
  // Un contenu indisponible n'empêche jamais la page de s'afficher.
  const safe = async (name: string) => list(name).catch(() => [] as any[]);

  if (pathname === "/" || pathname === "/articles") {
    page.body += articleList(withIssueArticles(await safe("articles")).filter(a => !a.isHidden && a.title), lang);
    if (pathname === "/") page.ld!.push({ "@type": "WebSite", name: SITE_NAME, alternateName: "WIL Magazine", url: SITE_URL, inLanguage: ["fr", "en", "es"], publisher: { "@id": `${SITE_URL}/#editeur` } });
  }
  if (pathname === "/events") {
    for (const e of await safe("events")) {
      const past = isPastEvent(e);
      page.body += `<section><h2>${esc(loc(e, "title", lang))}</h2><p>${esc(loc(e, "date", lang))} · ${esc(loc(e, "location", lang))}</p><p>${esc(loc(e, "description", lang))}</p></section>`;
      const d = parseDate(e.date);
      if (d && !past) page.ld!.push({
        "@type": "Event", name: loc(e, "title", lang), description: loc(e, "description", lang), image: abs(articleImage(e.image, 1200)),
        startDate: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`,
        eventStatus: "https://schema.org/EventScheduled", eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
        location: { "@type": "Place", name: e.location, address: e.location }, organizer: { "@id": `${SITE_URL}/#editeur` },
      });
    }
  }
  if (pathname === "/conditions-de-vente") {
    page.langs = ["fr"]; // texte en français seulement
    page.body += CONDITIONS.map(([t, ...lines]) => `<section><h2>${esc(t)}</h2>${lines.map(l => `<p>${esc(l)}</p>`).join("")}</section>`).join("");
  }
  if (pathname === "/partenaires") for (const p of visiblePartners(await setting("partenaires")))
    page.body += `<section><h2>${esc(p.name)}</h2><p>${esc(p.sector)}</p><p>${esc(p.text)}</p>${p.ads.map(a => `<img src="${esc(a.src)}" alt="${esc(`Publicité : ${p.name}`)}">`).join("")}<p>${esc([...(p.phones || []), p.whatsapp, p.email, p.address].filter(Boolean).join(" · "))}</p></section>`;
  if (pathname === "/tv") for (const v of (await safe("videos")).filter(v => !isPlaceholderVideo(v)))
    page.body += `<section><h2>${esc(loc(v, "title", lang))}</h2><p>${esc(loc(v, "description", lang))}</p></section>`;
  if (pathname === "/magazine" || pathname === "/") {
    const editions = allEditions(await safe("magazines"));
    page.image = editions[0].cover;
    for (const e of editions)
      page.body += `<section><h2>${esc(`${e.title} – ${e.headline[lang]}`)}</h2><img src="${esc(e.cover)}" alt="${esc(e.title)}"><p>${esc(e.date[lang])}</p><p>${esc(e.intro[lang])}</p></section>`;
  }
  return page;
}

export async function renderPage(template: string, pathname: string, query: any): Promise<{ status: number; html?: string; redirect?: string }> {
  const lang = toLang(typeof query.lang === "string" ? query.lang : "fr");
  const page = await build(pathname, lang);
  if ("redirect" in page) return { status: 301, redirect: page.redirect };

  const l: Lang = page.langs && !page.langs.includes(lang) ? "fr" : lang;
  const url = SITE_URL + withLang(page.path, l);
  const image = abs(page.image || "/couverture-wil.png");
  const head = [
    `<title>${esc(page.title)}</title>`,
    `<meta name="description" content="${esc(page.description)}">`,
    page.noindex ? `<meta name="robots" content="noindex">` : `<meta name="robots" content="index, follow, max-image-preview:large">`,
    `<link rel="canonical" href="${esc(url)}">`,
    ...(page.langs && page.langs.length > 1 ? [...page.langs.map(x => `<link rel="alternate" hreflang="${x}" href="${esc(SITE_URL + withLang(page.path, x))}">`), `<link rel="alternate" hreflang="x-default" href="${esc(SITE_URL + page.path)}">`] : []),
    `<meta property="og:site_name" content="${esc(SITE_NAME)}">`,
    `<meta property="og:type" content="${page.type || "website"}">`,
    `<meta property="og:title" content="${esc(page.title)}">`,
    `<meta property="og:description" content="${esc(page.description)}">`,
    `<meta property="og:url" content="${esc(url)}">`,
    `<meta property="og:image" content="${esc(image)}">`,
    `<meta property="og:locale" content="${{ fr: "fr_FR", en: "en_GB", es: "es_ES" }[l]}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    ...(page.noindex ? [] : [`<script type="application/ld+json">${json({ "@context": "https://schema.org", "@graph": [publisher, ...(page.ld || [])] })}</script>`]),
  ].join("\n    ");
  const nav = `<nav>${NAV[l].map(([p, n]) => `<a href="${esc(withLang(p, l))}">${esc(n)}</a>`).join(" ")}</nav>`;

  return {
    status: page.status,
    html: template
      .replace(/<html lang="[^"]*">/, () => `<html lang="${l}">`)
      .replace(/<!--seo-->[\s\S]*?<!--\/seo-->/, () => head)
      .replace('<div id="root"></div>', () => `<div id="root"><div class="avant-chargement"><header><a href="${withLang("/", l)}">WIL Magazine</a>${nav}</header><main>${page.body}</main></div></div>`),
  };
}

export async function sitemap(): Promise<string> {
  const urls: string[] = [];
  const add = (path: string, langs: Lang[], lastmod?: Date | null) => {
    const alternates = langs.length > 1 ? langs.map(x => `<xhtml:link rel="alternate" hreflang="${x}" href="${esc(SITE_URL + withLang(path, x))}"/>`).join("") : "";
    for (const l of langs) urls.push(`<url><loc>${esc(SITE_URL + withLang(path, l))}</loc>${lastmod ? `<lastmod>${lastmod.toISOString().slice(0, 10)}</lastmod>` : ""}${alternates}</url>`);
  };
  const galleries = await list("galeries").catch(() => []);
  for (const path of Object.keys(PAGES)) if (path !== "/galeries" || galleries.length) add(path, path === "/conditions-de-vente" ? ["fr"] : ["fr", "en", "es"]);
  for (const a of await publicArticles()) add(articlePath(a), (["fr", "en", "es"] as Lang[]).filter(l => l === "fr" || (a[`title_${l}`] && a[`content_${l}`])), publishedAt(a));
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join("\n")}\n</urlset>`;
}

/** Vrai seulement pour un membre de l'équipe connecté : le jeton est contrôlé par Firebase, le rôle lu dans la base. */
export async function isTeamMember(idToken: string): Promise<boolean> {
  const who = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${firebaseConfig.apiKey}`, {
    method: "POST", signal: AbortSignal.timeout(8000), headers: { "Content-Type": "application/json" }, body: JSON.stringify({ idToken }),
  });
  if (!who.ok) return false;
  const uid = (await who.json()).users?.[0]?.localId;
  if (!uid) return false;
  const res = await fetch(`${DOCS}/users/${encodeURIComponent(uid)}`, { signal: AbortSignal.timeout(8000), headers: { Authorization: `Bearer ${idToken}` } });
  if (!res.ok) return false;
  const role = (await res.json()).fields?.role?.stringValue;
  return ["editor", "admin", "super-admin"].includes(role);
}
