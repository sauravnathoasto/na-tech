import { createServer, loadEnv } from "vite";
import { renderToString } from "react-dom/server";
import { createElement } from "react";
import fs from "node:fs";
const env = loadEnv("production", process.cwd(), "");
const vite = await createServer({
  mode: "production",
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
});
try {
  const App = (await vite.ssrLoadModule("/src/App.tsx")).default;
  const page = renderToString(createElement(App));
  const root = env.PUBLIC_URL ? new URL("/", env.PUBLIC_URL).href : "";
  const ld = {
    "@context": "https://schema.org",
    "@type": "Service",
    serviceType: "Website design and development",
    areaServed: "United Kingdom",
    provider: {
      "@type": "Organization",
      name: "NA TECH",
      ...(root ? { url: root, logo: root + "na-tech.png" } : {}),
    },
  };
  const latin = fs
    .readdirSync("dist/assets")
    .find((f) => f.startsWith("inter-latin-wght-") && f.endsWith(".woff2"));
  const head =
    '<link rel="preload" as="font" crossorigin type="font/woff2" href="/assets/' +
    latin +
    '">' +
    (root
      ? '<link rel="canonical" href="' +
        root +
        '"><meta property="og:url" content="' +
        root +
        '"><meta property="og:image" content="' +
        root +
        'na-tech.png">'
      : "") +
    '<script type="application/ld+json">' +
    JSON.stringify(ld) +
    "</script>";
  const html = fs
    .readFileSync("dist/index.html", "utf8")
    .replace("</head>", () => head + "</head>")
    .replace(
      '<div id="root"></div>',
      () => '<div id="root">' + page + "</div>",
    );
  fs.writeFileSync("dist/index.html", html);
} finally {
  await vite.close();
}
