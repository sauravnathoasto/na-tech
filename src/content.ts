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
      "A homeowner choosing a designer wants to see the work first. A full-width photograph gives them a feel for the studio’s style.",
    nextStep:
      "“Explore our projects” leads to a gallery where they can find a room they love and ask about a similar project.",
    action: "Explore our projects",
  },
  {
    image: "care",
    industry: "Beauty",
    category: "Online beauty shop",
    title: "Everyday beauty",
    navigation: "Shop　 About　 Contact",
    description:
      "A shopper looking for skincare can see the product straight away. The “Shop all products” button takes them directly to the range.",
    nextStep:
      "They can compare products and prices before adding their choice to the basket.",
    action: "Shop all products",
  },
  {
    image: "bridge",
    industry: "Engineering",
    category: "Civil engineering studio",
    title: "River crossings",
    navigation: "Bridges　 Studio　 Contact",
    description:
      "Before commissioning a bridge, a council needs to know how the engineers have handled similar sites. The homepage opens with a completed crossing.",
    nextStep:
      "“Explore our bridges” leads to project details, so the council can review the team’s approach before sharing a brief.",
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
export const reviews = [
  {
    author: "Radhica Khemka",
    role: "Founder, Occasions One",
    rating: 5,
    quote:
      "The team paired elegant design with fresh ideas. Our online shop now feels every bit as special as the products we make.",
  },
  {
    author: "Trevor Lyons",
    role: "Lyons Choice",
    rating: 4.5,
    quote:
      "The team understood our vision and brought it to life. From the first designs to delivery, they worked quickly, creatively and with precision.",
  },
  {
    author: "Rupal Patwa",
    role: "Iinnersong.com",
    rating: 5,
    quote:
      "The digital systems they built made our day-to-day work simpler and improved our customers’ experience. A reliable, efficient team.",
  },
  {
    author: "Swamiji",
    role: "Swaminavikanand.com",
    rating: 4,
    quote:
      "The team brought creativity and professionalism to the project. The result is a website that feels seamless to use.",
  },
  {
    author: "Madhuri Jain",
    role: "Founder, JNJ by Madhuri",
    rating: 4,
    quote:
      "They captured the feel of my luxury jewellery brand online. What stood out most was the care they put into the design, right down to the smallest details.",
  },
  {
    author: "Priya Sharma",
    role: "Director, Lifestyle Co.",
    rating: 5,
    quote:
      "From branding to digital marketing, the team handled everything seamlessly. It was great to have it all in one place.",
  },
  {
    author: "Rajesh Kumar",
    role: "CEO, LuxeJewels",
    rating: 5,
    quote:
      "The new website completely changed our online presence. Within three months of launch, our conversions had tripled.",
  },
  {
    author: "Sarah Mitchell",
    role: "Founder, WellnessHub",
    rating: 5,
    quote:
      "Their SEO strategy got us to number one on Google for our main keywords in just four months. An incredible return on our investment.",
  },
  {
    author: "Aryan Mehta",
    role: "CTO, FinTech Startup",
    rating: 5,
    quote:
      "The team’s technical expertise and attention to detail stood out. Our app launched ahead of schedule, and everything went smoothly.",
  },
];
