import { Router, json } from "express";
import { rateLimit } from "express-rate-limit";
import { faqPrompt, retrieve } from "./src/faq.mjs";

export function faqApi(env = process.env, request = fetch) {
  const router = Router();
  const { FAQ_MODEL_URL: url, FAQ_MODEL: model, FAQ_API_KEY: key } = env;
  router.post(
    "/",
    rateLimit({ windowMs: 60000, limit: 15 }),
    json({ limit: "4kb" }),
    async (req, res) => {
      res.set("Cache-Control", "no-store");
      if (req.get("Sec-Fetch-Site") === "cross-site")
        return res.sendStatus(403);
      const question = req.body?.question;
      if (
        typeof question !== "string" ||
        !question.trim() ||
        question.length > 360
      )
        return res.sendStatus(400);
      const sources = retrieve(question);
      if (sources.length && url && model) {
        try {
          const response = await request(url, {
            method: "POST",
            redirect: "error",
            signal: AbortSignal.timeout(8000),
            headers: {
              "Content-Type": "application/json",
              ...(key ? { Authorization: `Bearer ${key}` } : {}),
            },
            body: JSON.stringify({
              model,
              max_tokens: 180,
              temperature: 0,
              messages: [
                { role: "system", content: faqPrompt(sources) },
                { role: "user", content: question },
              ],
            }),
          });
          if (response.ok) {
            const data = await response.json();
            const answer = data.choices?.[0]?.message?.content?.trim();
            if (answer && /^UNKNOWN\b/i.test(answer))
              return res.json({ sources: [] });
            if (
              answer &&
              answer.length < 1000 &&
              data.choices[0].finish_reason !== "length"
            )
              return res.json({ sources, answer });
          }
        } catch {
          console.warn("FAQ model unavailable. Showing saved answers.");
        }
      }
      res.json({ sources });
    },
  );
  return router;
}
