import express from "express";
import fs from "fs";
import { GoogleGenAI } from "@google/genai";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import { magazineRoutes } from "./server-magazines";
import { paymentRoutes } from "./server-payments";
import { isTeamMember, renderPage, sitemap } from "./server-seo";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.disable("x-powered-by");
  // Seul l'assistant éditorial reçoit de gros fichiers.
  app.use("/api/ai/generate", express.json({ limit: '50mb' }));
  app.use(express.json({ limit: '200kb' }));
  
  // Set Content Security Policy headers
  app.use((req, res, next) => {
    res.setHeader(
      "Content-Security-Policy",
      "default-src 'self' https: wss: data: blob: 'unsafe-inline' 'unsafe-eval'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https: blob:; style-src 'self' 'unsafe-inline' https:; font-src 'self' data: https:; img-src 'self' data: blob: https: http:; connect-src 'self' https: wss:; frame-src 'self' https:;"
    );
    next();
  });

  // Assistant éditorial : la clé Gemini reste sur le serveur, et seule l'équipe connectée peut s'en servir.
  app.post("/api/ai/generate", async (req, res) => {
    try {
      const idToken = req.headers.authorization?.replace(/^Bearer /, "");
      if (!idToken || !(await isTeamMember(idToken))) return res.status(403).json({ error: "Réservé à l'équipe de rédaction." });
      if (!process.env.GEMINI_API_KEY) return res.status(500).json({ error: "La clé Gemini est manquante sur le serveur." });
      const { contents, config } = req.body;
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({ model: "gemini-2.5-flash", contents, config });
      res.json({ text: response.text ?? "" });
    } catch (error: any) {
      console.error("Assistant éditorial :", error.message);
      res.status(502).json({ error: "L'assistant n'a pas répondu. Réessayez." });
    }
  });

  paymentRoutes(app);
  magazineRoutes(app);

  // Health check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  app.get("/robots.txt", (req, res) => {
    res.type("text/plain").send("User-agent: *\nDisallow: /dashboard\nDisallow: /api/\n\nSitemap: https://wilmagazinetv.com/sitemap.xml\n");
  });
  app.get("/sitemap.xml", async (req, res) => {
    try {
      res.type("application/xml").set("Cache-Control", "public, max-age=3600").send(await sitemap());
    } catch {
      res.status(503).set("Retry-After", "600").send("Plan du site momentanément indisponible");
    }
  });
  app.all("/api/*", (req, res) => res.status(404).json({ error: "Adresse inconnue" }));

  // Chaque page part avec son titre, sa description et son texte, puis le site prend le relais.
  const sendPage = async (req: express.Request, res: express.Response, template: string) => {
    const pathname = req.path.length > 1 ? req.path.replace(/\/+$/, "") || "/" : "/";
    try {
      const page = await renderPage(template, pathname, req.query);
      if (page.redirect) return res.redirect(301, page.redirect);
      res.status(page.status).set("Cache-Control", "public, max-age=0, must-revalidate").type("html").send(page.html);
    } catch (error: any) {
      // Base injoignable : le site s'ouvre quand même. 503 dit à Google de repasser, sans retirer la page.
      console.error("Page non préparée :", pathname, error.message);
      res.status(503).set("Retry-After", "600").type("html").send(template);
    }
  };

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({ server: { middlewareMode: true }, appType: "custom" });
    app.use(vite.middlewares);
    app.get("*", async (req, res) => sendPage(req, res, await vite.transformIndexHtml(req.originalUrl, fs.readFileSync(path.join(__dirname, "index.html"), "utf8"))));
  } else {
    const distPath = path.join(__dirname, "dist");
    const template = fs.readFileSync(path.join(distPath, "index.html"), "utf8");
    // Le nom de ces fichiers change à chaque version : ils peuvent être gardés un an.
    app.use("/assets", express.static(path.join(distPath, "assets"), { immutable: true, maxAge: "1y", fallthrough: false }));
    app.use(express.static(distPath, { index: false, maxAge: "1d" }));
    app.get("*", (req, res) => sendPage(req, res, template));
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
