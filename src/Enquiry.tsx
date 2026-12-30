import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Phone,
  Plus,
  X,
  CheckCircle2,
} from "lucide-react";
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
} from "./options.mjs";
import { track, campaign } from "./consent";

export type Preset = {
  need?: string;
  type?: string;
  project?: string;
  call?: boolean;
};
const labels = [
  "Business",
  "Requirement",
  "Website type",
  "Technology",
  "Details",
  "Budget & timing",
  "Contact",
  "Review",
];
const industries =
  "Retail|Healthcare|Construction|Property and real estate|Finance|Technology|Education|Hospitality|Restaurants|Fashion|Jewellery|Manufacturing|Professional services|Automotive|Beauty and wellness|Other".split(
    "|",
  );
const hints = [
  "Show your services and contact details",
  "Reach business buyers",
  "Sell products online",
  "Present an established organisation",
  "Build a portal or integration",
  "Focus on one campaign",
  "Skip technical questions and request a callback",
];
const blank = {
  business: "",
  other: "",
  industry: "",
  need: "",
  current: "",
  url: "",
  changes: [] as string[],
  type: "",
  platform: "",
  tech: "",
  references: [""],
  project: "",
  features: [] as string[],
  notes: "",
  budget: "",
  timeline: "",
  name: "",
  company: "",
  email: "",
  phone: "+44 ",
  method: "",
  time: "",
  marketing: false,
  websiteFax: "",
};
type Answer = typeof blank;
type Field = keyof Answer;
const fields: Field[][] = [
  ["business", "other", "industry"],
  ["need", "current", "url", "changes"],
  ["type"],
  ["platform", "tech"],
  ["project", "references", "features", "notes"],
  ["budget", "timeline"],
  ["name", "company", "email", "method", "phone", "time", "marketing"],
];
const text: Partial<Record<Field, string>> = {
  business: "What type of business do you run?",
  other: "Describe your business",
  industry: "Which industry are you in?",
  need: "What do you need help with?",
  current: "Do you currently have a website?",
  url: "Current website address",
  changes: "What would you like to improve?",
  type: "What kind of website are you looking for?",
  platform: "Do you prefer a website platform?",
  tech: "Do you prefer a technology?",
  features: "What should your website do?",
  notes: "Anything else about your project?",
  budget: "What is your estimated project budget?",
  timeline: "When would you like to start?",
  name: "Full name",
  company: "Business name",
  email: "Business email",
  method: "Preferred contact method",
  phone: "Phone number",
  time: "Preferred time (UK local time)",
};
import { settings } from "./content";
const mail = settings.VITE_EMAIL;
export function Enquiry({
  preset,
  privacy,
  free,
}: {
  preset: Preset | null;
  privacy: () => void;
  free: boolean;
}) {
  const [a, set] = useState(blank),
    [step, go] = useState(0),
    [errors, report] = useState<Record<string, string>>({});
  const [status, change] = useState(""),
    [editing, edit] = useState(false);
  const section = useRef<HTMLElement>(null),
    begun = useRef(false),
    done = useRef(false),
    locked = useRef(false),
    id = useRef(""),
    sent = useRef("");
  const call = callback(a.type),
    route = call ? [0, 1, 2, 6, 7] : [0, 1, 2, 3, 4, 5, 6, 7];
  const phone = call || a.method === methods[0] || a.method === "WhatsApp";
  function focus(next: number, entering = false) {
    go(next);
    report({});
    change("");
    requestAnimationFrame(() => {
      const form = section.current?.querySelector("form");
      if (!form) return;
      form.querySelector("h3")?.focus({ preventScroll: true });
      const bounds = form.getBoundingClientRect();
      if (entering || bounds.top < 68 || bounds.bottom > window.innerHeight) {
        form.scrollIntoView({ behavior: "instant", block: "start" });
      }
    });
  }
  function begin() {
    if (!begun.current) {
      track("form_started");
      begun.current = true;
    }
  }
  useEffect(() => {
    if (!preset || locked.current) return;
    const fresh = done.current;
    if (fresh) {
      set(blank);
      done.current = false;
      begun.current = false;
      id.current = "";
      sent.current = "";
    }
    begin();
    edit(false);
    set((prev) => {
      const next = { ...prev };
      if (preset.need) {
        next.need = preset.need;
        if (!preset.type && prev.need !== preset.need) next.type = "";
      }
      if (preset.type) next.type = preset.type;
      if (preset.project) next.project = preset.project;
      if (preset.call) {
        next.type = types[6];
        next.method = methods[0];
        if (!next.need) next.need = needs[6];
      } else if (preset.need && callback(next.type)) next.type = "";
      return next;
    });
    if (
      !fresh &&
      !preset.call &&
      !preset.need &&
      !preset.type &&
      !preset.project
    ) {
      section.current?.querySelector("form")?.scrollIntoView();
      return;
    }
    focus(
      !fresh && preset.call && a.business && a.business !== "Other" ? 6 : 0,
      true,
    );
  }, [preset]);
  useEffect(() => {
    const abandon = () => {
      if (begun.current && !done.current) track("form_abandoned");
    };
    window.addEventListener("pagehide", abandon);
    return () => window.removeEventListener("pagehide", abandon);
  }, []);
  function update(k: Field, v: Answer[Field]) {
    begin();
    report({});
    change("");
    const next = { ...a, [k]: v };
    if (k === "need" && v === needs[3]) next.type = types[2];
    else if (k === "need" && a.need === needs[3] && v !== a.need)
      next.type = "";
    if (k === "type" && v === types[6]) next.method = methods[0];
    set(next);
  }
  function clean() {
    return {
      ...a,
      other: a.business === "Other" ? a.other : "",
      current: existing(a.need) ? a.current : "",
      url: existing(a.need) && a.current === "Yes" ? a.url : "",
      changes: existing(a.need) ? a.changes : [],
      platform: call ? "" : a.platform,
      tech: !call && a.platform === "Custom code" ? a.tech : "",
      references: call ? [] : a.references.filter((x) => x.trim()),
      features: call ? [] : a.features,
      notes: call ? "" : a.notes,
      budget: call ? "" : a.budget,
      timeline: call ? "" : a.timeline,
      phone: a.phone.trim() === "+44" ? "" : a.phone.trim(),
      method: call ? methods[0] : a.method,
    };
  }
  function choice(k: Field, list: string[], multi = false, optional = false) {
    const val = a[k];
    return (
      <fieldset>
        <legend>
          {text[k]}
          {optional && <small>Optional</small>}
        </legend>
        <div className="options">
          {list.map((item) => {
            const active = Array.isArray(val)
              ? val.includes(item)
              : val === item;
            return (
              <button
                key={item}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  if (multi && Array.isArray(val))
                    update(
                      k,
                      active ? val.filter((x) => x !== item) : [...val, item],
                    );
                  else update(k, optional && active ? "" : item);
                }}
              >
                <span>
                  {item}
                  {k === "type" && <small>{hints[list.indexOf(item)]}</small>}
                </span>
                {active ? (
                  <Check size={17} />
                ) : item === types[6] ? (
                  <Phone size={16} />
                ) : (
                  <i />
                )}
              </button>
            );
          })}
        </div>
        {error(k)}
      </fieldset>
    );
  }
  function error(k: string) {
    return errors[k] && <strong role="alert">{errors[k]}</strong>;
  }
  function input(k: Field, optional = false, placeholder = "", kind = "text") {
    return (
      <label>
        {text[k]}
        {optional && <small>Optional</small>}
        <input
          name={k}
          type={kind}
          required={!optional}
          autoComplete={
            (
              {
                name: "name",
                phone: "tel",
                email: "email",
                company: "organization",
              } as Record<string, string>
            )[k] || "off"
          }
          list={k === "industry" ? "industries" : undefined}
          maxLength={
            kind === "url"
              ? 500
              : kind === "email"
                ? 254
                : kind === "tel"
                  ? 32
                  : 100
          }
          value={String(a[k])}
          placeholder={placeholder}
          aria-invalid={!!errors[k]}
          onChange={(e) =>
            update(
              k,
              k === "phone"
                ? e.target.value
                    .replace(/^\+44\s*\+/, "+")
                    .replace(/^\+44\s*0/, "+44 ")
                : e.target.value,
            )
          }
        />
        {error(k)}
      </label>
    );
  }
  const summary = clean();
  async function next(skip = false) {
    if (locked.current) return;
    begin();
    if (!id.current) id.current = crypto.randomUUID();
    const payload = { ...summary, id: id.current, attribution: campaign() };
    locked.current = true;
    const validation = await import("./validation.mjs").catch(() => null);
    locked.current = false;
    if (!validation) {
      change("error");
      return;
    }
    const result = validation.schema.safeParse(payload);
    const issues: Record<string, string> = {};
    if (!result.success)
      for (const issue of result.error.issues) {
        const key = String(issue.path[0]) as Field;
        if (step !== 7 && !fields[step].includes(key)) continue;
        issues[key] =
          key === "email"
            ? "Enter a valid email address."
            : key === "name"
              ? "Enter your full name."
              : issue.code === "invalid_value"
                ? "Choose an option."
                : issue.message;
      }
    if (Object.keys(issues).length) {
      report(issues);
      if (step === 7)
        go(
          Math.max(
            0,
            fields.findIndex((group) => group.some((k) => issues[k])),
          ),
        );
      requestAnimationFrame(() =>
        section.current
          ?.querySelector("strong")
          ?.scrollIntoView({ block: "nearest", behavior: "instant" }),
      );
      return;
    }
    if (step !== 7) {
      if (skip) set({ ...a, platform: "", tech: "" });
      track("form_step_completed", step + 1);
      if (editing && result.success) {
        edit(false);
        focus(7);
      } else {
        edit(false);
        focus(route[route.indexOf(step) + 1]);
      }
      return;
    }
    locked.current = true;
    change("sending");
    const fingerprint = JSON.stringify(summary);
    if (sent.current && sent.current !== fingerprint)
      payload.id = id.current = crypto.randomUUID();
    sent.current = fingerprint;
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(15000),
      });
      if (!res.ok) throw Error();
      const body = await res.json();
      if (!body.accepted) throw Error();
      done.current = true;
      change("done");
      section.current?.scrollIntoView();
      if (body.created) {
        track("form_submitted");
        track(call ? "callback_requested" : "consultation_requested");
      }
    } catch {
      change("error");
    } finally {
      locked.current = false;
    }
  }
  const busy = status === "sending";
  return (
    <section ref={section} id="quote" className="band">
      <div className="wrap">
        <div className="heading">
          <span className="pill">Project enquiry</span>
          <h2>Let’s build your next website.</h2>
          <p>
            Tell us a little about your business. No technical knowledge
            required.
          </p>
        </div>
        <form
          className="survey"
          aria-label="Project enquiry"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            void next();
          }}
        >
          {status === "done" ? (
            <div role="status">
              <CheckCircle2 />
              <h3>Thank you, {a.name.trim().split(" ")[0]}!</h3>
              <p>
                We’ve received your project details. Our team will review them
                and get in touch by {summary.method.toLowerCase()}.
              </p>
            </div>
          ) : (
            <>
              <div className="counter">
                <span>
                  Step {route.indexOf(step) + 1} of {route.length}
                </span>
                <progress
                  aria-label="Enquiry progress"
                  value={route.indexOf(step) + 1}
                  max={route.length}
                />
              </div>
              <div key={step} className="stage">
                {a.project && (
                  <button
                    className="chip"
                    type="button"
                    onClick={() => update("project", "")}
                  >
                    Reference · {a.project} <X size={16} />
                  </button>
                )}
                <h3 tabIndex={-1}>
                  {step === 6
                    ? "Your contact details"
                    : step === 7
                      ? "Check your answers"
                      : labels[step]}
                </h3>
                {step === 0 && (
                  <>
                    {choice("business", business)}
                    {a.business === "Other" && input("other")}
                    {input("industry", true, "Search or type an industry")}
                    <datalist id="industries">
                      {industries.map((x) => (
                        <option key={x}>{x}</option>
                      ))}
                    </datalist>
                  </>
                )}
                {step === 1 && (
                  <>
                    {choice("need", needs)}
                    {existing(a.need) && (
                      <>
                        {choice("current", current)}
                        {a.current === "Yes" &&
                          input(
                            "url",
                            true,
                            "https://yourwebsite.co.uk",
                            "url",
                          )}
                        {choice("changes", changes, true, true)}
                      </>
                    )}
                  </>
                )}
                {step === 2 && choice("type", types)}
                {step === 3 && (
                  <>
                    <p>
                      You don’t need to know the technical details. We’ll help
                      you choose.
                    </p>
                    {choice("platform", platforms, false, true)}
                    {a.platform === "Custom code" &&
                      choice("tech", tech, false, true)}
                    <button
                      className="link"
                      type="button"
                      onClick={() => next(true)}
                    >
                      Skip technology questions
                    </button>
                  </>
                )}
                {step === 4 && (
                  <>
                    <p>
                      Do you have any websites you like? <small>Optional</small>
                    </p>
                    {a.references.map((ref, i) => (
                      <label key={i}>
                        Reference {i + 1}
                        <input
                          type="url"
                          maxLength={500}
                          value={ref}
                          placeholder="https://example.com"
                          onChange={(e) =>
                            update(
                              "references",
                              a.references.map((x, j) =>
                                i === j ? e.target.value : x,
                              ),
                            )
                          }
                        />
                      </label>
                    ))}
                    {error("references")}
                    {a.references.length < 3 && (
                      <button
                        type="button"
                        className="link"
                        onClick={() =>
                          update("references", [...a.references, ""])
                        }
                      >
                        <Plus size={16} />
                        Add another reference
                      </button>
                    )}
                    {choice("features", features, true, true)}
                    <label>
                      {text.notes}
                      <small>Optional</small>
                      <textarea
                        rows={2}
                        maxLength={2000}
                        value={a.notes}
                        onChange={(e) => update("notes", e.target.value)}
                        placeholder="We can discuss any details you haven’t decided yet."
                      />
                    </label>
                  </>
                )}
                {step === 5 && (
                  <>
                    <p>
                      These ranges help us plan your project. We’ll quote
                      separately.
                    </p>
                    {choice("budget", budgets)}
                    {choice("timeline", timings)}
                  </>
                )}
                {step === 6 && (
                  <>
                    <div className="contact-fields">
                      {input("name")}
                      {input("company", true)}
                      {input("email", false, "you@business.co.uk", "email")}
                      {input(
                        "phone",
                        !phone,
                        "+44 or international number",
                        "tel",
                      )}
                    </div>
                    {call ? (
                      <p>We’ll call you to discuss your project.</p>
                    ) : (
                      choice("method", methods)
                    )}
                    {choice("time", times, false, true)}
                    <input
                      name="websiteFax"
                      hidden
                      tabIndex={-1}
                      autoComplete="off"
                      value={a.websiteFax}
                      onChange={(e) => update("websiteFax", e.target.value)}
                    />
                    <label className="check">
                      <input
                        type="checkbox"
                        checked={a.marketing}
                        onChange={(e) => update("marketing", e.target.checked)}
                      />
                      Email me occasional NA TECH updates. Optional, unsubscribe
                      at any time.
                    </label>
                  </>
                )}
                {step === 7 &&
                  route.slice(0, -1).map((i) => (
                    <div className="review" key={i}>
                      <div>
                        <b>{labels[i]}</b>
                        <p>
                          {fields[i]
                            .map((k) =>
                              k === "marketing"
                                ? a.marketing
                                  ? "Marketing opted in"
                                  : "No marketing"
                                : Array.isArray(summary[k])
                                  ? summary[k].join(", ")
                                  : summary[k],
                            )
                            .filter(Boolean)
                            .join(" · ") || "No preference"}
                        </p>
                      </div>
                      <button
                        type="button"
                        className="link"
                        aria-label={"Edit " + labels[i]}
                        onClick={() => {
                          edit(true);
                          focus(i);
                        }}
                      >
                        Edit
                      </button>
                    </div>
                  ))}
                {step >= 6 && (
                  <p className="notice">
                    We’ll use your details to review your enquiry and contact
                    you about this project.{" "}
                    <button className="link" type="button" onClick={privacy}>
                      Privacy notice
                    </button>
                  </p>
                )}
              </div>
              {status === "error" && (
                <strong role="alert">
                  We couldn’t confirm delivery. Your answers are still here.
                  Please retry
                  {mail && (
                    <>
                      {" "}
                      or <a href={"mailto:" + mail}>email us</a>
                    </>
                  )}
                  .
                </strong>
              )}
              <div className="actions">
                {step > 0 && (
                  <button
                    type="button"
                    className="link"
                    disabled={busy}
                    onClick={() => {
                      edit(false);
                      focus(route[route.indexOf(step) - 1]);
                    }}
                  >
                    <ArrowLeft size={16} />
                    Back
                  </button>
                )}
                <button
                  type="submit"
                  className="btn blue"
                  aria-live="polite"
                  disabled={busy}
                >
                  {busy
                    ? "Sending your enquiry…"
                    : step === 7
                      ? call
                        ? "Request my callback"
                        : free
                          ? "Get my free website quote"
                          : "Request my website quote"
                      : step === 6
                        ? "Review answers"
                        : "Continue"}
                  <ArrowRight size={17} />
                </button>
              </div>
            </>
          )}
        </form>
      </div>
    </section>
  );
}
