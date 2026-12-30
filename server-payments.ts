// Paiements du site, confiés à Flutterwave : carte bancaire, Orange Money et MTN MoMo sur sa page sécurisée.
// Tant que son compte marchand n'est pas activé, MMGate continue d'encaisser le Mobile Money.
// Le serveur seul fixe le prix, contrôle le paiement et ouvre l'accès. Le navigateur ne décide de rien.
import { createHash, createHmac, createSign, timingSafeEqual } from "crypto";
import type { Express, Request, Response } from "express";
import firebaseConfig from "./firebase-applet-config.json" with { type: "json" };
import { DB_NAME, DOCS, decode, list } from "./server-seo";
import { withIssueArticles } from "./src/lib/articles-002";
import { isPastEvent } from "./src/lib/content";
import { allEditions } from "./src/lib/editions";
import { addMonths, ARTICLE_PRICE, PLANS, toAmount, type ItemKind, type Payment, type PlanId } from "./src/lib/access";
import { SITE_URL } from "./src/lib/seo";

type Method = "momo" | "card" | "mobile"; // momo : MMGate ; card et mobile : Flutterwave
interface Order { kind: ItemKind; id: string; ticket?: string; label: string; amount: number; uid: string; method: Method; ref: string; at: string; buyer?: { name: string; email: string; phone: string } }
class PayError extends Error { constructor(public code: string, public status = 400) { super(code); } }

const env = (k: string) => (process.env[k] || "").trim();
const momoReady = () => !cardReady() && ["MMGATE_URL", "MMGATE_PARTNER_CODE", "MMGATE_USER", "MMGATE_PASSWORD", "MMGATE_PARTNER_TOKEN"].every(env);
// Une clé d'essai accepte de fausses cartes : elle ne sert jamais aux clients.
const cardReady = () => !!env("FLW_SECRET_KEY") && (!/TEST/i.test(env("FLW_SECRET_KEY")) || env("PAIEMENT_ESSAI") === "1");

// --- Bon de commande signé : il suit le client, mais il ne peut pas le modifier. ---
const secret = () => createHash("sha256").update(["wil-paiement", env("PAYMENT_SECRET"), env("MMGATE_PASSWORD"), env("MMGATE_PARTNER_TOKEN"), env("FLW_SECRET_KEY")].join("|")).digest();
const seal = (body: string) => createHmac("sha256", secret()).update(body).digest("base64url");
export const signOrder = (o: Order) => { const body = Buffer.from(JSON.stringify(o)).toString("base64url"); return `${body}.${seal(body)}`; };
export const readOrder = (token: unknown): Order => {
  const [body, mark] = String(token || "").split(".");
  const good = Buffer.from(seal(body || ""));
  const given = Buffer.from(mark || "");
  if (!body || good.length !== given.length || !timingSafeEqual(good, given)) throw new PayError("order_invalid");
  const order: Order = JSON.parse(Buffer.from(body, "base64url").toString());
  if (Date.now() - Date.parse(order.at) > 30 * 864e5) throw new PayError("order_expired");
  return order;
};

