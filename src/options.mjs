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
  "Under £1,000",
  "£1,000 – £2,499",
  "£2,500 – £4,999",
  "£5,000 – £9,999",
  "£10,000+",
  "I’m flexible",
  "I need pricing guidance",
];
export const timings = [
  "As soon as possible",
  "Within 2 weeks",
  "Within 1 month",
  "Within 1–3 months",
  "More than 3 months",
  "Exploring options",
];
export const methods = ["Phone call", "Email", "WhatsApp", "Video meeting"];
export const times = ["Morning", "Afternoon", "Evening", "Anytime"];
export const projects = ["Fallow House", "Dew Form", "Keel Works"];
export const current = ["Yes", "No", "Currently offline"];
export const existing = (need) => [needs[1], needs[2], needs[5]].includes(need);
export const callback = (type) => type === types[6];
