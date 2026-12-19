import { createFileRoute, Link } from "@tanstack/react-router";
import { ContentPage, InfoBlock } from "@/components/site/content-page";
import { breadcrumbSchema, pageHead, SITE_URL } from "@/lib/site-config";
import { ApplyButton } from "@/components/site/site-shell";
import { StructuredData } from "@/components/site/structured-data";

export const Route = createFileRoute("/contact")({
  head: () =>
    pageHead(
      "Contact",
      "Contact InstantRupiya customer support for personal loan application help, repayment queries, or existing loan assistance.",
      "/contact"
    ),
  component: Page,
});
function Page() {
  return <>
    <StructuredData
      data={{
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "ContactPage",
            url: `${SITE_URL}/contact`,
            name: "Contact — InstantRupiya",
            about: { "@id": `${SITE_URL}/#organization` },
            inLanguage: "en-IN",
          },
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Contact", path: "/contact" },
          ]),
        ],
      }}
    />
    <ContentPage title="Contact" intro="Get help with your application or existing loan." apply={false}>
      <InfoBlock title="Application enquiries"><p>Open the loan portal to access your application and the support options provided there.</p></InfoBlock>
      <InfoBlock title="Existing loans"><p>Use the contact details in your loan agreement or lender communications for account-specific assistance.</p></InfoBlock>
      <InfoBlock title="Complaints"><p>Visit our Grievance Redressal page for guidance on raising a loan-related concern.</p></InfoBlock>
      <Link to="/grievance-redressal" className="inline-block py-4 font-semibold text-primary underline">Grievance Redressal →</Link>
      <div className="mt-4"><ApplyButton>Open loan portal</ApplyButton></div>
    </ContentPage>
  </>;
}
