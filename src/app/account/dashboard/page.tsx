import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { getAuth } from "@/server/auth";
import { getPrismaClient } from "@/server/db/prisma";
import { LogoutButton } from "@/components/account/LogoutButton";

export const instant = false;

export default async function CustomerDashboardPage() {
  const session = await getAuth().api.getSession({ headers: await headers() });

  if (!session) {
    redirect("/account");
  }

  const prisma = getPrismaClient();
  const customer = await prisma.customer.findUnique({
    where: { userId: session.user.id },
  });

  if (!customer) {
    await prisma.customer.create({ data: { userId: session.user.id } });
  }

  const [totalOrders, pendingOrders, completedOrders, recentOrders, wishlistCount, notifications] =
    await Promise.all([
      prisma.order.count({ where: { customer: { userId: session.user.id } } }),
      prisma.order.count({
        where: {
          customer: { userId: session.user.id },
          status: { in: ["PENDING_PAYMENT", "CONFIRMED", "PROCESSING", "PARTIALLY_FULFILLED"] },
        },
      }),
      prisma.order.count({
        where: { customer: { userId: session.user.id }, status: "FULFILLED" },
      }),
      prisma.order.findMany({
        where: { customer: { userId: session.user.id } },
        orderBy: { placedAt: "desc" },
        take: 5,
        include: { items: { take: 3 } },
      }),
      prisma.wishlistItem.count({
        where: { wishlist: { customer: { userId: session.user.id } } },
      }),
      prisma.notification.findMany({
        where: { userId: session.user.id },
        orderBy: { createdAt: "desc" },
        take: 5,
      }),
    ]);

  return (
    <>
      <SiteHeader />
      <main className="customer-shell">
        <aside className="customer-sidebar">
          <p className="customer-brand">MAYDO <span>ACCOUNT</span></p>
          <nav aria-label="Customer account">
            <Link className="active" href="/account/dashboard">Overview</Link>
            <Link href="/account/profile">My profile</Link>
            <Link href="/account/orders">My orders</Link>
            <Link href="/account/addresses">Saved addresses</Link>
            <Link href="/wishlist">Wishlist</Link>
            <Link href="/track-order">Track order</Link>
            <Link href="/account/support">Support requests</Link>
            <LogoutButton />
          </nav>
        </aside>
        <section className="customer-main">
          <header className="customer-heading">
            <div>
              <p>Welcome back</p>
              <h1>{session.user.name || "MAYDO customer"}</h1>
            </div>
            <Link href="/shop" className="customer-shop-link">Continue shopping</Link>
          </header>

          <div className="customer-metrics">
            <article><p>Total orders</p><strong>{totalOrders}</strong></article>
            <article><p>Pending</p><strong>{pendingOrders}</strong></article>
            <article><p>Completed</p><strong>{completedOrders}</strong></article>
            <article><p>Wishlist</p><strong>{wishlistCount}</strong></article>
          </div>

          <div className="customer-grid">
            <section className="customer-panel">
              <div className="customer-panel-heading"><h2>Recent orders</h2><Link href="/account/orders">View all</Link></div>
              {recentOrders.length === 0 ? (
                <p className="customer-empty">No orders yet. Your real purchases and delivery status will appear here.</p>
              ) : (
                <div className="customer-order-list">
                  {recentOrders.map((order) => (
                    <Link key={order.id} href={`/account/orders/${order.id}`}>
                      <span><strong>{order.number}</strong><small>{order.placedAt.toLocaleDateString("en-KE")}</small></span>
                      <span><strong>KES {order.total.toFixed(2)}</strong><small>{order.status.toLowerCase().replaceAll("_", " ")}</small></span>
                    </Link>
                  ))}
                </div>
              )}
            </section>
            <section className="customer-panel">
              <div className="customer-panel-heading"><h2>Notifications</h2></div>
              {notifications.length === 0 ? (
                <p className="customer-empty">No notifications. Order and account updates will appear here.</p>
              ) : (
                <ul className="customer-notifications">
                  {notifications.map((notification) => (
                    <li key={notification.id}>
                      <strong>{String((notification.payload as Record<string, unknown>).subject ?? "MAYDO update")}</strong>
                      <span>{notification.createdAt.toLocaleDateString("en-KE")}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </section>
      </main>
    </>
  );
}
