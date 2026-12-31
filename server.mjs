import compression from "compression";
import express from "express";
import { rateLimit } from "express-rate-limit";
import helmet from "helmet";
import mysql from "mysql2/promise";
import { existsSync } from "node:fs";
import { createServer } from "node:http";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { callback } from "./src/options.mjs";
import { schema } from "./src/validation.mjs";
import { faqApi } from "./faq-api.mjs";

export function api(db) {
  const app = express();
  app.use(compression());
  if (process.env.TRUST_ONE_PROXY === "true") app.set("trust proxy", 1);
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          "script-src": ["'self'", "https://www.googletagmanager.com"],
          "connect-src": [
            "'self'",
            "https://*.google-analytics.com",
            "https://*.analytics.google.com",
            "https://www.googletagmanager.com",
          ],
          "upgrade-insecure-requests": process.env.PUBLIC_URL?.startsWith(
            "https:",
          )
            ? []
            : null,
        },
      },
      strictTransportSecurity: process.env.PUBLIC_URL?.startsWith("https:")
        ? undefined
        : false,
    }),
  );
  app.use("/api/faq", faqApi());
  const priority = (process.env.PRIORITY_TIMELINES || "")
    .split("|")
    .filter(Boolean);
  app.post(
    "/api/enquiries",
    rateLimit({
      windowMs: 600000,
      limit: 12,
      standardHeaders: true,
      legacyHeaders: false,
    }),
    express.json({ limit: "24kb" }),
    async (req, res) => {
      res.set("Cache-Control", "no-store");
      if (
        req.get("Sec-Fetch-Site") === "cross-site" ||
        (req.get("Origin") &&
          new URL(req.get("Origin")).host !== req.get("host"))
      )
        return res.sendStatus(403);
      const parsed = schema.safeParse(req.body);
      if (!parsed.success)
        return res
          .status(422)
          .json({ invalid: parsed.error.issues.map((i) => i.path[0]) });
      const d = parsed.data;
      const category = callback(d.type)
        ? "Callback requested"
        : priority.includes(d.timeline)
          ? "High priority"
          : d.timeline === "Exploring options"
            ? "Early-stage enquiry"
            : "Standard enquiry";
      const payload = JSON.stringify(d);
      let created = true;
      try {
        await db.execute(
          "INSERT INTO enquiries (id, received, category, payload) VALUES (?, ?, ?, ?)",
          [d.id, new Date().toISOString(), category, payload],
        );
      } catch (err) {
        if (err.code !== "ER_DUP_ENTRY") throw err;
        const [rows] = await db.execute(
          "SELECT payload FROM enquiries WHERE id=?",
          [d.id],
        );
        if (rows[0]?.payload !== payload) return res.sendStatus(409);
        created = false;
      }
      res.status(created ? 201 : 200).json({ accepted: true, created });
    },
  );
  app.use((err, req, res, next) => {
    res.sendStatus(err.status === 400 ? 400 : err.status === 413 ? 413 : 503);
  });
  const url = process.env.NA_TEST === "1" ? null : process.env.CRM_URL;
  if (url) {
    if (!url.startsWith("https://") || !process.env.CRM_TOKEN)
      throw Error("CRM requires HTTPS and CRM_TOKEN");
    let active = false;
    const sync = async () => {
      if (active) return;
      active = true;
      try {
        const [rows] = await db.execute(
          "SELECT * FROM enquiries WHERE synced=0 ORDER BY received LIMIT 20",
        );
        for (const row of rows) {
          try {
            const result = await fetch(url, {
              method: "POST",
              redirect: "error",
              signal: AbortSignal.timeout(8000),
              headers: {
                Authorization: "Bearer " + process.env.CRM_TOKEN,
                "Content-Type": "application/json",
                "Idempotency-Key": row.id,
              },
              body: JSON.stringify({
                ...JSON.parse(row.payload),
                received: row.received,
                category: row.category,
              }),
            });
            if (result.ok)
              await db.execute("UPDATE enquiries SET synced=1 WHERE id=?", [
                row.id,
              ]);
          } catch {
            console.warn("CRM unavailable. Enquiry retained.");
          }
        }
      } catch (err) {
        console.error("CRM queue unavailable", err.code);
      } finally {
        active = false;
      }
    };
    setInterval(sync, 30000).unref();
  }
  return app;
}

if (resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (existsSync(".env") && process.env.NA_TEST !== "1") process.loadEnvFile();
  const dev = process.argv.includes("--dev");
  const db = mysql.createPool({
    host: process.env.DB_HOST || "127.0.0.1",
    port: Number(process.env.DB_PORT || 3306),
    database: process.env.DB_NAME || "NA-TECH",
    user: process.env.DB_USER || "na_tech_app",
    password: process.env.DB_PASSWORD,
    charset: "utf8mb4",
    connectTimeout: dev ? 3000 : 10000,
  });
  const checkDatabase = () => db.execute("SELECT id FROM enquiries LIMIT 0");
  if (!dev) await checkDatabase();
  const app = api(db);
  const server = createServer(app);
  const port = Number(process.env.PORT || 5174);
  if (dev) {
    const vite = await (
      await import("vite")
    ).createServer({
      server: {
        middlewareMode: true,
        hmr: { server },
        fs: {
          deny: [
            "**/.env*",
            "**/*.sqlite*",
            "**/data/**",
            "**/*.pem",
            "**/.git/**",
          ],
        },
      },
      appType: "spa",
    });
    app.use((req, res, next) => {
      res.removeHeader("Content-Security-Policy");
      next();
    }, vite.middlewares);
    server.on("error", async (err) => {
      console.error(
        err.code === "EADDRINUSE"
          ? `Port ${port} is already in use. Check http://127.0.0.1:${port} or set a different PORT.`
          : err,
      );
      process.exitCode = 1;
      await vite.close();
      await db.end();
    });
  } else app.use(express.static("dist", { maxAge: 0 }));
  server.listen(
    port,
    dev || process.env.NA_TEST === "1"
      ? "127.0.0.1"
      : process.env.HOST || "0.0.0.0",
    () => {
      console.log("NA TECH http://localhost:" + server.address().port);
      if (dev)
        checkDatabase().catch((err) => {
          console.warn(
            `MariaDB check failed (${err.code}). Preview is available. Check XAMPP MySQL and .env before submitting enquiries.`,
          );
        });
    },
  );
}
