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
  existing,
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
    business: z.enum(business),
    other: short,
    industry: short,
    need: z.enum(needs),
    current: optional(current),
    url: link,
    changes: z.array(z.enum(changes)).max(changes.length),
    type: z.enum(types),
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
    phone: z.string().max(32),
    method: z.enum(methods),
    time: optional(times),
    marketing: z.boolean(),
    attribution,
    websiteFax: z.literal(""),
  })
  .superRefine((d, ctx) => {
    const require = (key, message) =>
      ctx.addIssue({ code: "custom", path: [key], message });
    if (d.business === "Other" && !d.other)
      require("other", "Enter your business type.");
    if (existing(d.need) && !d.current)
      require("current", "Choose your website status.");
    if (callback(d.type)) {
      if (d.method !== methods[0])
        require("method", "Choose phone for a callback.");
    } else {
      if (!d.budget) require("budget", "Choose a budget or ask for guidance.");
      if (!d.timeline) require("timeline", "Choose a start time.");
    }
    if (
      (d.phone || [methods[0], methods[2]].includes(d.method)) &&
      !isValidPhoneNumber(d.phone, "GB")
    )
      require("phone", "Enter a valid phone number including the country code.");
  });
