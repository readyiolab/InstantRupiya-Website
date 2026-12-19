import { createFileRoute } from "@tanstack/react-router";
import { EmiCalc } from "@/components/site/emi-calculator";
import { ContentPage } from "@/components/site/content-page";
import { breadcrumbSchema, pageHead, SITE_URL } from "@/lib/site-config";
import { StructuredData } from "@/components/site/structured-data";

export const Route = createFileRoute("/emi-calculator")({
  head: () =>
    pageHead(
      "EMI Calculator",
      "Estimate your monthly personal loan EMI with the free InstantRupiya EMI calculator. Compare loan amounts and tenures before you apply.",
      "/emi-calculator"
    ),
  component: CalculatorPage,
});
function CalculatorPage() {
  return <>
    <StructuredData
      data={{
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "WebApplication",
            name: "InstantRupiya Personal Loan EMI Calculator",
            url: `${SITE_URL}/emi-calculator`,
            applicationCategory: "FinanceApplication",
            operatingSystem: "All",
            offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
            provider: { "@id": `${SITE_URL}/#organization` },
            description:
              "Free online EMI calculator to estimate monthly personal loan repayments in INR using an illustrative 18% annual rate.",
          },
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "EMI Calculator", path: "/emi-calculator" },
          ]),
        ],
      }}
    />
    <ContentPage title="EMI Calculator" intro="Plan your monthly repayments before you apply.">
      <div className="grid items-center gap-12 lg:grid-cols-2"><div><h2 className="text-3xl font-bold text-secondary">Make room for your EMI</h2><p className="mt-4 leading-relaxed text-muted-foreground">Compare loan amounts and tenures to estimate a monthly payment that fits your budget.</p><p className="mt-5 text-sm text-muted-foreground">This estimate uses an illustrative 18% annual interest rate, not a confirmed loan offer. Fees are not included. Review your lender’s actual terms before borrowing.</p></div><EmiCalc /></div>
    </ContentPage>
  </>;
}
