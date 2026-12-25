import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { getAuth } from "@/server/auth";
import { getPrismaClient } from "@/server/db/prisma";

export const instant = false;

export default async function CustomerOrdersPage() {
  const session = await getAuth().api.getSession({ headers: await headers() });
  if (!session) redirect("/account");

  const prisma = getPrismaClient();
  const orders = await prisma.order.findMany({
    where: { customer: { userId: session.user.id } },
    orderBy: { placedAt: "desc" },
    include: { items: true, payments: true, deliveries: true },
  });

  return (
    <>
      <SiteHeader />
      <main className="customer-simple-page">
        <Link href="/account/dashboard" className="customer-back-link">← Account dashboard</Link>
        <h1>My orders</h1>
        {orders.length === 0 ? (
          <p className="customer-empty">You have not placed any orders yet.</p>
        ) : (
          <div className="customer-order-table">
            {orders.map((order) => (
              <article key={order.id}>
                <div>
                  <p>Order</p><strong>{order.number}</strong>
                </div>
                <div>
                  <p>Placed</p><strong>{order.placedAt.toLocaleDateString("en-KE")}</strong>
                </div>
                <div>
                  <p>Status</p><strong>{order.status.toLowerCase().replaceAll("_", " ")}</strong>
                </div>
                <div>
                  <p>Total</p><strong>KES {order.total.toFixed(2)}</strong>
                </div>
                <Link href={`/account/orders/${order.id}`}>View details</Link>
              </article>
            ))}
          </div>
        )}
      </main>
    </>
  );
}
