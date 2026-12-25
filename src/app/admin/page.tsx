import { Suspense } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { OrderStatus, ProductStatus } from "@/generated/prisma/client";
import { getAuthorizationContext } from "@/server/auth/authorization";
import { getPrismaClient } from "@/server/db/prisma";

export default function AdminDashboardPage() {
  return (
    <Suspense
      fallback={
        <main className="admin-loading" role="status">
          Loading administration…
        </main>
      }
    >
      <AdminDashboardContent />
    </Suspense>
  );
}

async function AdminDashboardContent() {
  const authorization = await getAuthorizationContext();

  if (!authorization) {
    redirect("/account");
  }

  if (!authorization.permissions.has("dashboard:read")) {
    notFound();
  }

  const prisma = getPrismaClient();
  const [publishedProducts, orderCount, pendingOrders, accountCount, recentOrders] =
    await Promise.all([
      prisma.product.count({ where: { status: ProductStatus.PUBLISHED } }),
      prisma.order.count(),
      prisma.order.count({ where: { status: OrderStatus.PENDING_PAYMENT } }),
      prisma.user.count(),
      prisma.order.findMany({
        orderBy: { placedAt: "desc" },
        take: 8,
        select: {
          number: true,
          customerNameSnapshot: true,
          status: true,
          currency: true,
          total: true,
          placedAt: true,
        },
      }),
    ]);

  const metrics = [
    { label: "Published products", value: publishedProducts },
    { label: "All orders", value: orderCount },
    { label: "Awaiting payment", value: pendingOrders },
    { label: "User accounts", value: accountCount },
  ];

  return (
    <main className="admin-shell">
      <aside className="admin-sidebar">
        <Link className="admin-brand" href="/">
          MAYDO <span>ADMINISTRATION</span>
        </Link>
        <nav aria-label="Administration">
          <Link className="admin-nav-active" href="/admin">
            Overview
          </Link>
          <Link href="/">View storefront</Link>
        </nav>
        <p className="admin-sidebar-note">
          Signed in as <strong>{authorization.name}</strong>
        </p>
      </aside>
      <section className="admin-main">
        <header className="admin-page-heading">
          <div>
            <p className="admin-eyebrow">Store operations</p>
            <h1>Overview</h1>
          </div>
          <Link className="admin-store-link" href="/">
            Open storefront
          </Link>
        </header>
        <div className="admin-metrics">
          {metrics.map((metric) => (
            <article className="admin-metric-card" key={metric.label}>
              <p>{metric.label}</p>
              <strong>{metric.value.toLocaleString("en-KE")}</strong>
            </article>
          ))}
        </div>
        <section className="admin-orders-panel">
          <div className="admin-panel-heading">
            <div>
              <p className="admin-eyebrow">Latest activity</p>
              <h2>Recent orders</h2>
            </div>
            <span>{recentOrders.length} shown</span>
          </div>
          {recentOrders.length === 0 ? (
            <p className="admin-empty-state">
              No orders have been recorded yet. New orders will appear here.
            </p>
          ) : (
            <div className="admin-table-scroll">
              <table className="admin-orders-table">
                <thead>
                  <tr>
                    <th scope="col">Order</th>
                    <th scope="col">Customer</th>
                    <th scope="col">Status</th>
                    <th scope="col">Total</th>
                    <th scope="col">Placed</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order.number}>
                      <td>{order.number}</td>
                      <td>{order.customerNameSnapshot}</td>
                      <td>
                        <span className="admin-status">
                          {order.status.toLowerCase().replaceAll("_", " ")}
                        </span>
                      </td>
                      <td>
                        {order.currency} {order.total.toFixed(2)}
                      </td>
                      <td>
                        {order.placedAt.toLocaleDateString("en-KE", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
        <p className="admin-data-note">
          This overview displays persisted records only; no sample business
          figures are shown.
        </p>
      </section>
    </main>
  );
}
