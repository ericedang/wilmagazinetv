// Lecture des numéros payants. L'adresse du PDF est chiffrée dans la base : seul ce serveur sait l'ouvrir.
// Les pages sont envoyées une par une, après contrôle de l'abonnement ou de l'achat.
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "crypto";
import type { Express, Request, Response } from "express";
import { brake, whoIs } from "./server-payments";
import { decode, DOCS, isTeamMember, list } from "./server-seo";
import { hasPremium, SEALED } from "./src/lib/access";

// PDF_SECRET de préférence. Sans lui, un secret déjà présent sur le serveur sert de clé : ne pas le retirer sans remettre les PDF.
const keys = () => ["PDF_SECRET", "MMGATE_PARTNER_TOKEN", "MMGATE_PASSWORD"].map(k => (process.env[k] || "").trim()).filter(Boolean)
  .map(s => createHash("sha256").update(`wil-pdf|${s}`).digest());

const SOURCE = /^https:\/\/res\.cloudinary\.com\/[\w-]+\/image\/upload\/(?:v\d+\/)?[\w./%-]+\.pdf$/i;

export function seal(url: string): string {
  const [key] = keys();
  if (!key) throw new Error("aucun secret pour chiffrer");
  const iv = randomBytes(12), c = createCipheriv("aes-256-gcm", key, iv);
  const body = Buffer.concat([c.update(url, "utf8"), c.final()]);
  return SEALED + Buffer.concat([iv, c.getAuthTag(), body]).toString("base64url");
}

export function open(value: string): string | null {
  if (!value?.startsWith(SEALED)) return SOURCE.test(value || "") ? value : null; // numéro pas encore protégé
  const raw = Buffer.from(value.slice(SEALED.length), "base64url");
  for (const key of keys()) {
    try {
      const d = createDecipheriv("aes-256-gcm", key, raw.subarray(0, 12), { authTagLength: 16 });
      d.setAuthTag(raw.subarray(12, 28));
      const url = Buffer.concat([d.update(raw.subarray(28)), d.final()]).toString("utf8");
      if (SOURCE.test(url)) return url;
    } catch { /* clé suivante */ }
  }
  return null;
}

// Droit de lecture gardé deux minutes, pour ne pas interroger la base à chaque page.
const rights = new Map<string, { uid: string; until: number }>();
async function reader(req: Request, id: string): Promise<{ uid: string } | number> {
  const token = req.headers.authorization?.replace(/^Bearer /, "");
  if (!token) return 401;
  const slot = createHash("sha256").update(`${id}|${token}`).digest("hex");
  const known = rights.get(slot);
  if (known && known.until > Date.now()) return known;
  const who = await whoIs(req);
  if (!who) return 401;
  const res = await fetch(`${DOCS}/users/${encodeURIComponent(who.uid)}`, { signal: AbortSignal.timeout(8000), headers: { Authorization: `Bearer ${token}` } });
  if (!res.ok) return res.status === 404 ? 403 : 502;
  const profile = Object.fromEntries(Object.entries((await res.json()).fields || {}).map(([k, v]) => [k, decode(v)])) as any;
  if (!hasPremium(profile) && !profile.purchasedMagazines?.includes(id)) return 403;
  if (rights.size > 2000) rights.clear();
  const ok = { uid: who.uid, until: Date.now() + 2 * 6e4 };
  rights.set(slot, ok);
  return ok;
}

export async function readPage(req: Request, res: Response) {
  res.set({ "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex" });
  try {
    const id = String(req.params.id), page = Number(req.params.page);
    if (!Number.isInteger(page) || page < 1 || page > 400) return res.status(404).json({ code: "end" });
    const who = await reader(req, id);
    if (typeof who === "number") return res.status(who).json({ code: who === 401 ? "login" : who === 403 ? "locked" : "gateway" });
    brake(`lecture:${who.uid}`, 400);
    const find = async (fresh: boolean) => (await list("magazines", fresh)).find(m => m.id === id);
    const url = open(((await find(false)) || (await find(true)))?.pdfUrl);
    if (!url) { console.error("PDF illisible pour le numéro", id); return res.status(503).json({ code: "gateway" }); }
    const image = await fetch(url.replace("/upload/", `/upload/pg_${page},w_1400,c_limit,q_auto,f_jpg/`).replace(/\.pdf$/i, ".jpg"), { signal: AbortSignal.timeout(25000) });
    if (!image.ok) return image.status < 500 && page > 1 ? res.status(404).json({ code: "end" }) : res.status(502).json({ code: "gateway" });
    res.type("image/jpeg").send(Buffer.from(await image.arrayBuffer()));
  } catch (e: any) {
    if (e?.status === 429) return res.status(429).json({ code: "slow_down" });
    console.error("Lecture du magazine :", e?.message);
    res.status(502).json({ code: "gateway" });
  }
}

/** L'équipe confie l'adresse d'un PDF ; elle reçoit la version chiffrée à ranger dans la base. */
export async function sealFile(req: Request, res: Response) {
  res.set("Cache-Control", "no-store");
  try {
    const token = req.headers.authorization?.replace(/^Bearer /, "");
    if (!token || !(await isTeamMember(token))) return res.status(403).json({ code: "team" });
    const url = String(req.body?.url || "").trim();
    if (!SOURCE.test(url)) return res.status(400).json({ code: "source" });
    if (!keys().length) return res.status(503).json({ code: "secret" });
    res.json({ sealed: seal(url) });
  } catch (e: any) {
    console.error("Protection du PDF :", e?.message);
    res.status(502).json({ code: "gateway" });
  }
}

export function magazineRoutes(app: Express) {
  app.get("/api/magazines/:id/pages/:page", readPage);
  app.post("/api/magazines/proteger", sealFile);
}
