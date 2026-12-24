export const APPLICATION_URL =
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_APPLICATION_URL) ||
  "https://loan.instantrupiya.com/";

const configuredSiteUrl =
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_SITE_URL) ||
  "https://instantrupiya.com";
export const SITE_URL = new URL(configuredSiteUrl).origin;

export const ROBOTS_INDEX =
  "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1";

const routeByTitle: Record<string, string> = {
  "About Us": "/about",
  Contact: "/contact",
  "Personal Loan": "/personal-loan",
  "How it works": "/how-it-works",
  "EMI Calculator": "/emi-calculator",
  "Frequently Asked Questions": "/faqs",
  "Grievance Redressal": "/grievance-redressal",
  "Legal Disclaimer": "/disclaimer",
  "Loan Repayment": "/repayment",
  "KYC & AML Policy": "/kyc-aml-policy",
  "Refund & Cancellation Policy": "/refund-policy",
  "Terms & Conditions": "/terms-and-conditions",
  "Privacy Policy": "/privacy-policy",
  "Fair Practices Code": "/fair-practices-code",
  "Interest Rate Policy": "/interest-rate-policy",
  "Corporate Governance Policy": "/corporate-governance-policy",
  "Risk Management Policy": "/risk-management-policy",
};

export function pageHead(title: string, description: string, pathname?: string) {
  const fullTitle = `${title} — InstantRupiya`;
  const path =
    pathname ??
    routeByTitle[title] ??
    `/${title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")}`;
  const canonicalUrl = new URL(path, SITE_URL).toString();
  const imageUrl = new URL("/logo-festive.webp", SITE_URL).toString();

  return {
    meta: [
      { title: fullTitle },
      { name: "description", content: description },
      { name: "robots", content: ROBOTS_INDEX },
      { name: "googlebot", content: ROBOTS_INDEX },
      { name: "geo.region", content: "IN" },
      { name: "geo.placename", content: "India" },
      { name: "theme-color", content: "#20b49f" },
      { property: "og:url", content: canonicalUrl },
      { property: "og:title", content: fullTitle },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "en_IN" },
      { property: "og:site_name", content: "InstantRupiya" },
      { property: "og:image", content: imageUrl },
      { property: "og:image:alt", content: "InstantRupiya logo" },
      { name: "twitter:title", content: fullTitle },
      { name: "twitter:description", content: description },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: imageUrl },
    ],
    links: [{ rel: "canonical", href: canonicalUrl }],
  };
}

export function breadcrumbSchema(items: Array<{ name: string; path: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: new URL(item.path, SITE_URL).toString(),
    })),
  };
}
