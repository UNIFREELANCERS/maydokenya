import type { Metadata } from "next";
import { AccountForm } from "@/components/account/AccountForm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAuth } from "@/server/auth";
import { getServerEnv } from "@/server/env";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: "My Account | MAYDO",
  description: "Sign in or create a MAYDO account.",
};

export const instant = false;

export default async function AccountPage() {
  const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET } = getServerEnv();
  const session = await getAuth().api.getSession({ headers: await headers() });
  if (session) {
    redirect("/account/dashboard");
  }
  return (
    <main className="auth-shell">
      <div className="auth-orbit auth-orbit-one" aria-hidden="true" />
      <div className="auth-orbit auth-orbit-two" aria-hidden="true" />
      <div className="auth-brand-top">
        <Link href="/" aria-label="MAYDO home">
          <Image src="/maydologo.jpg" alt="MAYDO" width={54} height={54} priority />
        </Link>
      </div>
      <AccountForm googleAuthEnabled={Boolean(GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET)} />
      <p className="auth-footer"><Link href="/shop">Continue shopping</Link><span aria-hidden="true">•</span><Link href="/support">Need help?</Link></p>
    </main>
  );
}
