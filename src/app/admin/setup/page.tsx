import Link from "next/link";
import { OwnerSetupForm } from "@/app/admin/setup/OwnerSetupForm";

export default function AdminSetupPage() {
  return (
    <main className="admin-setup-page">
      <section className="admin-setup-card">
        <Link className="admin-brand" href="/">
          MAYDO <span>ADMINISTRATION</span>
        </Link>
        <p className="admin-eyebrow">First-time owner setup</p>
        <h1>Secure your store access.</h1>
        <p className="admin-setup-copy">
          Create an account at My Account and sign in first. Then enter the
          one-time setup token configured privately in Vercel. The first
          successful claim receives owner access; later claims are blocked.
        </p>
        <OwnerSetupForm />
        <p className="admin-setup-footnote">
          Need to sign in? <Link href="/account">Go to My Account</Link>
        </p>
      </section>
    </main>
  );
}
