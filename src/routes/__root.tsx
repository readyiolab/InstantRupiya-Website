import {
  Outlet,
  Link,
  createRootRoute,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { SiteShell } from "@/components/site/site-shell";
import { StructuredData } from "@/components/site/structured-data";
import { SITE_URL } from "@/lib/site-config";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "InstantRupiya — Instant Personal Loans" },
      { name: "description", content: "InstantRupiya is a digital lending platform operated under Aarsh Fincon Limited, an RBI-registered NBFC. Explore personal loan information, repayment guidance and planning tools." },
      { name: "author", content: "InstantRupiya — Aarsh Fincon Limited" },
      { name: "robots", content: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" },
      { name: "googlebot", content: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" },
      { name: "google-site-verification", content: "vZQS0xw1Ez7hSSv4k0CHYXWOr2Rb_Wcy3FvjEAI6neI" },
      { name: "geo.region", content: "IN" },
      { name: "geo.placename", content: "India" },
      { name: "theme-color", content: "#20b49f" },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "en_IN" },
      { property: "og:site_name", content: "InstantRupiya" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "manifest", href: "/manifest.json" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Outfit:wght@500;700;800&family=Poppins:wght@400;500;600&display=swap" },
      { rel: "icon", type: "image/png", href: "/favicon.png" },
      { rel: "apple-touch-icon", href: "/favicon.png" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  return (
    /* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */
    <>
      <StructuredData
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": ["Organization", "FinancialService"],
              "@id": `${SITE_URL}/#organization`,
              name: "InstantRupiya",
              legalName: "Aarsh Fincon Limited",
              url: SITE_URL,
              logo: `${SITE_URL}/logo-festive.webp`,
              image: `${SITE_URL}/logo-festive.webp`,
              email: "support@instantrupiya.com",
              telephone: "+91-7827486530",
              areaServed: {
                "@type": "Country",
                name: "India",
              },
              knowsAbout: [
                "Personal Loans in India",
                "Digital Lending",
                "Salaried Personal Loans",
                "RBI-Registered NBFC",
                "EMI Calculator",
                "Loan Repayment",
              ],
              contactPoint: [
                {
                  "@type": "ContactPoint",
                  contactType: "customer support",
                  telephone: "+91-7827486530",
                  email: "support@instantrupiya.com",
                  areaServed: "IN",
                  availableLanguage: ["en", "hi"],
                },
                {
                  "@type": "ContactPoint",
                  contactType: "complaints",
                  name: "Grievance Redressal Officer — Ashok Kumar",
                  telephone: "+91-8826620992",
                  email: "stpl.collection@aarshfincon.com",
                  areaServed: "IN",
                  availableLanguage: ["en", "hi"],
                },
              ],
              description:
                "InstantRupiya is a digital lending platform operated under Aarsh Fincon Limited, an RBI-registered Non-Banking Financial Company (Registration No. B-10.00119), offering personal loans from ₹10,000 to ₹2,50,000 in India.",
            },
            {
              "@type": "WebSite",
              "@id": `${SITE_URL}/#website`,
              url: SITE_URL,
              name: "InstantRupiya",
              alternateName: "InstantRupiya by Aarsh Fincon Limited",
              publisher: { "@id": `${SITE_URL}/#organization` },
              inLanguage: "en-IN",
            },
          ],
        }}
      />
      <SiteShell><Outlet /></SiteShell>
    </>
  );
}
