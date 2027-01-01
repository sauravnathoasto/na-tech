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
  tech: "Recommend a technology",
  references: [],
  project: "",
  features: [],
  notes: "",
  budget: budgets[0],
  timeline: timings[0],
  name: "Alex Example",
  company: "",
  email: "alex@example.org",
  phone: "4155552671",
  method: "Email",
  time: "",
  marketing: false,
  attribution: {},
  websiteFax: "",
};
test("Service rules apply before later fields are complete", () => {
  const valid = (o) => schema.safeParse({ ...sample, ...o }).success;
  assert(valid({}));
  for (const key of [
    "need",
    "type",
    "platform",
    "tech",
    "budget",
    "timeline",
    "method",
    "email",
    "phone",
    "business",
  ])
    assert(!valid({ [key]: "" }), key);
  assert(!valid({ business: "Other" }));
  assert(!valid({ references: ["javascript:alert(1)"] }));
  assert(!valid({ references: Array(4).fill("https://example.org") }));
  assert(!valid({ websiteFax: "automated" }));
  assert(!valid({ time: "Anytime" }));
  const site = { url: "https://example.org", current: "" };
  for (const need of [needs[1], needs[2]]) {
    for (const maintenance of [undefined, "Monthly", "Yearly"]) {
      const request = { ...site, need, maintenance, changes: ["Appearance"] };
      assert(valid(request));
      assert(!valid({ ...request, changes: [] }));
      assert(!valid({ ...request, url: "" }));
    }
  }
  assert(valid({ ...site, need: needs[5], maintenance: "Monthly" }));
  assert(!valid({ ...site, need: needs[5] }));
  assert(
    !valid({
      ...site,
      need: needs[5],
      maintenance: "Monthly",
      changes: ["Complete revamp"],
    }),
  );
  assert(valid({ current: "", maintenance: "Yearly" }));
  assert(!valid({ current: "", maintenance: "" }));
  assert(!valid({ current: "No" }));
  assert(!valid({ current: "Yes I have" }));
  for (const maintenance of [undefined, "Monthly", "Yearly"]) {
    assert(valid({ maintenance }));
    assert(!valid({ maintenance, url: site.url }));
    assert(!valid({ maintenance, current: "Yes I have", url: site.url }));
  }
  for (const need of [needs[3], needs[4], needs[6]]) {
    assert(valid({ need }));
    assert(valid({ need, current: "Currently offline" }));
    assert(!valid({ need, current: "Yes I have" }));
    assert(valid({ need, current: "Yes I have", url: site.url }));
    assert(valid({ need, maintenance: "Monthly" }));
    assert(valid({ need, maintenance: "Yearly", url: site.url }));
  }
  assert(valid({ platform: "Recommend a platform", tech: "" }));
  assert(!valid({ budget: "I need pricing guidance" }));
  assert(!valid({ timeline: "Within 2 weeks" }));
  const incomplete = schema.safeParse({
    ...sample,
    need: needs[1],
    current: "",
    type: "",
    method: "",
    email: "",
    name: "",
  });
  for (const key of ["url", "changes"])
    assert(incomplete.error.issues.some((issue) => issue.path[0] === key));
});
test("Both contact fields are required for every method and callbacks require timing", () => {
  const valid = (o) => schema.safeParse({ ...sample, ...o }).success;
  for (const method of methods) {
    assert(!valid({ method, phone: "" }));
    assert(!valid({ method, email: "" }));
    for (const phone of [
      "4155552671",
      "(415) 555-2671",
      "+1 415 555 2671",
      "020 7946 0123",
      "+44 20 7946 0123",
      "+91 9876543210",
      "9876543210",
    ])
      assert(valid({ method, phone }), phone);
  }
  assert(!valid({ phone: "123" }));
  const call = { method: methods[0], type: types[6], platform: "", tech: "" };
  assert(valid(call));
  assert(!valid({ ...call, budget: "" }));
  assert(!valid({ ...call, timeline: "" }));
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
