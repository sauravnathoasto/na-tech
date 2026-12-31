import assert from "node:assert/strict";
import { once } from "node:events";
import test from "node:test";
import express from "express";
import { faq, retrieve } from "../src/faq.mjs";
import { faqApi } from "../faq-api.mjs";

test("FAQ retrieval handles exact questions, synonyms and multiple topics", () => {
  faq.forEach(({ question }, id) => assert.deepEqual(retrieve(question), [id]));
  assert.deepEqual(retrieve("Do you work with Shopify?"), [15]);
  assert.deepEqual(
    retrieve("How much will it cost and how long will it take?"),
    [0, 1],
  );
  assert.deepEqual(retrieve("What is the weather?"), []);
});

test("FAQ generation uses retrieved context and falls back if the model is down", async (t) => {
  const calls = [];
  const model = async (_, options) => {
    calls.push(JSON.parse(options.body));
    if (calls.length > 1) return new Response(null, { status: 503 });
    return Response.json({
      choices: [{ message: { content: "We can plan redirects." } }],
    });
  };
  const server = express()
    .use(
      faqApi(
        { FAQ_MODEL_URL: "http://localhost/model", FAQ_MODEL: "test" },
        model,
      ),
    )
    .listen(0, "127.0.0.1");
  t.after(() => server.close());
  await once(server, "listening");
  const ask = (question) =>
    fetch(`http://127.0.0.1:${server.address().port}/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question }),
    });
  assert.equal((await ask(" ")).status, 400);
  assert.equal((await ask("x".repeat(361))).status, 400);
  assert.deepEqual(await (await ask("weather")).json(), { sources: [] });
  assert.equal(calls.length, 0);
  assert.deepEqual(await (await ask("SEO")).json(), {
    sources: [9],
    answer: "We can plan redirects.",
  });
  assert.ok(calls[0].messages[0].content.includes(faq[9].answer));
  assert.ok(!calls[0].messages[0].content.includes(faq[0].answer));
  assert.deepEqual(await (await ask("SEO")).json(), { sources: [9] });
});
