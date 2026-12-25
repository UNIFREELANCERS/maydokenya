import { Suspense } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getAuthorizationContext } from "@/server/auth/authorization";
import { getPrismaClient } from "@/server/db/prisma";
import { AdminOverviewCharts } from "@/components/admin/AdminOverviewCharts";
import { AdminSidebar } from "@/components/admin/AdminSidebar";

export const instant = false;

export default async function AdminDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string }>;
}) {
  const { range = "7d" } = await searchParams;
  return (
    <Suspense fallback={<main className="admin-loading" role="status">Loading administration…</main>}>
      <AdminDashboardContent range={range} />
    </Suspense>
  );
}

async function AdminDashboardContent({ range }: { range: string }) {
  const authorization = await getAuthorizationContext();
  if (!authorization) redirect("/account");
  if (!authorization.permissions.has("dashboard:read")) notFound();

  const prisma = getPrismaClient();
  const now = new Date();
  const startDate = new Date(now);
  if (range === "today") startDate.setHours(0, 0, 0, 0);
  else if (range === "30d") startDate.setDate(now.getDate() - 29);
  else if (range === "month") startDate.setDate(1);
  else if (range === "last-month") {
    startDate.setMonth(now.getMonth() - 1, 1);
    startDate.setHours(0, 0, 0, 0);
  } else if (range === "year") startDate.setMonth(0, 1);
  else startDate.setDate(now.getDate() - 6);
  const sevenDaysAgo = new Date(now);
  sevenDaysAgo.setDate(now.getDate() - 6);
  const thirtyDaysAgo = new Date(now);
  thirtyDaysAgo.setDate(now.getDate() - 29);

  const [
    succeededPayments,
    paidExpenses,
    orderCount,
    pendingOrders,
    customerCount,
    publishedProducts,
    inventoryBalances,
    recentPayments,
    recentOrders,
    deliveredOrders,
    periodOrders,
    failedPayments,
  ] = await Promise.all([
    prisma.payment.findMany({ where: { status: "SUCCEEDED" } }),
    prisma.expense.findMany({ where: { status: "PAID" }, include: { category: true } }),
    prisma.order.count(),
    prisma.order.count({ where: { status: { in: ["PENDING_PAYMENT", "CONFIRMED", "PROCESSING", "PARTIALLY_FULFILLED"] } } }),
    prisma.customer.count(),
    prisma.product.count({ where: { status: "PUBLISHED" } }),
    prisma.inventoryBalance.findMany({ include: { variant: { include: { product: true } } } }),
    prisma.payment.findMany({ orderBy: { createdAt: "desc" }, take: 8, include: { order: true } }),
    prisma.order.findMany({ orderBy: { placedAt: "desc" }, take: 8 }),
    prisma.order.count({ where: { status: "FULFILLED" } }),
    prisma.order.findMany({ where: { placedAt: { gte: startDate } }, select: { total: true } }),
    prisma.payment.count({ where: { status: "FAILED" } }),
  ]);

  const totalIncome = succeededPayments.reduce((total, payment) => total + Number(payment.amount), 0);
  const totalExpenses = paidExpenses.reduce((total, expense) => total + Number(expense.amount), 0);
  const averageOrderValue = periodOrders.length > 0
    ? periodOrders.reduce((total, order) => total + Number(order.total), 0) / periodOrders.length
    : 0;
  const lowStockCount = inventoryBalances.filter((balance) =>
    balance.onHandQuantity - balance.reservedQuantity <= balance.reorderLevel,
  ).length;

  const revenue = await Promise.all(
    Array.from({ length: 7 }, async (_, index) => {
      const date = new Date(sevenDaysAgo);
      date.setDate(sevenDaysAgo.getDate() + index);
      const next = new Date(date);
      next.setDate(date.getDate() + 1);
      const current = await prisma.payment.aggregate({
        where: { status: "SUCCEEDED", succeededAt: { gte: date, lt: next } },
        _sum: { amount: true },
      });
      const previousDate = new Date(date);
      previousDate.setDate(date.getDate() - 7);
      const previousNext = new Date(previousDate);
      previousNext.setDate(previousDate.getDate() + 1);
      const previous = await prisma.payment.aggregate({
        where: { status: "SUCCEEDED", succeededAt: { gte: previousDate, lt: previousNext } },
        _sum: { amount: true },
      });
      return {
        label: date.toLocaleDateString("en-KE", { weekday: "short" }),
        revenue: Number(current._sum.amount ?? 0),
        previous: Number(previous._sum.amount ?? 0),
      };
    }),
  );

  const expenseMap = new Map<string, number>();
  paidExpenses.forEach((expense) => {
    const name = expense.category.name;
    expenseMap.set(name, (expenseMap.get(name) ?? 0) + Number(expense.amount));
  });
  const expenses = [...expenseMap.entries()].map(([name, value]) => ({ name, value }));

  const metrics = [
    { label: "Collected revenue", value: `KES ${totalIncome.toLocaleString("en-KE", { maximumFractionDigits: 2 })}`, tone: "positive" },
    { label: "Recorded expenses", value: `KES ${totalExpenses.toLocaleString("en-KE", { maximumFractionDigits: 2 })}`, tone: "negative" },
    { label: "Net profit", value: `KES ${(totalIncome - totalExpenses).toLocaleString("en-KE", { maximumFractionDigits: 2 })}`, tone: totalIncome - totalExpenses >= 0 ? "positive" : "negative" },
    { label: "Orders", value: orderCount.toLocaleString("en-KE"), tone: "neutral" },
  ];

  const secondaryMetrics = [
    { label: "Pending orders", value: pendingOrders },
    { label: "Average order value", value: `KES ${averageOrderValue.toLocaleString("en-KE", { maximumFractionDigits: 2 })}` },
    { label: "Customers", value: customerCount },
    { label: "Published products", value: publishedProducts },
    { label: "Low-stock products", value: lowStockCount },
    { label: "Delivered orders", value: deliveredOrders },
  ];

  return (
    <main className="admin-shell">
      <AdminSidebar
        signedInName={authorization.name}
        permissions={[...authorization.permissions]}
      />

      <section className="admin-main">
        <header className="admin-page-heading">
          <div><p className="admin-eyebrow">Business overview</p><h1>Good to see you, {authorization.name.split(" ")[0]}.</h1></div>
          <div className="admin-heading-actions">
            <Link className="admin-header-search" href="/admin/products">Search products</Link>
            <Link className="admin-notification-button" href="/admin/notifications" aria-label="Notifications">
              <span aria-hidden="true">◎</span>{failedPayments > 0 ? <b>{failedPayments}</b> : null}
            </Link>
            <div className="admin-profile-chip"><span>{authorization.name.charAt(0).toUpperCase()}</span><div><strong>{authorization.name}</strong><small>Administrator</small></div></div>
          </div>
        </header>

        <div className="admin-filter-bar" aria-label="Dashboard date range">
          {[
            ["today", "Today"],
            ["7d", "Last 7 days"],
            ["30d", "Last 30 days"],
            ["month", "This month"],
            ["last-month", "Last month"],
            ["year", "This year"],
          ].map(([value, label]) => (
            <Link key={value} href={`/admin?range=${value}`} className={range === value ? "active" : ""}>{label}</Link>
          ))}
        </div>

        <div className="admin-alert-strip" aria-label="Operational alerts">
          <Link href="/admin/inventory"><span className="admin-alert-dot warning" /><strong>{lowStockCount}</strong><small>Low-stock items</small></Link>
          <Link href="/admin/orders"><span className="admin-alert-dot" /><strong>{pendingOrders}</strong><small>Pending orders</small></Link>
          <Link href="/admin/payments"><span className="admin-alert-dot critical" /><strong>{failedPayments}</strong><small>Failed payments</small></Link>
          <Link href="/admin/support"><span className="admin-alert-dot" /><strong>{customerCount}</strong><small>Registered customers</small></Link>
        </div>

        <div className="admin-metrics">
          {metrics.map((metric, index) => (
            <article className={`admin-metric-card tone-${metric.tone} admin-metric-${index + 1}`} key={metric.label}>
              <p>{metric.label}</p><strong>{metric.value}</strong>
            </article>
          ))}
        </div>

        <AdminOverviewCharts revenue={revenue} expenses={expenses} />

        <div className="admin-secondary-metrics">
          {secondaryMetrics.map((metric) => (
            <article key={metric.label}><p>{metric.label}</p><strong>{metric.value}</strong></article>
          ))}
        </div>

        <div className="admin-bottom-grid">
          <section className="admin-orders-panel">
            <div className="admin-panel-heading"><div><p>Transactions</p><h2>Recent payments</h2></div><Link href="/admin/payments">View all</Link></div>
            {recentPayments.length === 0 ? (
              <p className="admin-empty-state">No payment transactions have been recorded yet.</p>
            ) : (
              <div className="admin-table-scroll">
                <table className="admin-orders-table">
                  <thead><tr><th>Reference</th><th>Method</th><th>Amount</th><th>Status</th><th>Date</th></tr></thead>
                  <tbody>{recentPayments.map((payment) => (
                    <tr key={payment.id}><td>{payment.providerReference ?? payment.id.slice(-8).toUpperCase()}</td><td>{payment.method.replaceAll("_", " ")}</td><td>{payment.currency} {payment.amount.toFixed(2)}</td><td><span className="admin-status">{payment.status.toLowerCase().replaceAll("_", " ")}</span></td><td>{payment.createdAt.toLocaleDateString("en-KE")}</td></tr>
                  ))}</tbody>
                </table>
              </div>
            )}
          </section>

          <section className="admin-orders-panel">
            <div className="admin-panel-heading"><div><p>Fulfilment</p><h2>Recent orders</h2></div><Link href="/admin/orders">View all</Link></div>
            {recentOrders.length === 0 ? (
              <p className="admin-empty-state">No orders have been placed yet.</p>
            ) : (
              <div className="admin-table-scroll">
                <table className="admin-orders-table">
                  <thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Status</th></tr></thead>
                  <tbody>{recentOrders.map((order) => (
                    <tr key={order.id}>
                      <td><Link className="admin-order-link" href={`/admin/orders/${order.id}`}>{order.number}</Link></td>
                      <td>{order.customerNameSnapshot}</td>
                      <td>{order.currency} {order.total.toFixed(2)}</td>
                      <td><span className="admin-status">{order.status.toLowerCase().replaceAll("_", " ")}</span></td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>
            )}
          </section>
        </div>

        <p className="admin-data-note">All figures come from persisted database records. No sample or invented business values are displayed.</p>
      </section>
    </main>
  );
}
