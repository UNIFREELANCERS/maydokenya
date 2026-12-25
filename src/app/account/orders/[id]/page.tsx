import Link from "next/link";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { getAuth } from "@/server/auth";
import { getPrismaClient } from "@/server/db/prisma";

export const instant = false;

export default async function CustomerOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getAuth().api.getSession({ headers: await headers() });
  if (!session) redirect("/account");

  const prisma = getPrismaClient();
  const order = await prisma.order.findFirst({
    where: { id, customer: { userId: session.user.id } },
    include: {
      items: true,
      payments: true,
      deliveries: { include: { events: { orderBy: { occurredAt: "desc" } } } },
      statusHistory: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!order) notFound();
  const delivery = order.deliveries[0];

  return (
    <>
      <SiteHeader />
      <main className="customer-simple-page">
        <Link href="/account/orders" className="customer-back-link">← My orders</Link>
        <h1>Order {order.number}</h1>
        <div className="customer-order-detail-grid">
          <section className="customer-panel">
            <div className="customer-panel-heading"><h2>Items</h2></div>
            {order.items.map((item) => (
              <div className="customer-order-item" key={item.id}>
                <div><strong>{item.productNameSnapshot}</strong><p>{item.skuSnapshot}</p></div>
                <span>× {item.quantity}</span>
                <strong>KES {item.lineTotal.toFixed(2)}</strong>
              </div>
            ))}
          </section>
          <section className="customer-panel">
            <div className="customer-panel-heading"><h2>Order summary</h2></div>
            <dl className="customer-order-facts">
              <div><dt>Status</dt><dd>{order.status.toLowerCase().replaceAll("_", " ")}</dd></div>
              <div><dt>Payment</dt><dd>{order.payments[0]?.status.toLowerCase().replaceAll("_", " ") ?? "pending"}</dd></div>
              <div><dt>Delivery</dt><dd>{delivery?.status.toLowerCase().replaceAll("_", " ") ?? "pending"}</dd></div>
              <div><dt>Tracking</dt><dd>{delivery?.trackingNumber ?? "Awaiting assignment"}</dd></div>
              <div><dt>Total</dt><dd>KES {order.total.toFixed(2)}</dd></div>
            </dl>
          </section>
        </div>
        <section className="customer-panel">
          <div className="customer-panel-heading"><h2>Status history</h2></div>
          {order.statusHistory.length === 0 ? <p className="customer-empty">No status events recorded yet.</p> : (
            <ul className="customer-status-history">
              {order.statusHistory.map((event) => (
                <li key={event.id}><strong>{event.toStatus.toLowerCase().replaceAll("_", " ")}</strong><span>{event.createdAt.toLocaleString("en-KE")}</span></li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </>
  );
}
