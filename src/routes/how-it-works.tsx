import { createFileRoute } from "@tanstack/react-router";
import { ContentPage, InfoBlock } from "@/components/site/content-page";
import { breadcrumbSchema, pageHead } from "@/lib/site-config";
import { StructuredData } from "@/components/site/structured-data";

export const Route = createFileRoute("/how-it-works")({
  head: () =>
    pageHead(
      "How it works",
      "See the 3-step InstantRupiya personal loan process: enter basic details, complete digital KYC and document verification, review your offer, and receive funds.",
      "/how-it-works"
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
            "@type": "HowTo",
            name: "How InstantRupiya Personal Loan Works",
            step: [
              { "@type": "HowToStep", position: 1, name: "Fill basic details", text: "Start your application on the InstantRupiya loan portal and enter your personal and employment details." },
              { "@type": "HowToStep", position: 2, name: "Submit documents", text: "Provide the identity and income documents requested during your application." },
              { "@type": "HowToStep", position: 3, name: "Review and accept", text: "Review the offer, charges and repayment schedule. Approval and disbursal are subject to your lender’s checks." },
            ],
          },
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "How it works", path: "/how-it-works" },
          ]),
        ],
      }}
    />
    <ContentPage title="How it works" intro="Your application journey, from details to a loan decision." apply={true}>
      <InfoBlock title="01 · Fill basic details"><p>Start your application on the InstantRupiya loan portal and enter your personal and employment details.</p></InfoBlock>
      <InfoBlock title="02 · Submit documents"><p>Provide the identity and income documents requested during your application.</p></InfoBlock>
      <InfoBlock title="03 · Review and accept"><p>Review the offer, charges and repayment schedule. Approval and disbursal are subject to your lender’s checks.</p></InfoBlock>
    </ContentPage>
  </>;
}
