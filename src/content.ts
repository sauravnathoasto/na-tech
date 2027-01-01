export const problems = [
  [
    "Your site looks dated",
    "Your business has moved on. Your homepage still shows the services you offered years ago.",
  ],
  [
    "Visits lead nowhere",
    "Visitors find you but can’t see why to choose you or how to ask for a price.",
  ],
  [
    "Mobile feels awkward",
    "A fiddly menu or a form that runs off the screen gets in the way of a call.",
  ],
  [
    "Pages keep loading",
    "Large images and extra scripts keep customers waiting for the information they came for.",
  ],
  [
    "Updates take too long",
    "Even small changes to opening hours or products need a developer.",
  ],
  [
    "Your work deserves better",
    "The care you put into your service is missing from the way you present it.",
  ],
];
export const services = [
  [
    "Business websites",
    "Help local customers find the right service, see your work and get in touch.",
    "Bespoke layouts · Service pages · Enquiry forms",
    "Build my business website",
  ],
  [
    "B2B & corporate",
    "Give buyers the evidence they need to shortlist your business.",
    "Case studies · Lead qualification · CRM options",
    "Build my B2B website",
  ],
  [
    "E-commerce",
    "Make it easy to compare products, select a variant and pay on a phone.",
    "Shopify · WooCommerce · Payments",
    "Launch my online store",
  ],
  [
    "Website redesign",
    "Keep the pages customers rely on and simplify the route to an enquiry.",
    "Content review · Navigation · Mobile layouts",
    "Revamp my website",
  ],
  [
    "Custom development",
    "Connect your booking process, customer accounts and existing tools.",
    "Applications · Portals · API integrations",
    "Discuss my custom project",
  ],
  [
    "Maintenance & support",
    "Keep content current and plan technical updates around your business.",
    "Updates · Monitoring · Backup options",
    "Get website support",
  ],
];
export const portfolio = [
  {
    image: "room",
    industry: "Interior design",
    category: "Interior design studio",
    title: "Homes we’ve designed",
    navigation: "About　 Projects　 Contact",
    description:
      "Fallow House designs living spaces for homeowners. The homepage shows a finished room so you can see the studio’s style at a glance.",
    nextStep:
      "Homeowners can browse more rooms, then contact the studio to discuss their own home.",
    action: "Explore our projects",
  },
  {
    image: "care",
    industry: "Beauty",
    category: "Online beauty shop",
    title: "Everyday beauty",
    navigation: "Shop　 About　 Contact",
    description:
      "Dew Form sells beauty products online. The homepage puts a product photo beside a button that takes shoppers straight to the shop.",
    nextStep:
      "From there, shoppers can compare products, check prices and place an order.",
    action: "Shop all products",
  },
  {
    image: "bridge",
    industry: "Engineering",
    category: "Civil engineering studio",
    title: "River crossings",
    navigation: "Bridges　 Studio　 Contact",
    description:
      "Keel Works designs bridges for walkers, cyclists and drivers. Its website takes visitors from the first survey of a riverbank to opening day.",
    nextStep:
      "Councils and developers can explore similar crossings, see how the engineers tackled each site and share plans for a new route.",
    action: "Explore our bridges",
  },
];
export const process = [
  [
    "Discovery",
    "Tell us about the people you want to reach and what gets in their way today.",
  ],
  [
    "Strategy & planning",
    "Agree the pages, key actions, technology and scope before design starts.",
  ],
  [
    "Design",
    "Review the look, wording and customer journey on mobile and desktop.",
  ],
  [
    "Development",
    "We build the approved layouts, forms and integrations into a responsive website.",
  ],
  [
    "Testing & launch",
    "Check usability, accessibility, performance and enquiry delivery before going live.",
  ],
  [
    "Ongoing support",
    "Choose how to manage updates, review feedback and plan improvements.",
  ],
];
export const variants: Record<string, string> = {
  new: "Give your business a new website.",
  redesign: "Give your website a fresh start.",
  ecommerce: "Make your online shop easier to buy from.",
  b2b: "Turn more business visits into enquiries.",
  maintenance: "Keep your website working beautifully.",
};
export const settings = {
  VITE_EMAIL: "contact@nathoasto.com",
  VITE_PHONE: "+91 8744863238",
  VITE_LEGAL_ENTITY: "",
  VITE_FREE_QUOTE: "true",
  ...import.meta.env,
};
export const free = settings.VITE_FREE_QUOTE === "true";
export const quote = free
  ? "Get my free website quote"
  : "Get my website quote";
export const reviews: { quote: string; author: string; role: string }[] = [];
