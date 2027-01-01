import { useEffect, useState, useRef } from "react";
import { ArrowRight, ArrowUp, Menu, X, Pause, Play, Check, Phone } from "lucide-react";
import {
  settings,
  services,
  problems,
  process,
  variants,
  free,
  quote,
  reviews,
} from "./content";
import { needs, types } from "./options.mjs";
import { Network, Art, Showcase, Comparison } from "./Visuals";
import { Enquiry, type Preset } from "./Enquiry";
import { track, useConsent } from "./consent";
import { Faq } from "./FaqSection";
import "./style.css";

const nav = [
  ["work", "Our work"],
  ["services", "Services"],
  ["why", "Why us"],
  ["process", "Process"],
  ...(reviews.length ? [["reviews", "Reviews"]] : []),
  ["quote", "Contact"],
];
const presets = [
  { need: needs[0], type: types[0] },
  { need: needs[0], type: types[1] },
  { need: needs[3], type: types[2] },
  { need: needs[1] },
  { need: needs[4], type: types[4] },
  { need: needs[5] },
];
const reasons = [
  "Bespoke design",
  "Clear enquiry journeys",
  "Mobile-first layouts",
  "Performance optimisation",
  "SEO foundations",
  "Clear communication",
  "Room to grow",
  "Ongoing support",
];
function Logo({ onClick }: { onClick?: () => void }) {
  return (
    <a
      href="#top"
      aria-label="NA TECH home"
      className="brand"
      onClick={onClick}
    >
      <img src="/na-tech.webp" width="44" height="44" alt="" />
      NA TECH
    </a>
  );
}
function useCarousel(pages: number, delay: number) {
  const [page, setPage] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    setPaused(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);
  useEffect(() => {
    if (paused) return;
    const timer = window.setTimeout(() => setPage((page + 1) % pages), delay);
    return () => window.clearTimeout(timer);
  }, [page, pages, paused, delay]);
  return { page, setPage, paused, setPaused };
}
function Process() {
  const {
    page: i,
    setPage: select,
    paused,
    setPaused,
  } = useCarousel(process.length, 5000);
  return (
    <section id="process" className="band ice">
      <div className="wrap">
        <div className="heading">
          <span className="pill">Our process</span>
          <h2>
            From first conversation
            <br />
            to launch.
          </h2>
        </div>
        <div className="timeline">
          {process.map(([name], n) => (
            <button
              key={name}
              aria-label={n + 1 + " " + name}
              aria-pressed={i === n}
              onClick={() => select(n)}
            >
              {n + 1}
            </button>
          ))}
        </div>
        <div className="step">
          <Art key={i} i={i} />
          <div>
            <div aria-live={paused ? "polite" : "off"}>
              <div key={i} className="step-copy">
                <h3>{process[i][0]}</h3>
                <p>{process[i][1]}</p>
              </div>
            </div>
            <div className="step-controls">
              <button
                className="link"
                onClick={() => select((i + 1) % process.length)}
              >
                {i === process.length - 1 ? "Back to discovery" : "Next step"}{" "}
                <ArrowRight />
              </button>
              <button
                className="round"
                aria-label={
                  paused ? "Play process carousel" : "Pause process carousel"
                }
                onClick={() => setPaused(!paused)}
              >
                {paused ? <Play size={17} /> : <Pause size={17} />}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
const brands = [
  ["izhaar", "Izhaar"],
  ["lyons", "Lyons Choice"],
  ["miraclebit", "MiracleBit"],
  ["wah", "Wah Ji Wah"],
  ["jewels", "Jewels & Jawaharat by Madhuri"],
  ["angel", "Angel Croshet Swimwear"],
  ["occasions", "Occasions by Radhica Khemka"],
  ["two-suns", "Two Suns Travel"],
  ["tree", "The Art of Ila"],
  ["dr-pauls", "Dr Paul's Advanced Hair & Skin Solutions"],
  ["sh", "Shree Handmades"],
  ["sanae", "Sanae Thai Massage Therapy"],
];

function BrandCarousel() {
  return (
    <section className="brands" aria-labelledby="brands-title">
      <h2 id="brands-title">Brands we’ve worked with</h2>
      <div className="brand-track">
        {[false, true].map((copy) => (
          <ul className="brands-list" key={String(copy)} aria-hidden={copy}>
            {brands.map(([slug, name]) => (
              <li key={slug}>
                <img
                  className={slug}
                  src={`/brands/${slug}.webp`}
                  alt={copy ? "" : name}
                  draggable={false}
                />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </section>
  );
}

function Testimonials() {
  const track = useRef<HTMLDivElement>(null);
  function move(direction: number) {
    const row = track.current!;
    const cards = row.children;
    const stride =
      cards[1].getBoundingClientRect().left -
      cards[0].getBoundingClientRect().left;
    let current = Math.round(row.scrollLeft / stride);
    if (direction < 0 && current === 0) {
      current = reviews.length;
      row.scrollTo({ left: current * stride, behavior: "instant" });
    }
    row.scrollTo({ left: (current + direction) * stride });
  }
  useEffect(() => {
    const row = track.current!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number | undefined;
    let inView = false;
    function schedule() {
      clearInterval(timer);
      if (
        inView &&
        !motion.matches &&
        !document.hidden &&
        !row.matches(":focus-within")
      ) {
        timer = window.setInterval(() => move(1), 3000);
      }
    }
    function wrap() {
      const boundary = (row.children[reviews.length] as HTMLElement).offsetLeft;
      // Fractional card widths can put the last snap point a pixel short.
      if (row.scrollLeft >= boundary - 1) {
        row.scrollTo({ left: row.scrollLeft - boundary, behavior: "instant" });
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      schedule();
    });
    observer.observe(row);
    row.addEventListener("scroll", wrap);
    motion.addEventListener("change", schedule);
    document.addEventListener("visibilitychange", schedule);
    const events = ["focus", "blur", "touchend"];
    events.forEach((event) => row.addEventListener(event, schedule));
    return () => {
      clearInterval(timer);
      observer.disconnect();
      row.removeEventListener("scroll", wrap);
      motion.removeEventListener("change", schedule);
      document.removeEventListener("visibilitychange", schedule);
      events.forEach((event) => row.removeEventListener(event, schedule));
    };
  }, []);
  return (
    <section
      id="reviews"
      className="band ice"
      aria-labelledby="reviews-title"
      aria-roledescription="carousel"
    >
      <div className="wrap">
        <div className="heading">
          <span className="pill">Client reviews</span>
          <h2 id="reviews-title">What our clients say.</h2>
        </div>
        <div
          className="testimonials"
          ref={track}
          tabIndex={0}
          role="group"
          aria-label="Client testimonials"
          onKeyDown={(event) => {
            if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
            event.preventDefault();
            move(event.key === "ArrowRight" ? 1 : -1);
          }}
        >
          {/* The repeated cards keep the last slide full as it wraps. */}
          {reviews
            .concat(reviews.slice(0, 4))
            .map(({ author, role, rating, quote }, index) => (
              <figure key={index} aria-hidden={index >= reviews.length}>
                <span
                  className="rating"
                  role="img"
                  aria-label={rating + " out of 5 stars"}
                >
                  <span style={{ width: rating * 20 + "%" }}>★★★★★</span>
                </span>
                <blockquote>“{quote}”</blockquote>
                <figcaption>
                  <span className="monogram" aria-hidden="true">
                    {author
                      .split(" ")
                      .map((word) => word[0])
                      .join("")}
                  </span>
                  <div>
                    {author}
                    {role && <small>{role}</small>}
                  </div>
                </figcaption>
              </figure>
            ))}
        </div>
      </div>
    </section>
  );
}

function Pain() {
  const pages = problems.length / 2;
  const { page, paused } = useCarousel(pages, 3000);
  return (
    <section id="problems" className="band ice">
      <div className="wrap">
        <div className="heading">
          <span className="pill">Website check</span>
          <h2>
            Is your website costing
            <br />
            you customers?
          </h2>
          <p>
            Your website is often a first impression. What gets in the way of a
            customer choosing you?
          </p>
        </div>
        <div className="problem-slides" data-paused={paused}>
          {Array.from({ length: paused ? 1 : pages }, (_, slide) => (
            <div
              className="four"
              key={slide}
              aria-hidden={!paused && page !== slide}
            >
              {Array.from({ length: paused ? problems.length : 4 }, (_, n) => {
                const i = (slide * 2 + n) % problems.length;
                return (
                  <article key={i}>
                    <Art i={i} variant="problem" />
                    <h3>{problems[i][0]}</h3>
                    <p>{problems[i][1]}</p>
                  </article>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
export default function App() {
  const [preset, ask] = useState<Preset | null>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const [menu, toggle] = useState(false),
    [active, setActive] = useState(""),
    [compactContact, setCompactContact] = useState(false),
    [variant, headline] = useState("");
  const consent = useConsent(),
    privacy = useRef<HTMLDialogElement>(null);
  function closeNavigation() {
    toggle(false);
  }
  function animateNavigation(control: HTMLElement) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (control instanceof HTMLAnchorElement) {
      control.animate(
        [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }],
        { duration: 260, easing: "ease-out", pseudoElement: "::after" },
      );
    } else {
      control.animate(
        [{ transform: "translateY(-2px)" }, { transform: "translateY(0)" }],
        { duration: 260, easing: "ease-out" },
      );
    }
  }
  function jump(to: Preset = {}, event = "consultation_cta_click") {
    closeNavigation();
    setActive("quote");
    track(event);
    ask({ ...to });
  }
  useEffect(() => {
    const key = new URLSearchParams(location.search).get("offer") || "";
    if (Object.hasOwn(variants, key)) headline(key);
    const watch = new IntersectionObserver(
      (entries) => {
        for (const item of entries)
          if (item.isIntersecting) {
            item.target.classList.add("seen");
            watch.unobserve(item.target);
          }
      },
      { threshold: 0.06 },
    );
    document
      .querySelectorAll(".heading,.showcase,#services article")
      .forEach((e) => watch.observe(e));
    const syncHash = () => setActive(location.hash.slice(1));
    syncHash();
    addEventListener("hashchange", syncHash);
    const form = document.getElementById("quote")!;
    const highlights = document.querySelector(".agency-facts")!;
    function update() {
      const r = form.getBoundingClientRect();
      const barWouldCoverIntro =
        innerWidth <= 760 &&
        highlights.getBoundingClientRect().bottom > innerHeight - 84;
      setCompactContact(barWouldCoverIntro || (r.top < innerHeight && r.bottom > 0));
    }
    update();
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    return () => {
      watch.disconnect();
      removeEventListener("hashchange", syncHash);
      removeEventListener("scroll", update);
      removeEventListener("resize", update);
    };
  }, []);
  useEffect(() => {
    if (!menu) return;
    document
      .querySelector<HTMLAnchorElement>("#nav > a")
      ?.focus({ preventScroll: true });
    function dismiss(event: Event) {
      if (!(event.target instanceof Element)) return;
      if (!event.target.closest("#nav, .menu")) toggle(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      toggle(false);
      menuButton.current?.focus();
    }
    const compact = window.matchMedia("(max-width: 760px)");
    compact.addEventListener("change", closeNavigation);
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    document.addEventListener("keydown", escape);
    return () => {
      compact.removeEventListener("change", closeNavigation);
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
      document.removeEventListener("keydown", escape);
    };
  }, [menu]);
  const campaignPreset =
    presets[
      (
        { new: 0, b2b: 1, ecommerce: 2, redesign: 3, maintenance: 5 } as Record<
          string,
          number
        >
      )[variant]
    ];
  const notice = () => privacy.current?.showModal();
  const whatsapp = settings.VITE_PHONE && (
    <a
      className="whatsapp"
      href={"https://wa.me/" + settings.VITE_PHONE.replace(/\D/g, "")}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      title="Chat with us on WhatsApp"
    >
      <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">
        <path
          d="M5 23a13 13 0 1 1 4 4l-6 2Z"
          stroke="currentColor"
          strokeWidth="2.4"
          fill="none"
        />
        <path
          fill="currentColor"
          d="M10 9q-3 3 0 8t9 7q4 1 5-3v-1l-5-2-2 2q-4-2-5-5l2-2-2-5Z"
        />
      </svg>
    </a>
  );
  return (
    <div id="top">
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header>
        <div className="navwrap">
          <Logo onClick={() => setActive("")} />
          <nav className={menu ? "open" : ""} id="nav" aria-label="Main">
            {nav.map(([id, label]) => (
              <a
                key={id}
                aria-current={active === id ? "location" : undefined}
                onClick={(event) => {
                  if (
                    event.ctrlKey ||
                    event.metaKey ||
                    event.shiftKey ||
                    event.altKey
                  )
                    return;
                  setActive(id);
                  animateNavigation(event.currentTarget);
                  closeNavigation();
                }}
                href={"#" + id}
              >
                {label}
              </a>
            ))}
          </nav>
          {compactContact && !menu && !consent.panel && whatsapp}
          <button
            className="btn"
            onClick={(event) => {
              animateNavigation(event.currentTarget);
              jump({}, "navigation_cta_click");
            }}
          >
            {free ? "Get a Free Quote" : "Get a Quote"}
          </button>
          <button
            className="menu"
            ref={menuButton}
            aria-expanded={menu}
            aria-controls="nav"
            aria-label="Menu"
            onClick={() => toggle(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <main id="main">
        <section className="hero">
          <div className="intro">
            <span className="pill">
              Web design &amp; development for UK businesses
            </span>
            <h1 className={variant ? "campaign-title" : "hero-title"}>
              {variant ? (
                variants[variant]
              ) : (
                <>
                  We build <span>websites</span> <br />
                  that turn <span>clicks</span> into{" "}
                  <span className="result">clients</span>.
                </>
              )}
            </h1>
            <p className="hero-copy">
              Clear copy and thoughtful design guide your customers{" "}
              <em>from first visit to first enquiry.</em>
            </p>
            <div className="actions">
              <button
                className="btn"
                onClick={() => jump(campaignPreset, "hero_cta_click")}
              >
                {quote}
                <ArrowRight />
              </button>
              <a className="btn ghostbtn" href="#work">
                Explore our work
              </a>
            </div>
            <ul className="agency-facts" aria-label="Agency highlights">
              <li>
                <Check aria-hidden="true" />
                Full-service digital agency
              </li>
              <li>
                <Check aria-hidden="true" />
                9+ years of experience
              </li>
              <li>
                <Check aria-hidden="true" />
                Global presence — UK, USA &amp; India
              </li>
              <li>
                <Check aria-hidden="true" />
                Trusted by 175+ clients across industries
              </li>
            </ul>
          </div>
          <Network />
        </section>
        <BrandCarousel />
        <Pain />
        <section className="interlude">
          <h3>It’s time your website worked harder for you.</h3>
          <button className="link" onClick={() => jump({ need: needs[2] })}>
            Improve my website <ArrowRight />
          </button>
        </section>
        <Showcase ask={jump} />
        <section className="band wash" id="services">
          <div className="wrap">
            <div className="heading">
              <span className="pill">Our services</span>
              <h2>
                What kind of website
                <br />
                do you need?
              </h2>
              <p>
                From your first business website to a custom platform, we build
                around your goals.
              </p>
            </div>
            <div className="grid sequence">
              {services.map(([name, copy, tags, cta], i) => (
                <article key={name}>
                  <Art i={i} variant="service" />
                  <h3>{name}</h3>
                  <p>{copy}</p>
                  <small>{tags}</small>
                  <button
                    className="link"
                    onClick={() => {
                      track("service_selected", i + 1);
                      jump(presets[i]);
                    }}
                  >
                    {cta}
                    <ArrowRight />
                  </button>
                </article>
              ))}
            </div>
            <div className="connector">
              <img
                width="80"
                height="54"
                loading="lazy"
                src="/na-tech.webp"
                alt="NA TECH"
              />
              <p>
                Designed for growth.
                <br />
                Built for performance.
              </p>
            </div>
          </div>
        </section>
        <Comparison ask={jump} />
        <section id="why" className="band dark">
          <div className="wrap">
            <div className="heading">
              <span className="pill">Why us</span>
              <h2>Why choose NA TECH?</h2>
              <p>
                Start with what your customer needs to do. We plan the content,
                design and technology around that journey.
              </p>
            </div>
            <div className="mosaic sequence">
              <article>
                <h3>Designed around your customers</h3>
                <p>
                  Explore layouts on a phone before development. See how a
                  visitor moves from a service to a conversation.
                </p>
                <Art i={3} />
              </article>
              <article>
                <h3>The right technology for your business.</h3>
                <p>
                  We’ll help you choose an approach that fits your team and
                  budget.
                </p>
                <div className="tech">
                  {[
                    "React",
                    "Next.js",
                    "Node.js",
                    "WordPress",
                    "Shopify",
                    "WooCommerce",
                  ].map((t) => (
                    <span key={t}>{t}</span>
                  ))}
                </div>
                <button
                  className="link"
                  onClick={() => jump({ need: needs[6] })}
                >
                  Help me choose <ArrowRight />
                </button>
              </article>
              <article>
                <h3>What we plan with you</h3>
                {reasons.map((r) => (
                  <p key={r}>
                    <Check size={16} />
                    {r}
                  </p>
                ))}
              </article>
            </div>
          </div>
        </section>
        <Process />
        {reviews.length > 0 && <Testimonials />}
        <Enquiry preset={preset} privacy={notice} free={free} />
        <Faq onContact={() => jump()} />
        <section className="final band">
          <div className="heading">
            <h2>
              Ready for a website that
              <br />
              works as hard as you do?
            </h2>
            <p>
              Tell us about your business and let’s explore what the right
              website could look like for you.
            </p>
          </div>
          <div className="actions">
            <button className="btn" onClick={() => jump()}>
              {quote}
              <ArrowRight />
            </button>
            <button
              className="btn ghostbtn"
              onClick={() => jump({ call: true })}
            >
              Request a call
            </button>
          </div>
        </section>
      </main>
      <footer>
        <div className="wrap">
          <div className="footer-details">
            <div>
              <Logo onClick={() => setActive("")} />
              <p>We design and build business websites and online shops.</p>
              <button className="footer-enquiry" onClick={() => jump()}>
                Tell us about your project <ArrowRight size={16} />
              </button>
            </div>
            <div className="footer-links">
              <h3>Explore</h3>
              <div>
                <a href="#work">Portfolio</a>
                <a href="#services">Our services</a>
                <a href="#process">How we work</a>
                <a href="#faq">FAQs</a>
              </div>
            </div>
            <div>
              <h3>Office hours</h3>
              <p>Monday to Saturday</p>
              <dl>
                <dt>India</dt>
                <dd>9 AM – 9 PM IST</dd>
                <dt>UK</dt>
                <dd>10 AM – 7 PM GMT/BST</dd>
                <dt>US</dt>
                <dd>9 AM – 5 PM local time</dd>
              </dl>
            </div>
            <div>
              <h3>Contact us</h3>
              <address>
                {settings.VITE_EMAIL && (
                  <p>
                    <a href={"mailto:" + settings.VITE_EMAIL}>
                      {settings.VITE_EMAIL}
                    </a>
                  </p>
                )}
                <dl>
                  {settings.VITE_PHONE && (
                    <>
                      <dt>India</dt>
                      <dd>
                        <a
                          href={"tel:" + settings.VITE_PHONE.replace(/\s/g, "")}
                        >
                          {settings.VITE_PHONE}
                        </a>
                      </dd>
                    </>
                  )}
                  <dt>UK</dt>
                  <dd>
                    <a href="tel:+447503797440">+44 7503 797440</a>
                  </dd>
                  <dt>US</dt>
                  <dd>
                    <a href="tel:+15053370890">+1 (505) 337-0890</a>
                  </dd>
                </dl>
              </address>
            </div>
          </div>
          <div className="footer-base">
            <small>
              © {new Date().getFullYear()}{" "}
              {settings.VITE_LEGAL_ENTITY || "NA TECH"}. All rights reserved.
            </small>
            <button onClick={notice}>Privacy notice</button>
            <button onClick={() => consent.open(true)}>
              Cookie preferences
            </button>
            <a href="#top">
              Back to top <ArrowUp size={16} aria-hidden="true" />
            </a>
          </div>
        </div>
      </footer>
      <dialog ref={privacy} aria-labelledby="privacy-title">
        <button
          className="round"
          aria-label="Close"
          onClick={() => privacy.current?.close()}
        >
          <X />
        </button>
        <h3 id="privacy-title">Privacy notice</h3>
        <p>
          {settings.VITE_LEGAL_ENTITY || "NA TECH"} uses your answers and
          contact details to review your project, prepare a response and follow
          up. We store enquiries on our server and may use a CRM to manage them.
          Marketing email is optional. You can withdraw your permission at any
          time.
        </p>
        <p>
          We remember your cookie choices. You can change them at any time under
          Cookie preferences in the footer.
        </p>
        {settings.VITE_EMAIL && (
          <p>For questions about your data, email {settings.VITE_EMAIL}.</p>
        )}
      </dialog>
      {consent.panel}
      {!menu && !consent.panel && (
        <div
          className={compactContact ? "sticky compact-contact" : "sticky"}
          role="group"
          aria-label="Quick contact"
        >
          <button className="btn" onClick={() => jump()}>
            {free ? "Get a free quote" : "Get a quote"}
            <ArrowRight size={18} aria-hidden="true" />
          </button>
          {settings.VITE_PHONE && (
            <a
              href={"tel:" + settings.VITE_PHONE.replace(/\s/g, "")}
              onClick={() => track("phone_click")}
              aria-label={"Call us at " + settings.VITE_PHONE}
            >
              <Phone size={17} aria-hidden="true" /> <span>Call us</span>
            </a>
          )}
          {whatsapp}
        </div>
      )}
    </div>
  );
}
