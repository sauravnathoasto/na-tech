export const business = [
  "Startup",
  "Small business",
  "Established company",
  "E-commerce brand",
  "B2B company",
  "Local service business",
  "Personal brand",
  "Agency",
  "Charity or non-profit",
  "Other",
];
export const needs = [
  "A new website",
  "Redesign my website",
  "Improve my website",
  "An online store",
  "Custom functionality",
  "Website maintenance",
  "I’m not sure yet",
];
export const types = [
  "Informational website",
  "B2B website",
  "E-commerce website",
  "Corporate website",
  "Custom web application",
  "Landing page",
  "Discuss by phone",
];
export const changes = [
  "Complete revamp",
  "Appearance",
  "Mobile experience",
  "Loading speed",
  "Customer enquiries",
  "Online sales",
  "Search visibility",
  "Website security",
  "Content management",
  "Functionality",
  "Other",
];
export const platforms = [
  "WordPress",
  "Shopify",
  "WooCommerce",
  "Custom code",
  "Recommend a platform",
];
export const tech = [
  "React",
  "Next.js",
  "Node.js",
  "Other",
  "Recommend a technology",
];
export const features = [
  "Generate enquiries",
  "Sell products",
  "Showcase services",
  "Accept bookings",
  "Collect payments",
  "Display a portfolio",
  "Integrate a CRM",
  "Customer accounts",
  "Multiple languages",
  "Improve credibility",
  "Live chat",
  "Other",
];
export const budgets = [
  "Under £500",
  "£500 – £2,000",
  "£2,001 – £2,499",
  "£2,500 – £4,999",
  "£5,000 – £10,000+",
  "I’m flexible",
];
export const timings = [
  "Right now",
  "In a week",
  "Within a month",
  "More than 1 month",
];
export const methods = ["Phone call", "Email", "WhatsApp", "Video meeting"];
export const times = ["Morning", "Afternoon", "Evening"];
export const projects = ["Fallow House", "Dew Form", "Keel Works"];
export const current = ["Yes I have", "Currently offline"];
export const maintenancePlans = ["Monthly", "Yearly"];
export const maintenance = needs[5];
export function websiteFlow(need, plan, status) {
  const support = need === maintenance || plan !== undefined;
  const askChanges = [needs[1], needs[2]].includes(need);
  // Stores, custom work and undecided projects can start with or without a site.
  const flexible = [needs[3], needs[4], needs[6]].includes(need);
  const askStatus = flexible && !support;
  const requireLink =
    askChanges || need === maintenance || (askStatus && status === current[0]);
  const showLink = requireLink || (flexible && support);
  return { support, askStatus, requireLink, showLink, askChanges };
}
export const callback = (type) => type === types[6];
