import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms | MAYDO",
  description: "Current terms of service information for MAYDO.",
};

export default function TermsPage() {
  return (
    <main className="information-page"><div className="container"><p>MAYDO</p><h1>Terms</h1><p>Our terms of service are being finalized. Please contact the MAYDO service desk for current purchase and service terms.</p></div></main>
  );
}
