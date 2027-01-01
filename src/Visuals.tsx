import { useEffect, useRef, useState } from "react";
import {
  ShieldCheck,
  Store,
  Building2,
  ShoppingCart,
  Braces,
  Wrench,
  MousePointerClick,
  Gauge,
  CalendarClock,
  Images,
  Layers,
  PenTool,
  Type,
  Code2,
  LayoutGrid,
  ShoppingBag,
  Smartphone,
  ArrowRight,
  Monitor,
  Globe,
  PanelsTopLeft,
  ArrowUpRight,
} from "lucide-react";
import { projects, types, needs } from "./options.mjs";
import { portfolio } from "./content";
import { track } from "./consent";
import type { Preset } from "./Enquiry";

export function Network() {
  return (
    <div className="network" aria-hidden="true">
      <svg
        viewBox="0 0 1000 320"
        fill="none"
        stroke="white"
        strokeOpacity=".63"
      >
        <path d="M0 74H260Q275 74 275 89V135Q275 150 290 150H710Q725 150 725 135V89Q725 74 740 74H1000M0 74H134Q150 74 150 90V220Q150 235 165 235H835Q850 235 850 220V90Q850 74 865 74H1000M220 230H315Q330 230 330 215V177Q330 160 347 160H775Q790 160 790 175V210Q790 227 807 227H995" />
      </svg>
      <div className="screen">
        <div className="orb">
          <img src="/na-tech.webp" width="120" height="80" alt="" />
        </div>
        <div className="window">
          <div className="minirow">
            <b>NA TECH</b>
            <span>Design studio</span>
          </div>
          <div className="colourline" />
          <div className="tools">
            {[LayoutGrid, PenTool, Type, Layers, Code2].map((Icon, i) => (
              <i key={i}>
                <Icon />
              </i>
            ))}
          </div>
        </div>
        <div className="ghost">
          <PanelsTopLeft />
          <i />
        </div>
      </div>
      {[ShieldCheck, Type, Smartphone, Layers, PenTool].map((Icon, i) => (
        <div key={i} className={"node n" + i}>
          <Icon />
        </div>
      ))}
    </div>
  );
}
const icons = [PanelsTopLeft, Globe, ShoppingBag, Layers, Code2, ShieldCheck];
const problemIcons = [
  PanelsTopLeft,
  MousePointerClick,
  Smartphone,
  Gauge,
  CalendarClock,
  Images,
];
const artIcons = {
  default: icons,
  problem: problemIcons,
  service: [Store, Building2, ShoppingCart, PenTool, Braces, Wrench],
};
export function Art({
  i,
  variant = "default",
}: {
  i: number;
  variant?: keyof typeof artIcons;
}) {
  const Icon = artIcons[variant][i % icons.length];
  return (
    <div aria-hidden="true" className={"art shape" + (i % 6)}>
      <div className="paper">
        <div />
        <div />
        <div />
      </div>
      <div className="symbol">
        <Icon />
      </div>
    </div>
  );
}
type Ask = (preset: Preset) => void;
function Preview({ index, old = false }: { index: number; old?: boolean }) {
  const { image, industry, title, action, navigation } = portfolio[index];
  return (
    <div className={"mock mock" + index + (old ? " old" : "")}>
      <img
        src={"/" + image + ".webp"}
        srcSet={"/" + image + "-small.webp 600w, /" + image + ".webp 1400w"}
        sizes="(max-width:760px) 95vw, 850px"
        alt=""
        width="1400"
        height="1000"
        loading="lazy"
      />
      <div className="mocknav">
        <b>{projects[index]}</b>
        <span>{navigation}</span>
        <i>☰</i>
      </div>
      <div className="mockcopy">
        <small>{industry}</small>
        <div>{old ? "Welcome to our website" : title}</div>
        <span>
          {old ? "Read more" : action}
          <ArrowUpRight />
        </span>
      </div>
    </div>
  );
}
function ComparisonSlider({ mobile }: { mobile: boolean }) {
  const slider = useRef<HTMLInputElement>(null);
  const direction = useRef(1);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setPlaying(!motion.matches);
    sync();
    motion.addEventListener("change", sync);
    return () => motion.removeEventListener("change", sync);
  }, []);
  useEffect(() => {
    if (!playing || !slider.current) return;
    const input = slider.current;
    const frame = input.parentElement!;
    let position = input.valueAsNumber;
    let last = 0;
    let animation = 0;
    function move(now: number) {
      const elapsed = last ? Math.min(50, now - last) : 0;
      last = now;
      if (position >= 88) direction.current = -1;
      if (position <= 12) direction.current = 1;
      position += direction.current * elapsed * 0.015;
      frame.style.setProperty("--pos", position + "%");
      input.value = String(Math.round(position));
      animation = requestAnimationFrame(move);
    }
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(animation);
      last = 0;
      if (entry.isIntersecting) animation = requestAnimationFrame(move);
    });
    observer.observe(frame);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(animation);
    };
  }, [playing]);
  return (
    <div className={"device compare " + (mobile ? "mobile" : "")}>
      <Preview index={0} />
      <Preview index={0} old />
      <div className="handle">
        <b>↔</b>
      </div>
      <input
        ref={slider}
        type="range"
        aria-label="Percentage of original design shown"
        min="0"
        max="100"
        defaultValue={44}
        onFocus={() => setPlaying(false)}
        onPointerDown={() => setPlaying(false)}
        onChange={(event) => {
          setPlaying(false);
          event.currentTarget.parentElement!.style.setProperty(
            "--pos",
            event.currentTarget.value + "%",
          );
        }}
      />
    </div>
  );
}
function usePreviewMode() {
  const [mobile, device] = useState(false);
  useEffect(() => {
    // Keep manual choices until the layout switches between one and two columns.
    const narrow = window.matchMedia("(max-width: 760px)");
    const syncDevices = () => {
      device(narrow.matches);
    };
    syncDevices();
    narrow.addEventListener("change", syncDevices);
    return () => narrow.removeEventListener("change", syncDevices);
  }, []);
  return [mobile, device] as const;
}
function devices(state: boolean, set: (v: boolean) => void) {
  return (
    <div className="switch">
      {[Monitor, Smartphone].map((Icon, i) => (
        <button
          type="button"
          key={i}
          aria-label={i ? "Mobile preview" : "Desktop preview"}
          aria-pressed={state === !!i}
          onClick={() => set(!!i)}
        >
          <Icon size={19} />
        </button>
      ))}
    </div>
  );
}
export function Showcase({ ask }: { ask: Ask }) {
  const [index, select] = useState(0);
  const [mobile, device] = usePreviewMode();
  const { category, description, nextStep } = portfolio[index];
  return (
    <section id="work" className="band dark">
      <div className="wrap">
        <div className="heading">
          <span className="pill">Homepage concepts</span>
          <h2>Three ways to design a homepage.</h2>
          <p>
            Choose an industry to preview a sample site on desktop or mobile.
            Each fictional business has a different goal, from selling products
            to winning project enquiries.
          </p>
        </div>
        <div className="tabs">
          {projects.map((name, i) => (
            <button
              key={name}
              aria-pressed={index === i}
              onClick={() => {
                select(i);
                track("portfolio_view", i + 1);
              }}
            >
              {portfolio[i].industry}
            </button>
          ))}
          {devices(mobile, device)}
        </div>
        <div className="showcase" key={index}>
          <div className={"device " + (mobile ? "mobile" : "")}>
            <Preview index={index} />
          </div>
          <div className="brief">
            <small>{category}</small>
            <h3>{projects[index]}</h3>
            <p>{description}</p>
            <p>{nextStep}</p>
            <button
              className="link"
              onClick={() => {
                track("portfolio_cta_click", index + 1);
                ask({
                  need: index === 1 ? needs[3] : needs[0],
                  type: types[[0, 2, 1][index]],
                  project: projects[index],
                });
              }}
            >
              Request a similar website <ArrowRight />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
export function Comparison({ ask }: { ask: Ask }) {
  const [compare, mode] = usePreviewMode();
  return (
    <section className="band ice">
      <div className="wrap">
        <div className="heading">
          <span className="pill">Before and after</span>
          <h2>See how the homepage changes.</h2>
          <p>
            The original homepage is on the left. The new design on the right
            shows a full room and invites visitors to explore more projects.
            Drag the divider to compare them.
          </p>
        </div>
        <div className="comparetools">
          Before {devices(compare, mode)} After
        </div>
        <ComparisonSlider mobile={compare} />
        <button className="btn" onClick={() => ask({ need: needs[1] })}>
          Transform my website <ArrowRight />
        </button>
      </div>
    </section>
  );
}
