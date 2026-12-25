import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getAuthorizationContext } from "@/server/auth/authorization";
import { getPrismaClient } from "@/server/db/prisma";
import { AdminSectionForms } from "@/components/admin/AdminSectionForms";
import type { AdminProductOption } from "@/components/admin/AdminSectionForms";

export const instant = false;

const sectionTitles: Record<string, string> = {
  products: "Products",
  categories: "Categories and brands",
  orders: "Orders",
  inventory: "Inventory",
  customers: "Customers",
  payments: "Payments",
  deliveries: "Deliveries",
  analytics: "Sales analytics",
  expenses: "Expenses",
  suppliers: "Suppliers",
  "purchase-orders": "Purchase orders",
  marketing: "Marketing",
  coupons: "Coupons and promotions",
  repairs: "Device repair requests",
  support: "Customer support",
  staff: "Staff and roles",
  audit: "Audit logs",
  settings: "Store settings",
};

export default async function AdminSectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  if (!sectionTitles[section]) notFound();

  const authorization = await getAuthorizationContext();
  if (!authorization) redirect("/account");

  const prisma = getPrismaClient();
  let records: Array<{ id: string; title: string; detail: string; status: string }> = [];
  let productOptions: AdminProductOption[] = [];

  if (section === "products") {
    const products = await prisma.product.findMany({
      include: {
        brand: true,
        categories: { include: { category: true } },
        variants: { include: { inventoryBalances: true } },
        images: { orderBy: [{ isPrimary: "desc" }, { position: "asc" }], take: 1 },
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    productOptions = products.map((product) => {
      const variant = product.variants[0];
      const balance = variant?.inventoryBalances[0];
      return {
        id: product.id,
        name: product.name,
        description: product.description ?? "",
        status: product.status,
        brandName: product.brand?.name ?? "",
        categoryName: product.categories[0]?.category.name ?? "",
        sku: variant?.sku ?? "",
        price: Number(variant?.price ?? 0),
        onHandQuantity: balance?.onHandQuantity ?? 0,
        reorderLevel: balance?.reorderLevel ?? 5,
        imageUrl: product.images[0]?.secureUrl ?? "",
      };
    });
    records = products.map((product) => ({
      id: product.id,
      title: product.name,
      detail: `${product.brand?.name ?? "Unassigned brand"} · ${product.variants[0]?.sku ?? "No SKU"} · Product ID ${product.id}`,
      status: product.status,
    }));
  } else if (section === "orders") {
    const orders = await prisma.order.findMany({ orderBy: { placedAt: "desc" }, take: 100 });
    records = orders.map((order) => ({
      id: order.id,
      title: order.number,
      detail: `${order.customerNameSnapshot} · KES ${order.total.toFixed(2)}`,
      status: order.status,
    }));
  } else if (section === "inventory") {
    const balances = await prisma.inventoryBalance.findMany({
      include: { variant: { include: { product: true } }, location: true },
      orderBy: { updatedAt: "desc" },
      take: 100,
    });
    records = balances.map((balance) => ({
      id: balance.id,
      title: balance.variant.product.name,
      detail: `${balance.location.name} · SKU ${balance.variant.sku} · Balance ID ${balance.id}`,
      status: `${balance.onHandQuantity - balance.reservedQuantity} available of ${balance.onHandQuantity}`,
    }));
  } else if (section === "customers") {
    const customers = await prisma.customer.findMany({
      include: { user: { select: { email: true, name: true, status: true } } },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    records = customers.map((customer) => ({
      id: customer.id,
      title: customer.user.name,
      detail: customer.user.email,
      status: customer.user.status,
    }));
  } else if (section === "payments") {
    const payments = await prisma.payment.findMany({ orderBy: { createdAt: "desc" }, take: 100 });
    records = payments.map((payment) => ({
      id: payment.id,
      title: payment.providerReference ?? payment.id.slice(-8).toUpperCase(),
      detail: `${payment.method.replaceAll("_", " ")} · ${payment.currency} ${payment.amount.toFixed(2)}`,
      status: payment.status,
    }));
  } else if (section === "expenses") {
    const expenses = await prisma.expense.findMany({ include: { category: true }, orderBy: { incurredAt: "desc" }, take: 100 });
    records = expenses.map((expense) => ({
      id: expense.id,
      title: expense.description,
      detail: `${expense.category.name} · ${expense.vendor ?? "No vendor"}`,
      status: `KES ${expense.amount.toFixed(2)} · ${expense.status}`,
    }));
  } else if (section === "repairs") {
    const repairs = await prisma.repairRequest.findMany({ orderBy: { receivedAt: "desc" }, take: 100 });
    records = repairs.map((repair) => ({
      id: repair.id,
      title: `${repair.reference} · ${repair.deviceType}`,
      detail: `${repair.customerName} · ${repair.customerPhone}`,
      status: repair.status,
    }));
  } else if (section === "support") {
    const tickets = await prisma.supportTicket.findMany({ orderBy: { createdAt: "desc" }, take: 100 });
    records = tickets.map((ticket) => ({
      id: ticket.id,
      title: `${ticket.reference} · ${ticket.subject}`,
      detail: `${ticket.category} · ${ticket.customerEmail ?? "Guest"}`,
      status: ticket.status,
    }));
  } else if (section === "deliveries") {
    const deliveries = await prisma.delivery.findMany({ include: { order: true }, orderBy: { createdAt: "desc" }, take: 100 });
    records = deliveries.map((delivery) => ({
      id: delivery.id,
      title: delivery.order.number,
      detail: delivery.trackingNumber ?? "Tracking not assigned",
      status: delivery.status,
    }));
  } else if (section === "staff") {
    const staff = await prisma.staffProfile.findMany({ include: { user: { select: { name: true, email: true, status: true } } }, orderBy: { createdAt: "desc" }, take: 100 });
    records = staff.map((profile) => ({
      id: profile.id,
      title: profile.user.name,
      detail: `${profile.staffNumber} · ${profile.department ?? "No department"} · ${profile.jobTitle ?? "No title"}`,
      status: profile.active ? profile.user.status : "INACTIVE",
    }));
  }

  return (
    <main className="admin-simple-shell">
      <aside className="admin-sidebar">
        <Link className="admin-brand" href="/admin"><span>MAYDO</span><small>ADMINISTRATION</small></Link>
        <nav aria-label="Administration">
          <Link href="/admin">Overview</Link>
          <Link className={section === "products" ? "admin-nav-active" : ""} href="/admin/products">Products</Link>
          <Link href="/admin/categories">Categories & brands</Link>
          <Link href="/admin/orders">Orders</Link>
          <Link href="/admin/inventory">Inventory</Link>
          <Link href="/admin/customers">Customers</Link>
          <Link href="/admin/payments">Payments</Link>
          <Link href="/admin/deliveries">Deliveries</Link>
          <Link href="/admin/expenses">Expenses</Link>
          <Link href="/admin/support">Customer support</Link>
          <Link href="/admin/repairs">Repair requests</Link>
          <Link href="/admin/staff">Staff & roles</Link>
          <Link href="/admin/settings">Store settings</Link>
        </nav>
      </aside>
      <section className="admin-simple-main">
        <header className="admin-page-heading"><div><p className="admin-eyebrow">Administration</p><h1>{sectionTitles[section]}</h1></div><Link className="admin-store-link" href="/">View storefront</Link></header>
        {                (section === "products" || section === "expenses" || section === "inventory" || section === "staff" || section === "settings") ? (
          <AdminSectionForms section={section} products={productOptions} />
        ) : null}
        <section className="admin-record-panel">
          {records.length === 0 ? (
            <p className="admin-empty-state">No persisted {sectionTitles[section].toLowerCase()} records are available yet.</p>
          ) : (
            <div className="admin-record-list">
              {records.map((record) => (
                <article key={record.id}><div><strong>{record.title}</strong><p>{record.detail}</p></div><span className="admin-status">{record.status.toLowerCase().replaceAll("_", " ")}</span></article>
              ))}
            </div>
          )}
        </section>
      </section>
    </main>
  );
}
