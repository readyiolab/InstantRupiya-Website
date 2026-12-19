import { createFileRoute } from "@tanstack/react-router";
import { ContentPage, InfoBlock } from "@/components/site/content-page";
import { breadcrumbSchema, pageHead, SITE_URL } from "@/lib/site-config";
import { StructuredData } from "@/components/site/structured-data";

export const Route = createFileRoute("/personal-loan")({
  head: () =>
    pageHead(
      "Personal Loan",
      "Apply online for unsecured personal loans from ₹10,000 to ₹2,50,000 for salaried individuals in India through InstantRupiya (Aarsh Fincon Limited, RBI Reg. No. B-10.00119).",
      "/personal-loan"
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
            "@type": ["Service", "LoanOrCredit"],
            name: "InstantRupiya Personal Loan",
            serviceType: "Personal loan",
            loanType: "Personal Loan",
            currency: "INR",
            amount: {
              "@type": "MonetaryAmount",
              currency: "INR",
              minValue: 10000,
              maxValue: 250000,
            },
            description:
              "Explore personal borrowing information and access the loan application portal through InstantRupiya. Loan approval, rates, fees and terms are determined by Aarsh Fincon Limited (RBI-registered NBFC B-10.00119).",
            url: `${SITE_URL}/personal-loan`,
            provider: { "@id": `${SITE_URL}/#organization` },
            areaServed: { "@type": "Country", name: "India" },
          },
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Personal Loan", path: "/personal-loan" },
          ]),
        ],
      }}
    />
    <ContentPage title="Personal Loan" intro="Explore personal borrowing with InstantRupiya." apply={true}>
      <InfoBlock title="A loan for your needs"><p>Plan for medical expenses, travel, celebrations or other personal needs. Choose an amount you can comfortably repay.</p></InfoBlock>
      <InfoBlock title="Apply online"><p>Continue to the InstantRupiya loan portal to start your application and provide the details requested there.</p></InfoBlock>
      <InfoBlock title="Review your offer"><p>Check your lender’s interest rate, fees, repayment schedule and eligibility requirements before accepting an offer.</p></InfoBlock>
    </ContentPage>
  </>;
}
