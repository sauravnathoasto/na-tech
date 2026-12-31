import { testDatabase } from "./database.mjs";
import { test } from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { randomUUID } from "node:crypto";
import { api } from "../server.mjs";
import {
  business,
  needs,
  types,
  methods,
  budgets,
  timings,
} from "../src/options.mjs";
import { schema } from "../src/validation.mjs";
const sample = {
  id: randomUUID(),
  business: business[0],
  industry: "",
  other: "",
  need: needs[0],
  current: "",
  url: "",
  changes: [],
  type: types[1],
  platform: "Custom code",
  tech: "",
  references: [],
  project: "",
  features: [],
  notes: "",
  budget: budgets[0],
  timeline: timings[0],
  name: "Alex Example",
  company: "",
  email: "alex@example.org",
  phone: "",
  method: "Email",
  time: "",
  marketing: false,
  attribution: {},
  websiteFax: "",
};
test("Optional fields and service branches", () => {
  const valid = (o) => schema.safeParse({ ...sample, ...o }).success;
  assert(valid({}));
  assert(valid({ need: needs[1], current: "Yes" }));
  assert(!valid({ need: needs[1] }));
  assert(!valid({ business: "Other" }));
  assert(!valid({ references: ["javascript:alert(1)"] }));
  assert(!valid({ references: Array(4).fill("https://example.org") }));
  assert(!valid({ method: "WhatsApp" }));
  assert(!valid({ websiteFax: "automated" }));
  assert(!valid({ budget: "" }));
  const phone = {
    method: methods[0],
    type: types[6],
    budget: "",
    timeline: "",
  };
  assert(!valid(phone));
  assert(valid({ ...phone, phone: "+44 20 7946 0123" }));
  assert(valid({ ...phone, phone: "+1 415 555 2671" }));
});
test("Database timeout returns 503 and the same enquiry can be retried", async (t) => {
  delete process.env.CRM_URL;
  const db = await testDatabase();
  t.after(() => db.end());
  const execute = t.mock.method(db, "execute");
  execute.mock.mockImplementationOnce(async () => {
    throw Object.assign(new Error("Connection timed out"), {
      code: "ETIMEDOUT",
    });
  });
  const server = api(db).listen(0, "127.0.0.1");
  t.after(() => server.close());
  await once(server, "listening");
  const body = JSON.stringify({ ...sample, id: randomUUID() });
  const send = () =>
    fetch(`http://127.0.0.1:${server.address().port}/api/enquiries`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
    });
  assert.equal((await send()).status, 503);
  assert.equal((await send()).status, 201);
});
test("Endpoint validates, stores once, rejects conflicting retries and rate limits", async (t) => {
  delete process.env.CRM_URL;
  const db = await testDatabase();
  t.after(() => db.end());
  const server = api(db).listen(0, "127.0.0.1");
  t.after(() => server.close());
  await once(server, "listening");
  const send = (overrides) =>
    fetch("http://127.0.0.1:" + server.address().port + "/api/enquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...sample, ...overrides }),
    });
  assert.equal((await send({ email: "bad" })).status, 422);
  assert.equal((await send({ websiteFax: "spam" })).status, 422);
  assert.deepEqual(await (await send()).json(), {
    accepted: true,
    created: true,
  });
  assert.deepEqual(await (await send()).json(), {
    accepted: true,
    created: false,
  });
  assert.equal((await send({ company: "Changed" })).status, 409);
  for (let i = 5; i < 12; i++) await send();
  assert.equal((await send()).status, 429);
});
