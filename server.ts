import express from "express";
import fs from "fs";
import { GoogleGenAI } from "@google/genai";
import path from "path";
import { fileURLToPath } from "url";
import Stripe from "stripe";
import dotenv from "dotenv";
import { isTeamMember, renderPage, sitemap } from "./server-seo";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const stripe = process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY) : null;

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

  // --- MMGate Mobile Money Gateway Integration ---

  // 1. Initialiser un paiement: PAIEMENTP
  app.post("/api/mmgate/payment", async (req, res) => {
    const { phoneNumber, amount, reference } = req.body;
    
    const mmgateUrl = process.env.MMGATE_URL;
    const cdprt = process.env.MMGATE_PARTNER_CODE;
    const usr = process.env.MMGATE_USER;
    const pwd = process.env.MMGATE_PASSWORD;
    const token = process.env.MMGATE_PARTNER_TOKEN;

    if (!mmgateUrl || !token || !cdprt || !usr || !pwd) {
      console.error("MMGate Configuration missing.");
      return res.status(500).json({ error: "Passerelle de paiement non configurée." });
    }

    try {
      // Nettoyer le numéro (format international sans + ou espace, ex 23769...)
      const expo = phoneNumber?.replace(/[^0-9]/g, '');
      if (!expo) {
        return res.status(400).json({ error: "Numéro de téléphone invalide ou manquant." });
      }

      const monto = Math.round(Number(amount));
      if (!monto || isNaN(monto) || monto <= 0) {
         return res.status(400).json({ error: "Montant nul ou invalide." });
      }

      // Construction de l'URL (avec slash final géré)
      const baseUrl = mmgateUrl.endsWith('/') ? mmgateUrl.slice(0, -1) : mmgateUrl;
      const paymentUrl = `${baseUrl}/PAIEMENTP/${expo}/${monto}/${cdprt}/${usr}/${pwd}`;

      console.log(`Initialisation paiement MMGate: ${monto} FCFA`); // l'adresse contient le mot de passe : ne jamais l'écrire ici

      const response = await fetch(paymentUrl, {
        method: "GET",
        headers: {
          "token": token,
          "Token": token,
          "X-Partner-Token": token,
          "Authorization": `Bearer ${token}`
        }
      });

      const responseText = await response.text();
      let data;
      try {
        data = JSON.parse(responseText);
      } catch (e) {
        console.error("Invalid JSON from MMGate:", responseText);
        return res.status(502).json({ error: "Réponse invalide de l'opérateur (MMGate)", details: responseText });
      }

      console.log("MMGate PAIEMENTP Response:", data);
      res.json(data);
    } catch (error: any) {
      console.error("MMGate Payment Error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // 1.b. Confirmer un doublon (X-MMGate-Confirm-Duplicate)
  app.post("/api/mmgate/payment/confirm-duplicate", async (req, res) => {
    const { phoneNumber, amount, reference } = req.body;
    
    const mmgateUrl = process.env.MMGATE_URL;
    const cdprt = process.env.MMGATE_PARTNER_CODE;
    const usr = process.env.MMGATE_USER;
    const pwd = process.env.MMGATE_PASSWORD;
    const token = process.env.MMGATE_PARTNER_TOKEN;

    try {
      const expo = phoneNumber?.replace(/[^0-9]/g, '');
      const monto = Math.round(Number(amount));
      
      if (!expo || !monto || isNaN(monto) || monto <= 0) {
        return res.status(400).json({ error: "Paramètres invalides pour la confirmation." });
      }

      const baseUrl = mmgateUrl?.endsWith('/') ? mmgateUrl.slice(0, -1) : mmgateUrl;
      const paymentUrl = `${baseUrl}/PAIEMENTP/${expo}/${monto}/${cdprt}/${usr}/${pwd}`;

      const response = await fetch(paymentUrl, {
        method: "GET",
        headers: {
          "token": token || '',
          "Token": token || '',
          "X-Partner-Token": token || '',
          "Authorization": `Bearer ${token}`,
          "X-MMGate-Confirm-Duplicate": "1"
        }
      });

      const data = await response.json();
      res.json(data);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // 2. Vérifier le statut: ETATO
  app.get("/api/mmgate/status/:idoper", async (req, res) => {
    const { idoper } = req.params;

    const mmgateUrl = process.env.MMGATE_URL;
    const cdprt = process.env.MMGATE_PARTNER_CODE;
    const usr = process.env.MMGATE_USER;
    const pwd = process.env.MMGATE_PASSWORD;
    const token = process.env.MMGATE_PARTNER_TOKEN;

    if (!mmgateUrl || !cdprt || !usr || !pwd) {
      return res.status(500).json({ error: "Passerelle de paiement non configurée." });
    }

    try {
      const baseUrl = mmgateUrl.endsWith('/') ? mmgateUrl.slice(0, -1) : mmgateUrl;
      const statusUrl = `${baseUrl}/ETATO/${idoper}/${cdprt}/${usr}/${pwd}`;

      const response = await fetch(statusUrl, {
        method: "GET",
        headers: {
          "token": token || '',
          "Token": token || '',
          "X-Partner-Token": token || '',
          "Authorization": `Bearer ${token}`
        }
      });

      const data = await response.json();
      res.json(data);
    } catch (error: any) {
      console.error("MMGate Status Error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // --- Fin MMGate ---

  // Stripe Checkout Session Endpoint
  app.post("/api/create-checkout-session", async (req, res) => {
    if (!stripe) {
      return res.status(500).json({ error: "Stripe is not configured" });
    }

    const { priceId, userId, email } = req.body;

    try {
      const session = await stripe.checkout.sessions.create({
        payment_method_types: ["card"],
        line_items: [
          {
            price: priceId,
            quantity: 1,
          },
        ],
        mode: "subscription",
        success_url: `${req.headers.origin}/dashboard?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${req.headers.origin}/subscribe`,
        customer_email: email,
        metadata: {
          userId: userId,
        },
      });

      res.json({ id: session.id });
    } catch (error: any) {
      console.error("Stripe Error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Flutterwave Verification Endpoint
  app.post("/api/verify-payment", async (req, res) => {
    const { transaction_id } = req.body;
    const secretKey = process.env.FLW_SECRET_KEY;

    if (!secretKey) {
      console.error("CRITICAL: FLW_SECRET_KEY is not set in environment variables.");
      return res.status(500).json({ 
        error: "Le serveur de paiement n'est pas configuré (FLW_SECRET_KEY manquant).",
        status: "error"
      });
    }

    try {
      console.log(`Verifying Flutterwave transaction: ${transaction_id}`);
      const response = await fetch(`https://api.flutterwave.com/v3/transactions/${transaction_id}/verify`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${secretKey}`
        }
      });

      const data = await response.json();
      
      if (!response.ok) {
        console.error("Flutterwave API Error:", data);
        return res.status(response.status).json(data);
      }

      console.log("Flutterwave Verification Success:", data.status);
      res.json(data);
    } catch (error: any) {
      console.error("Flutterwave Verification Exception:", error);
      res.status(500).json({ error: error.message, status: "error" });
    }
  });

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
