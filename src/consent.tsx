import { useState, useEffect } from "react";

const key = "na-choices-1";
type Choices = { analytics: boolean; ads: boolean };
const read = (): Choices => {
  try {
    const v = JSON.parse(localStorage.getItem(key) || "{}");
    return { analytics: v.analytics === true, ads: v.ads === true };
  } catch {
    return { analytics: false, ads: false };
  }
};
let settings = read();
const env = import.meta.env;
const ga = env.VITE_GA_ID,
  container = env.VITE_GTM_ID;
const validGA = /^G-[A-Z0-9]+$/.test(ga);
const validContainer = /^GTM-[A-Z0-9]+$/.test(container);
const externallyEnabled = validGA || validContainer;
type Layer = unknown[];
function layer() {
  const w = window as Window & { dataLayer?: Layer };
  return (w.dataLayer ??= []);
}
function tag(..._args: unknown[]) {
  layer().push(arguments);
}
export function track(event: string, step?: number) {
  if (typeof window === "undefined" || !(settings.analytics || settings.ads))
    return;
  const fields = step ? { step } : {};
  if (settings.analytics && validGA) tag("event", event, fields);
  if (settings.ads && validContainer) layer().push({ event, ...fields });
}
export function campaign() {
  if (!settings.ads) return {};
  const search = new URLSearchParams(location.search);
  const values: Record<string, string> = {};
  for (const k of [
    "utm_source",
    "utm_medium",
    "utm_campaign",
    "utm_content",
    "utm_term",
  ]) {
    const value = search.get(k);
    if (value && /^[a-zA-Z0-9_. -]{1,90}$/.test(value)) values[k] = value;
  }
  return values;
}
let gaLoaded = false,
  gtmLoaded = false;
function start() {
  function load(src: string) {
    const el = document.createElement("script");
    el.async = true;
    el.src = "https://www.googletagmanager.com/" + src;
    document.head.append(el);
  }
  if (settings.analytics && validGA && !gaLoaded) {
    gaLoaded = true;
    tag("js", new Date());
    tag("config", ga, {
      page_location: location.origin + location.pathname,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    });
    load("gtag/js?id=" + ga);
  }
  if (settings.ads && validContainer && !gtmLoaded) {
    gtmLoaded = true;
    layer().push({ "gtm.start": Date.now(), event: "gtm.js" });
    load("gtm.js?id=" + container);
  }
  track("landing_page_view");
}
export function useConsent() {
  const [visible, open] = useState(false);
  const [prefs, set] = useState(settings);
  useEffect(() => {
    start();
    try {
      if (externallyEnabled && !localStorage.getItem(key)) open(true);
    } catch {}
  }, []);
  function apply(next: Choices) {
    const revoke =
      (settings.analytics && !next.analytics) || (settings.ads && !next.ads);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {}
    if (revoke) {
      tag("consent", "update", {
        analytics_storage: "denied",
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied",
      });
      for (const item of document.cookie.split(";")) {
        const name = item.split("=")[0].trim();
        if (/^(_ga|_gid|_gcl|_fbp|_fbc)/.test(name))
          for (const domain of [
            "",
            location.hostname,
            location.hostname.replace(/^www\./, ""),
          ])
            document.cookie =
              name +
              "=; Max-Age=0; Path=/" +
              (domain ? "; Domain=" + domain : "");
      }
      location.reload();
      return;
    }
    const previous = settings;
    settings = next;
    set(next);
    open(false);
    if (previous.analytics !== next.analytics || previous.ads !== next.ads)
      start();
  }
  return {
    open,
    panel: visible && (
      <aside className="cookies" aria-label="Cookie preferences">
        <h3>Cookie preferences</h3>
        <p>
          We remember your choices. Optional analytics measure page use.
          Advertising helps us link enquiries to campaigns. You can change your
          choices in the footer.
        </p>
        <label>
          <input
            type="checkbox"
            checked={prefs.analytics}
            onChange={(e) => set({ ...prefs, analytics: e.target.checked })}
          />{" "}
          Analytics
        </label>
        <label>
          <input
            type="checkbox"
            checked={prefs.ads}
            onChange={(e) => set({ ...prefs, ads: e.target.checked })}
          />{" "}
          Advertising
        </label>
        <div className="actions">
          <button onClick={() => apply({ analytics: false, ads: false })}>
            Reject optional
          </button>
          <button onClick={() => apply({ analytics: true, ads: true })}>
            Accept all
          </button>
          <button onClick={() => apply(prefs)}>Save choices</button>
        </div>
      </aside>
    ),
  };
}
