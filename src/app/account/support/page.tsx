import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { getAuth } from "@/server/auth";
import { getPrismaClient } from "@/server/db/prisma";

export const instant = false;

export default async function CustomerSupportPage() {
  const session = await getAuth().api.getSession({ headers: await headers() });
  if (!session) redirect("/account");

  const prisma = getPrismaClient();
  const customer = await prisma.customer.findUnique({
    where: { userId: session.user.id },
    select: { id: true },
  });
  const tickets = customer
    ? await prisma.supportTicket.findMany({
        where: { customerId: customer.id },
        orderBy: { createdAt: "desc" },
        include: { notes: { where: { isInternal: false }, orderBy: { createdAt: "desc" } } },
      })
    : [];

  return (
    <>
      <SiteHeader />
      <main className="customer-simple-page">
        <Link href="/account/dashboard" className="customer-back-link">← Account dashboard</Link>
        <h1>Support requests</h1>
        {tickets.length === 0 ? (
          <p className="customer-empty">No support requests from this account yet. <Link href="/contact">Create a support request</Link>.</p>
        ) : (
          <div className="customer-order-table">
            {tickets.map((ticket) => (
              <article key={ticket.id}>
                <div><p>Reference</p><strong>{ticket.reference}</strong></div>
                <div><p>Subject</p><strong>{ticket.subject}</strong></div>
                <div><p>Status</p><strong>{ticket.status.toLowerCase().replaceAll("_", " ")}</strong></div>
              </article>
            ))}
          </div>
        )}
      </main>
    </>
  );
}
