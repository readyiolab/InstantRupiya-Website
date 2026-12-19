import { createFileRoute } from "@tanstack/react-router";
import { ContentPage, InfoBlock } from "@/components/site/content-page";
import { breadcrumbSchema, pageHead, SITE_URL } from "@/lib/site-config";
import { StructuredData } from "@/components/site/structured-data";

export const Route = createFileRoute("/about")({
  head: () =>
    pageHead(
      "About Us",
      "Learn about InstantRupiya, a digital lending platform operated under Aarsh Fincon Limited (RBI-registered NBFC, Reg. No. B-10.00119), serving salaried borrowers in India.",
      "/about"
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
            "@type": "AboutPage",
            url: `${SITE_URL}/about`,
            name: "About Us — InstantRupiya",
            about: { "@id": `${SITE_URL}/#organization` },
            inLanguage: "en-IN",
          },
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "About Us", path: "/about" },
          ]),
        ],
      }}
    />
    <ContentPage title="About Us" intro="Get to know InstantRupiya." apply={true}>
      <InfoBlock title="Personal borrowing, online"><p>InstantRupiya helps you begin your personal loan application online.</p></InfoBlock>
      <InfoBlock title="Informed decisions"><p>Understand the cost of borrowing, check your repayment capacity and read the lender’s agreement before accepting any loan.</p></InfoBlock>
    </ContentPage>
  </>;
}