// --- Qui achète, et quoi ---
export async function whoIs(req: Request): Promise<{ uid: string; email: string; token: string } | null> {
  const token = req.headers.authorization?.replace(/^Bearer /, "");
  if (!token) return null;
  const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${firebaseConfig.apiKey}`, {
    method: "POST", signal: AbortSignal.timeout(8000), headers: { "Content-Type": "application/json" }, body: JSON.stringify({ idToken: token }),
  });
  if (!res.ok) return null;
  const u = (await res.json()).users?.[0];
  return u?.localId ? { uid: u.localId, email: u.email || "", token } : null;
}

async function priceOf(kind: ItemKind, id: string, ticket?: string): Promise<{ label: string; amount: number }> {
  let label = "", amount = 0;
  if (kind === "plan") {
    const plan = Object.hasOwn(PLANS, id) ? PLANS[id as PlanId] : null;
    if (plan) ({ label, amount } = plan);
  } else if (kind === "magazine") {
    const e = allEditions(await list("magazines", true)).find(m => m.id === id && m.pdfUrl);
    if (e) { label = e.title; amount = toAmount(e.price); }
  } else if (kind === "article") {
    const a = withIssueArticles(await list("articles", true)).find((x: any) => x.id === id && x.isPremium && !x.isHidden);
    if (a) { label = `Article : ${a.title}`; amount = toAmount(a.price) || ARTICLE_PRICE; }
  } else if (kind === "event") {
    const e = (await list("events", true)).find(x => x.id === id);
    if (e && !isPastEvent(e)) {
      const type = e.ticketTypes?.length ? e.ticketTypes.find((t: any) => t.name === ticket) : { name: "Standard", price: e.price };
      if (type) { label = `${e.title} – ${type.name}`; amount = toAmount(type.price); }
    }
  }
  if (!label || amount <= 0) throw new PayError("item_unavailable", 404);
  return { label: label.slice(0, 140), amount };
}

// --- Freins : personne ne doit pouvoir faire sonner le téléphone des autres en boucle. ---
const tries = new Map<string, number[]>();
export function brake(key: string, max: number, minutes = 10) {
  const now = Date.now(), since = now - minutes * 6e4;
  if (tries.size > 5000) for (const [k, v] of tries) if (v[v.length - 1] < since) tries.delete(k);
  const recent = (tries.get(key) || []).filter(t => t > since);
  if (recent.length >= max) throw new PayError("too_many", 429);
  tries.set(key, [...recent, now]);
}
const address = (req: Request) => String(req.headers["cf-connecting-ip"] || req.ip || "");

// --- MMGate ---
async function mmgate(path: string, confirmed = false): Promise<any> {
  const token = env("MMGATE_PARTNER_TOKEN");
  const parts = [env("MMGATE_PARTNER_CODE"), env("MMGATE_USER"), env("MMGATE_PASSWORD")].join("/");
  // L'adresse contient le mot de passe : elle n'est jamais écrite dans le journal, même en cas d'erreur.
  const res = await fetch(`${env("MMGATE_URL").replace(/\/+$/, "")}/${path}/${parts}`, {
    signal: AbortSignal.timeout(45000),
    headers: { token, "X-Partner-Token": token, Authorization: `Bearer ${token}`, ...(confirmed && { "X-MMGate-Confirm-Duplicate": "1" }) },
  }).catch(() => { throw new PayError("gateway", 502); });
  return res.json().catch(() => { throw new PayError("gateway", 502); });
}

// --- Flutterwave ---
async function flutterwave(path: string, body?: unknown): Promise<any> {
  const res = await fetch(`https://api.flutterwave.com/v3/${path}`, {
    method: body ? "POST" : "GET", signal: AbortSignal.timeout(20000),
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${env("FLW_SECRET_KEY")}` },
    ...(body ? { body: JSON.stringify(body) } : {}),
  }).catch(() => { throw new PayError("gateway", 502); });
  return res.json().catch(() => { throw new PayError("gateway", 502); });
}

type State = { state: "paid" | "pending" | "failed"; code?: string };
async function stateOf(o: Order, transactionId?: string): Promise<State> {
  if (o.method === "momo") {
    const code = Number((await mmgate(`ETATO/${encodeURIComponent(o.ref)}`)).ETATO);
    if (code === 200) return { state: "paid" };
    if (code === 402) return { state: "failed", code: "insufficient" };
    if (code === 403) return { state: "failed", code: "cancelled" };
    if (code === 404) return { state: "failed", code: "not_found" };
    return { state: "pending" }; // en attente, ou panne passagère de l'opérateur : on ne conclut pas
  }
  const known = /^\d{1,20}$/.test(transactionId || "");
  const { data } = await flutterwave(known ? `transactions/${transactionId}/verify` : `transactions/verify_by_reference?tx_ref=${encodeURIComponent(o.ref)}`);
  if (!data || data.tx_ref !== o.ref) return { state: "pending" };
  if (data.status === "successful") return data.currency === "XAF" && Number(data.amount) >= o.amount ? { state: "paid" } : { state: "failed", code: "amount" };
  return data.status === "failed" ? { state: "failed", code: "card_refused" } : { state: "pending" };
}

// --- Ouverture des droits ---
let pass: { value: string; until: number } | null = null;
/** Accès du serveur à la base, avec le compte de service (réglage FIREBASE_SERVICE_ACCOUNT). Absent : null. */
async function serverPass(): Promise<string | null> {
  const raw = env("FIREBASE_SERVICE_ACCOUNT");
  if (!raw) return null;
  if (pass && pass.until > Date.now()) return pass.value;
  const key = JSON.parse(raw.startsWith("{") ? raw : Buffer.from(raw, "base64").toString());
  const now = Math.floor(Date.now() / 1000);
  const b64 = (o: unknown) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const claim = `${b64({ alg: "RS256", typ: "JWT" })}.${b64({ iss: key.client_email, scope: "https://www.googleapis.com/auth/datastore", aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3600 })}`;
  const jwt = `${claim}.${createSign("RSA-SHA256").update(claim).sign(key.private_key, "base64url")}`;
  const res = await fetch("https://oauth2.googleapis.com/token", { method: "POST", signal: AbortSignal.timeout(8000), body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: jwt }) });
  if (!res.ok) throw new Error(`compte de service refusé (${res.status})`);
  pass = { value: (await res.json()).access_token, until: Date.now() + 50 * 6e4 };
  return pass.value;
}

const str = (s: string) => ({ stringValue: s });
const fields = (o: Record<string, string | number>) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === "number" ? { integerValue: String(v) } : str(v)]));

async function commit(writes: unknown[], bearer?: string | null) {
  const res = await fetch(`${DOCS}:commit?key=${firebaseConfig.apiKey}`, {
    method: "POST", signal: AbortSignal.timeout(10000),
    headers: { "Content-Type": "application/json", ...(bearer && { Authorization: `Bearer ${bearer}` }) }, body: JSON.stringify({ writes }),
  });
  if (res.ok) return true;
  const error = (await res.json().catch(() => ({}))).error;
  if (error?.status === "ALREADY_EXISTS") return true; // déjà enregistré par une vérification précédente
  throw new Error(error?.status || `HTTP ${res.status}`);
}

async function grant(o: Order, userToken?: string) {
  const admin = await serverPass();
  if (o.kind === "event") {
    const id = createHash("sha256").update(o.ref).digest("hex").slice(0, 28);
    const b = o.buyer!;
    return commit([{
      update: { name: `${DB_NAME}/documents/reservations/${id}`, fields: fields({ eventId: o.id, eventTitle: o.label, userName: b.name, userEmail: b.email, userPhone: b.phone, ticketType: o.ticket || "Standard", status: "confirmed", amount: o.amount, paymentRef: o.ref, paymentMethod: o.method }) },
      updateTransforms: [{ fieldPath: "createdAt", setToServerValue: "REQUEST_TIME" }],
      currentDocument: { exists: false },
    }], admin);
  }
  // Sans compte de service, l'écriture se fait au nom de l'acheteur, dans les limites des règles de la base.
  const bearer = admin || userToken;
  const name = `${DB_NAME}/documents/users/${o.uid}`;
  const got = await fetch(`${DOCS}/users/${encodeURIComponent(o.uid)}`, { signal: AbortSignal.timeout(8000), headers: { Authorization: `Bearer ${bearer}` } });
  if (!got.ok) throw new Error(`profil illisible (${got.status})`);
  const profile = Object.fromEntries(Object.entries((await got.json()).fields || {}).map(([k, v]) => [k, decode(v)])) as any;
  if (profile.payments?.some((p: Payment) => p.ref === o.ref)) return true;

  const receipt: Payment = { ref: o.ref, label: o.label, amount: o.amount, method: o.method, at: o.at };
  const set: Record<string, string> = { lastPaymentAt: o.at }; // jamais vide : une écriture sans champ nommé remplacerait toute la fiche
  const add: any[] = [{ fieldPath: "payments", appendMissingElements: { values: [{ mapValue: { fields: fields(receipt as any) } }] } }];
  if (o.kind === "plan") {
    const paidAt = new Date(o.at);
    const running = profile.subscriptionStatus === "premium" && profile.premiumUntil ? new Date(profile.premiumUntil) : paidAt;
    Object.assign(set, { subscriptionStatus: "premium", subscriptionPlan: o.id, subscriptionId: o.ref, premiumUntil: addMonths(running > paidAt ? running : paidAt, PLANS[o.id as PlanId].months).toISOString() });
  } else {
    add.push({ fieldPath: o.kind === "magazine" ? "purchasedMagazines" : "purchasedArticles", appendMissingElements: { values: [str(o.id)] } });
  }
  return commit([{ update: { name, fields: fields(set) }, updateMask: { fieldPaths: Object.keys(set) }, updateTransforms: add, currentDocument: { exists: true } }], bearer);
}

// --- Adresses appelées par le site ---
const clean = (s: unknown, max = 120) => String(s ?? "").trim().slice(0, max);

export async function startPayment(req: Request, res: Response) {
  const b = req.body || {};
  const kind = clean(b.kind) as ItemKind, id = clean(b.id), ticket = clean(b.ticket) || undefined;
  const wanted = b.method === "card" ? "card" : "mobile";
  const method: Method = wanted === "mobile" && momoReady() ? "momo" : wanted;
  if (method !== "momo" && !cardReady()) throw new PayError("method_unavailable", 503);

  const who = await whoIs(req);
  if (!who && kind !== "event") throw new PayError("login", 401);
  const buyer = { name: clean(b.buyer?.name), email: clean(b.buyer?.email) || who?.email || "", phone: clean(b.buyer?.phone, 30) };
  if (!/^[\w.%+-]+@[\w.-]+\.[A-Za-z]{2,}$/.test(buyer.email)) throw new PayError("email");
  if (kind === "event" && !buyer.name) throw new PayError("name");
  let phone = clean(b.phone, 30).replace(/\D/g, "");
  if (method === "momo") {
    if (/^6\d{8}$/.test(phone)) phone = `237${phone}`;
    if (!/^2376\d{8}$/.test(phone)) throw new PayError("phone");
  }

  const { label, amount } = await priceOf(kind, id, ticket);
  if (toAmount(b.expected) !== amount) throw new PayError("price_changed", 409); // le client paie toujours le prix qu'il a vu

  brake(`ip:${address(req)}`, 15);
  if (method === "momo") brake(`tel:${phone}`, 5);

  const order = (ref: string) => signOrder({ kind, id, ticket, label, amount, uid: who?.uid || "", method, ref, at: new Date().toISOString(), ...(kind === "event" && { buyer }) });
  if (method === "momo") {
    const r = await mmgate(`PAIEMENTP/${phone}/${amount}`, b.confirmed === true);
    if (Number(r.ETAT) === 600) return res.json({ duplicate: true });
    if (Number(r.ETAT) !== 200 || !r.IDOPER) { console.error("MMGate a refusé la demande, ETAT :", r.ETAT); throw new PayError("refused", 502); }
    return res.json({ order: order(String(r.IDOPER)), amount });
  }
  const ref = `WIL-${Date.now()}-${createHash("sha256").update(`${Math.random()}${buyer.email}`).digest("hex").slice(0, 10)}`;
  const r = await flutterwave("payments", {
    tx_ref: ref, amount, currency: "XAF", payment_options: method === "card" ? "card" : "mobilemoneyxaf, mobilemoneyfranco", redirect_url: `${env("PUBLIC_URL") || SITE_URL}/paiement`,
    customer: { email: buyer.email, ...(buyer.name && { name: buyer.name }) },
    customizations: { title: "WIL Magazine", description: label, logo: `${SITE_URL}/couverture-wil.png` },
  });
  if (r.status !== "success" || !/^https:\/\//.test(r.data?.link || "")) { console.error("Flutterwave a refusé la demande :", r.message); throw new PayError("refused", 502); }
  res.json({ order: order(ref), link: r.data.link, amount });
}

export async function checkPayment(req: Request, res: Response) {
  const o = readOrder(req.body?.order);
  brake(`etat:${o.ref}`, 120);
  const who = o.kind === "event" ? null : await whoIs(req);
  if (o.kind !== "event" && who?.uid !== o.uid) throw new PayError("login", 401);
  const s = await stateOf(o, clean(req.body?.transactionId, 30));
  const item = { kind: o.kind, id: o.id, label: o.label, amount: o.amount };
  if (s.state !== "paid") return res.json({ ...s, item });
  try {
    await grant(o, who?.token);
    res.json({ state: "paid", item });
  } catch (error: any) {
    // L'argent est reçu mais l'accès n'est pas ouvert : à traiter à la main avec cette référence.
    console.error(`PAIEMENT REÇU, ACCÈS NON OUVERT : ${o.method} ${o.ref} (${o.label}) :`, error.message);
    res.json({ state: "paid", code: "grant_failed", ref: o.ref, item });
  }
}

export function paymentRoutes(app: Express) {
  const safe = (run: (req: Request, res: Response) => Promise<unknown>) => async (req: Request, res: Response) => {
    try { await run(req, res); } catch (error: any) {
      if (!(error instanceof PayError)) console.error("Paiement :", error.message);
      res.status(error.status || 500).json({ code: error.code && error instanceof PayError ? error.code : "gateway" });
    }
  };
  app.get("/api/paiement/moyens", (_req, res) => { const all = cardReady(); // « direct » : le numéro se saisit ici ; sinon tout se passe chez Flutterwave
    res.set("Cache-Control", "no-store").json({ mobile: all || momoReady(), card: all, direct: !all }); });
  app.post("/api/paiement", safe(startPayment));
  app.post("/api/paiement/etat", safe(checkPayment));
}
