import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Globe,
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
  maintenance,
  maintenancePlans,
  websiteFlow,
  callback,
  current,
} from "./options.mjs";
import { track, campaign } from "./consent";

const callingCodes = [
  ["+44", "UK"],
  ["+91", "India"],
  ["+1", "USA"],
  ["", "Other"],
];

function internationalPhone(code: string, value: string) {
  const number = value.trim().replace(/[\s().-]/g, "");
  if (!number || !code) return number;
  const local =
    code === "+1"
      ? number.replace(/^1(?=\d{10}$)/, "")
      : number.replace(/^0/, "");
  return code + local;
}

function CountryFlag({ code }: { code: string }) {
  if (!code) return <Globe size={18} aria-hidden="true" />;
  return (
    <svg className="country-flag" viewBox="0 0 24 16" aria-hidden="true">
      {code === "+44" ? (
        <>
          <rect width="24" height="16" fill="#183569" />
          <path d="M0 0l24 16M0 16L24 0" stroke="white" strokeWidth="3" />
          <path d="M0 0l24 16M0 16L24 0" stroke="#c62039" />
          <path d="M12 0v16M0 8h24" stroke="white" strokeWidth="5" />
          <path d="M12 0v16M0 8h24" stroke="#c62039" strokeWidth="3" />
        </>
      ) : code === "+91" ? (
        <>
          <rect width="24" height="16" fill="white" />
          <path d="M0 0h24v5.33H0z" fill="#f93" />
          <path d="M0 16h24v-5.33H0z" fill="#138808" />
          <circle cx="12" cy="8" r="1.9" fill="none" stroke="#17408b" />
        </>
      ) : (
        <>
          <rect width="24" height="16" fill="white" />
          <path
            d="M0 .6h24M0 3.1h24M0 5.5h24M0 8h24M0 10.5h24M0 12.9h24M0 15.4h24"
            stroke="#b22234"
            strokeWidth="1.23"
          />
          <rect width="11" height="8.6" fill="#263867" />
          <path d="M1 2h9M2 4h8M1 6h9" stroke="white" strokeDasharray="1 1" />
        </>
      )}
    </svg>
  );
}

