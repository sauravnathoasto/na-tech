import { z } from "zod";
import { isValidPhoneNumber } from "libphonenumber-js/min";

import {
  business,
  needs,
  types,
  changes,
  platforms,
  tech,
  features,
  budgets,
  timings,
  methods,
  times,
  maintenancePlans,
  websiteFlow,
  callback,
  current,
  projects,
} from "./options.mjs";
export function validLink(value) {
  try {
    const u = new URL(value);
    return (
      ["http:", "https:"].includes(u.protocol) &&
      u.hostname.includes(".") &&
      !u.username &&
      !u.password
    );
  } catch {
    return false;
  }
}
const link = z
  .string()
  .trim()
  .max(500)
  .refine(
    (v) => !v || validLink(v),
    "Use a full website address beginning with https://",
  );
const optional = (items) => z.enum(items).or(z.literal(""));
const short = z.string().trim().max(100);
export const attribution = z.strictObject(
  Object.fromEntries(
    ["source", "medium", "campaign", "content", "term"].map((k) => [
      "utm_" + k,
      z
        .string()
        .regex(/^[a-zA-Z0-9_. -]{1,90}$/)
        .optional(),
    ]),
  ),
);
export const schema = z
  .strictObject({
    id: z.uuid(),
    business: optional(business),
    other: short,
    industry: short,
    need: optional(needs),
    current: optional(current),
    maintenance: optional(maintenancePlans).optional(),
    url: link,
    changes: z.array(z.enum(changes)).max(changes.length),
    type: optional(types),
    platform: optional(platforms),
    tech: optional(tech),
    references: z.array(link).max(3),
    project: optional(projects),
    features: z.array(z.enum(features)).max(features.length),
    notes: z.string().trim().max(2000),
    budget: optional(budgets),
    timeline: optional(timings),
    name: short.min(2),
    company: short,
    email: z.email().max(254),
    phone: z.string().trim().max(32),
    method: optional(methods),
    time: optional(times),
    marketing: z.boolean(),
    attribution,
    websiteFax: z.literal(""),
  })
  .superRefine((d, ctx) => {
    const require = (key, message) =>
      ctx.addIssue({ code: "custom", path: [key], message });
    for (const field of ["business", "need", "type", "method"])
      if (!d[field]) require(field, "Choose an option.");
    if (d.business === "Other" && !d.other)
      require("other", "Enter your business type.");

    const flow = websiteFlow(d.need, d.maintenance, d.current);
    if (!flow.askStatus && d.current)
      require("current", "Website status is not needed for this service.");
    if (flow.requireLink && !d.url)
      require("url", "Enter your website address.");
    if (!flow.showLink && d.url)
      require("url", "A website address does not apply to this selection.");
    if (flow.support && !d.maintenance)
      require("maintenance", "Choose monthly or yearly maintenance.");
    if (flow.askChanges && !d.changes.length)
      require("changes", "Choose at least one improvement.");
    if (!flow.askChanges && d.changes.length)
      require("changes", "Improvements only apply to redesign or improvement projects.");

    if (callback(d.type)) {
      if (d.method !== methods[0])
        require("method", "Choose phone for a callback.");
    } else {
      if (!d.platform)
        require("platform", "Choose a platform or request a recommendation.");
      if (d.platform === "Custom code" && !d.tech)
        require("tech", "Choose a technology or request a recommendation.");
    }
    if (!d.budget) require("budget", "Choose a budget range or I’m flexible.");
    if (!d.timeline) require("timeline", "Choose a start time.");
    if (
      !d.phone ||
      !["GB", "US", "IN"].some((country) =>
        isValidPhoneNumber(d.phone, country),
      )
    )
      require("phone", "Enter a valid UK, US or Indian number, or include your country code.");
  });
