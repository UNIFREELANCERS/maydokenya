import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getAuthorizationContext } from "@/server/auth/authorization";
import { getPrismaClient } from "@/server/db/prisma";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminOrderActions } from "@/components/admin/AdminOrderActions";

export const instant = false;

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const authorization = await getAuthorizationContext();
  if (!authorization) redirect("/account");
  if (!authorization.permissions.has("orders:read")) notFound();

  const prisma = getPrismaClient();
  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      customer: { include: { user: { select: { name: true, email: true, phoneNumber: true } } } },
      items: true,
      payments: true,
      deliveries: { include: { attempts: { orderBy: { attemptedAt: "desc" } } } },
      statusHistory: { orderBy: { createdAt: "desc" } },
      assignedStaff: { select: { name: true, email: true } },
    },
  });
  if (!order) notFound();

  return (
    <main className="admin-shell">
      <AdminSidebar
        signedInName={authorization.name}
        permissions={[...authorization.permissions]}
      />
      <section className="admin-main">
        <header className="admin-page-heading">
          <div>
            <p className="admin-eyebrow">Order management</p>
            <h1>{order.number}</h1>
          </div>
          <Link className="admin-store-link" href="/admin/orders">Back to orders</Link>
        </header>

        <div className="admin-order-detail-grid">
          <section className="admin-orders-panel">
            <div className="admin-panel-heading"><div><p>Customer</p><h2>Order information</h2></div></div>
            <dl className="admin-detail-list">
              <div><dt>Customer</dt><dd>{order.customerNameSnapshot}</dd></div>
              <div><dt>Email</dt><dd>{order.customerEmailSnapshot}</dd></div>
              <div><dt>Phone</dt><dd>{order.customerPhoneSnapshot}</dd></div>
              <div><dt>Status</dt><dd>{order.status.replaceAll("_", " ").toLowerCase()}</dd></div>
              <div><dt>Assigned staff</dt><dd>{order.assignedStaff?.name ?? "Unassigned"}</dd></div>
              <div><dt>Placed</dt><dd>{order.placedAt.toLocaleString("en-KE")}</dd></div>
            </dl>
          </section>

          <section className="admin-orders-panel">
            <div className="admin-panel-heading"><div><p>Financials</p><h2>Breakdown</h2></div></div>
            <dl className="admin-detail-list">
              <div><dt>Subtotal</dt><dd>KSh {order.subtotal.toFixed(2)}</dd></div>
              <div><dt>Discount</dt><dd>KSh {order.discountAmount.toFixed(2)}</dd></div>
              <div><dt>Delivery</dt><dd>KSh {order.deliveryAmount.toFixed(2)}</dd></div>
              <div><dt>Total</dt><dd>KSh {order.total.toFixed(2)}</dd></div>
            </dl>
          </section>
        </div>

        <section className="admin-orders-panel">
          <div className="admin-panel-heading"><div><p>Items</p><h2>Purchased products</h2></div></div>
          <div className="admin-table-scroll">
            <table className="admin-orders-table">
              <thead><tr><th>Product</th><th>SKU</th><th>Quantity</th><th>Unit price</th><th>Line total</th></tr></thead>
              <tbody>{order.items.map((item) => (
                <tr key={item.id}>
                  <td>{item.productNameSnapshot}</td>
                  <td>{item.skuSnapshot}</td>
                  <td>{item.quantity}</td>
                  <td>KSh {item.unitPrice.toFixed(2)}</td>
                  <td>KSh {item.lineTotal.toFixed(2)}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        </section>

        {authorization.permissions.has("orders:write") ? (
          <AdminOrderActions
            orderId={order.id}
            orderReference={order.number}
            customerName={order.customerNameSnapshot}
            customerPhone={order.customerPhoneSnapshot}
            paymentMethod={order.payments[0]?.method ?? "COD"}
            currentStatus={order.status}
          />
        ) : null}

        <section className="admin-orders-panel">
          <div className="admin-panel-heading"><div><p>Timeline</p><h2>Status history</h2></div></div>
          {order.statusHistory.length === 0 ? (
            <p className="admin-empty-state">No status history recorded.</p>
          ) : (
            <div className="admin-timeline">
              {order.statusHistory.map((event) => (
                <div key={event.id}>
                  <strong>{event.toStatus.replaceAll("_", " ").toLowerCase()}</strong>
                  <span>{event.createdAt.toLocaleString("en-KE")}</span>
                  {event.note ? <p>{event.note}</p> : null}
                </div>
              ))}
            </div>
          )}
        </section>
      </section>
    </main>
  );
}