function PhoneField({
  code,
  number,
  invalid,
  onChange,
}: {
  code: string;
  number: string;
  invalid: boolean;
  onChange: (code: string, number: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const country = callingCodes.find(([prefix]) => prefix === code)?.[1];
  useLayoutEffect(() => {
    if (!open) return;
    const field = root.current!;
    const list = menu.current!;
    list.showPopover?.();
    function position() {
      const rect = field.getBoundingClientRect();
      const below = innerHeight - rect.bottom - 14;
      const above = rect.top - 14;
      const flip = below < list.scrollHeight + 2 && above > below;
      list.style.maxHeight = Math.max(0, flip ? above : below) + "px";
      list.style.top =
        (flip ? rect.top - list.offsetHeight - 6 : rect.bottom + 6) + "px";
      list.style.left =
        Math.max(8, Math.min(rect.left, innerWidth - list.offsetWidth - 8)) +
        "px";
    }
    position();
    window.addEventListener("resize", position);
    document.addEventListener("scroll", position, true);
    function dismiss(event: PointerEvent) {
      if (!field.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", dismiss);
    return () => {
      window.removeEventListener("resize", position);
      document.removeEventListener("scroll", position, true);
      document.removeEventListener("pointerdown", dismiss);
    };
  }, [open]);

  return (
    <div
      ref={root}
      className="phone-fields"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.target instanceof HTMLInputElement) return;
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
          event.preventDefault();
          const down = event.key === "ArrowDown";
          setOpen(true);
          requestAnimationFrame(() => {
            const items = Array.from(
              menu.current?.querySelectorAll("button") ?? [],
            );
            const index = items.findIndex(
              (item) => item === document.activeElement,
            );
            const next =
              index < 0
                ? down
                  ? 0
                  : items.length - 1
                : (index + (down ? 1 : -1) + items.length) % items.length;
            items[next]?.focus();
          });
        }
        if (open && event.key === "Escape") {
          event.preventDefault();
          setOpen(false);
          trigger.current?.focus();
        }
      }}
    >
      <button
        ref={trigger}
        type="button"
        className="phone-trigger"
        aria-label={["Country code", country, code].join(" ").trim()}
        aria-expanded={open}
        aria-controls={open ? "dial-codes" : undefined}
        onClick={() => setOpen(!open)}
      >
        <CountryFlag code={code} />
        {code || "Other"}
        <ChevronDown size={14} aria-hidden="true" />
      </button>
      {open && (
        <div
          ref={menu}
          popover="manual"
          id="dial-codes"
          role="group"
          aria-label="Choose country code"
        >
          {callingCodes.map(([prefix, name]) => (
            <button
              type="button"
              key={prefix}
              aria-pressed={prefix === code}
              onClick={() => {
                if (prefix !== code)
                  onChange(prefix, number.startsWith("+") ? "" : number);
                setOpen(false);
                trigger.current?.focus({ preventScroll: true });
              }}
            >
              <CountryFlag code={prefix} />
              <span>{name}</span>
              <span className="dial-prefix">{prefix}</span>
              {prefix === code && <Check size={16} aria-hidden="true" />}
            </button>
          ))}
        </div>
      )}
      <input
        id="phone"
        name="phone"
        type="tel"
        autoComplete="tel"
        required
        maxLength={32}
        value={number}
        placeholder={code ? "Phone number" : "+country code and number"}
        aria-invalid={invalid}
        onFocus={() => setOpen(false)}
        onChange={(event) => {
          const value = event.target.value.trimStart();
          if (!value.startsWith("+")) return onChange(code, value);
          const prefix =
            callingCodes.find(([dial]) => value.startsWith(dial))?.[0] ?? "";
          onChange(prefix, value.slice(prefix.length).trimStart());
        }}
      />
    </div>
  );
}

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
function IndustryField({
  value,
  onChange,
  invalid,
}: {
  value: string;
  onChange: (value: string) => void;
  invalid: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const list = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const query = industries.includes(value) ? "" : value.trim().toLowerCase();
  const options = industries.filter((item) =>
    item.toLowerCase().includes(query),
  );

  function close() {
    setOpen(false);
    setActive(-1);
  }
  function toggleOptions() {
    if (open) close();
    else setOpen(true);
  }
  function choose(item: string) {
    onChange(item);
    close();
    input.current?.scrollIntoView({ block: "nearest", behavior: "instant" });
  }
  useEffect(() => {
    if (open) {
      input.current?.closest(".industry-field")?.scrollIntoView({
        block: "nearest",
        behavior: "instant",
      });
    }
  }, [open]);
  useEffect(() => {
    if (active >= 0)
      list.current?.children[active]?.scrollIntoView({
        block: "nearest",
        behavior: "instant",
      });
  }, [active, value]);

  return (
    <div className="industry-field">
      <label htmlFor="industry">
        {text.industry}
        <small>Optional</small>
      </label>
      <div className="industry-input">
        <input
          ref={input}
          id="industry"
          name="industry"
          role="combobox"
          placeholder="Search or type an industry"
          autoComplete="off"
          maxLength={100}
          value={value}
          aria-invalid={invalid}
          aria-expanded={open}
          aria-autocomplete="list"
          aria-controls={open ? "industries" : undefined}
          aria-activedescendant={active >= 0 ? "industry-" + active : undefined}
          onClick={toggleOptions}
          onBlur={close}
          onChange={(event) => {
            onChange(event.target.value);
            setActive(-1);
            setOpen(true);
          }}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing) return;
            if (event.key === "ArrowDown" || event.key === "ArrowUp") {
              event.preventDefault();
              setOpen(true);
              if (options.length)
                setActive(
                  event.key === "ArrowDown"
                    ? (active + 1) % options.length
                    : active <= 0
                      ? options.length - 1
                      : active - 1,
                );
            } else if (open && event.key === "Escape") {
              event.preventDefault();
              close();
            } else if (open && event.key === "Enter") {
              event.preventDefault();
              choose(options[active] ?? value);
            }
          }}
        />
        <button
          type="button"
          tabIndex={-1}
          aria-label="Toggle industry options"
          aria-expanded={open}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => {
            input.current?.focus({ preventScroll: true });
            toggleOptions();
          }}
        >
          <ChevronDown size={18} aria-hidden="true" />
        </button>
      </div>
      {open && (
        <div
          id="industries"
          role="listbox"
          aria-label="Industries"
          ref={list}
          onMouseDown={(event) => event.preventDefault()}
        >
          {options.map((item, index) => (
            <div
              key={item}
              role="option"
              id={"industry-" + index}
              aria-selected={item === value}
              data-active={active === index}
              onClick={() => choose(item)}
            >
              {item}
              {item === value && <Check size={16} />}
            </div>
          ))}
          {!options.length && (
            <div role="option" aria-selected="false" onClick={close}>
              Use “{value}”
            </div>
          )}
        </div>
      )}
    </div>
  );
}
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
  maintenance: undefined as string | undefined,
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
  phone: "",
  method: "",
  time: "",
  marketing: false,
  websiteFax: "",
};
type Answer = typeof blank;
function clearHiddenRequirements(answer: Answer) {
  const flow = websiteFlow(answer.need, answer.maintenance, answer.current);
  if (!flow.askStatus) answer.current = "";
  if (!flow.showLink) answer.url = "";
  if (!flow.askChanges) answer.changes = [];
  return answer;
}
type Field = keyof Answer;
const fields: Field[][] = [
  ["business", "other", "industry"],
  ["need", "maintenance", "current", "url", "changes"],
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
  maintenance: "How often would you like maintenance?",
  current: "Do you currently have a website?",
  url: "Current website address",
  changes: "What would you like to improve?",
  type: "What kind of website are you looking for?",
  platform: "Do you prefer a website platform?",
  tech: "Do you prefer a technology?",
  features: "What should your website do?",
  notes: "Anything else about your project?",
  budget: "Estimated budget",
  timeline: "Preferred start date",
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
    [callingCode, setCallingCode] = useState("+44"),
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
    route = call ? [0, 1, 2, 5, 6, 7] : [0, 1, 2, 3, 4, 5, 6, 7];
  const flow = websiteFlow(a.need, a.maintenance, a.current);
  useLayoutEffect(() => {
    if (status !== "confirm-skip" && status !== "done") return;
    const form = section.current?.querySelector("form");
    const selector = status === "done" ? '[role="status"]' : "#skip-message";
    form?.querySelector<HTMLElement>(selector)?.focus({ preventScroll: true });
    form?.scrollIntoView({ block: "start", behavior: "instant" });
  }, [status]);
  useEffect(() => {
    const form = section.current!.querySelector("form")!;
    function alignForm() {
      if (!form.contains(document.activeElement)) return;
      const bounds = form.getBoundingClientRect();
      if (
        bounds.bottom > innerHeight ||
        bounds.top <
          parseFloat(
            getComputedStyle(document.documentElement).scrollPaddingTop,
          )
      ) {
        form.scrollIntoView({ block: "start", behavior: "instant" });
      }
    }
    // The sections above the form can reflow after the viewport resize event.
    let frame = 0;
    function afterResize() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(alignForm);
    }
    const fit = new ResizeObserver(alignForm);
    fit.observe(form);
    // Late-loading content above the form can shift it without resizing it.
    fit.observe(document.body);
    // A choice may be clicked while the initial scroll is still settling.
    form.addEventListener("click", afterResize);
    window.addEventListener("resize", afterResize);
    return () => {
      fit.disconnect();
      cancelAnimationFrame(frame);
      form.removeEventListener("click", afterResize);
      window.removeEventListener("resize", afterResize);
    };
  }, []);
  const [focusRequest, requestFocus] = useState(0);
  useLayoutEffect(() => {
    if (!focusRequest) return;
    const form = section.current?.querySelector("form");
    if (!form) return;
    form.querySelector("h3")?.focus({ preventScroll: true });
    form.scrollTop = 0;
    form.scrollIntoView({ behavior: "instant", block: "start" });
  }, [focusRequest]);
  function focus(next: number) {
    go(next);
    report({});
    change("");
    requestFocus((count) => count + 1);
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
      setCallingCode("+44");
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
        if (prev.need !== preset.need)
          next.maintenance = preset.need === maintenance ? "" : undefined;
        if (!preset.type && prev.need !== preset.need) next.type = "";
      }
      if (preset.type) next.type = preset.type;
      if (preset.project) next.project = preset.project;
      if (preset.call) {
        next.type = types[6];
        next.method = methods[0];
        if (!next.need) next.need = needs[6];
      } else if (preset.need && callback(next.type)) next.type = "";
      return clearHiddenRequirements(next);
    });
    if (
      !fresh &&
      !preset.call &&
      !preset.need &&
      !preset.type &&
      !preset.project
    ) {
      const form = section.current?.querySelector("form");
      form?.querySelector("h3")?.focus({ preventScroll: true });
      form?.scrollIntoView({ block: "start" });
      return;
    }
    focus(0);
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
    if (k === "need") {
      if (v === maintenance) {
        // The plan stays with an add-on when the primary service changes.
        next.need = a.need;
        next.maintenance = flow.support ? undefined : "";
        if (!a.need || a.need === maintenance)
          next.need = flow.support ? "" : maintenance;
      } else if (a.need === v && flow.support) {
        next.need = maintenance;
      }
      if (next.need === needs[3]) next.type = types[2];
      else if (a.need === needs[3] && next.need !== a.need) next.type = "";
    }
    if (k === "type" && v === types[6]) next.method = methods[0];
    set(clearHiddenRequirements(next));
  }
  function clean() {
    return {
      ...a,
      other: a.business === "Other" ? a.other : "",
      url: a.url.trim(),
      platform: call ? "" : a.platform,
      tech: !call && a.platform === "Custom code" ? a.tech : "",
      references: call ? [] : a.references.filter((x) => x.trim()),
      features: call ? [] : a.features,
      notes: call ? "" : a.notes,
      phone: internationalPhone(callingCode, a.phone),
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
            const active =
              k === "need" && item === maintenance
                ? flow.support
                : Array.isArray(val)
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
                email: "email",
                company: "organization",
              } as Record<string, string>
            )[k] || "off"
          }
          maxLength={kind === "url" ? 500 : kind === "email" ? 254 : 100}
          value={String(a[k])}
          placeholder={placeholder}
          aria-invalid={!!errors[k]}
          onChange={(e) => update(k, e.target.value)}
        />
        {error(k)}
      </label>
    );
  }
  const summary = clean();
  function reviewValue(key: Field) {
    const value = summary[key];
    if (key === "maintenance" && value)
      return "Website maintenance (" + value + ")";
    if (key === "need" && value === maintenance) return "";
    if (key === "marketing")
      return value ? "Marketing opted in" : "No marketing";
    return Array.isArray(value) ? value.join(", ") : value;
  }
  const missingDetails = [];
  if (!summary.references.length && !summary.project)
    missingDetails.push("reference websites");
  if (!summary.features.length) missingDetails.push("website features");
  async function next(skipConfirmed = false) {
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
      if (step === 4 && missingDetails.length && !skipConfirmed) {
        change("confirm-skip");
        return;
      }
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
            <div role="status" tabIndex={-1}>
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
              <div
                key={step}
                className={step === 5 ? "stage budget-stage" : "stage"}
              >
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
                    <IndustryField
                      value={a.industry}
                      invalid={!!errors.industry}
                      onChange={(value) => update("industry", value)}
                    />
                    {error("industry")}
                  </>
                )}
                {step === 1 && (
                  <>
                    <p>
                      Choose a service. You can add website maintenance to any
                      project.
                    </p>
                    {choice("need", needs)}
                    {flow.support && choice("maintenance", maintenancePlans)}
                    {flow.askStatus && choice("current", current, false, true)}
                    {flow.showLink &&
                      input(
                        "url",
                        !flow.requireLink,
                        "https://yourwebsite.co.uk",
                        "url",
                      )}
                    {flow.askChanges && choice("changes", changes, true)}
                  </>
                )}
                {step === 2 && choice("type", types)}
                {step === 3 && (
                  <>
                    <p>
                      You don’t need to know the technical details. We’ll help
                      you choose.
                    </p>
                    {choice("platform", platforms)}
                    {a.platform === "Custom code" && choice("tech", tech)}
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
                    <p>We’ll confirm the price in your quote.</p>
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
                      <div>
                        <label htmlFor="phone">{text.phone}</label>
                        <PhoneField
                          code={callingCode}
                          number={a.phone}
                          invalid={!!errors.phone}
                          onChange={(code, number) => {
                            setCallingCode(code);
                            update("phone", number);
                          }}
                        />
                        {error("phone")}
                      </div>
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
                      Email me occasionally about NA TECH updates. Optional.
                      Unsubscribe at any time.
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
                            .map(reviewValue)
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
              {status === "confirm-skip" ? (
                <div className="skip-notice">
                  <p role="alert" id="skip-message" tabIndex={-1}>
                    Continue without {missingDetails.join(" or ")}? You can add
                    them when you review your answers.
                  </p>
                  <div className="actions">
                    <button
                      type="button"
                      className="link"
                      onClick={() => {
                        change("");
                        section.current
                          ?.querySelector<HTMLElement>(
                            !summary.references.length && !summary.project
                              ? '.stage input[type="url"]'
                              : ".stage .options button",
                          )
                          ?.focus();
                      }}
                    >
                      Add details
                    </button>
                    <button
                      type="button"
                      className="btn"
                      aria-describedby="skip-message"
                      onClick={() => void next(true)}
                    >
                      Skip for now <ArrowRight size={17} />
                    </button>
                  </div>
                </div>
              ) : (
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
                    className="btn"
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
              )}
            </>
          )}
        </form>
      </div>
    </section>
  );
}
