import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getAuthorizationContext } from "@/server/auth/authorization";
import { getPrismaClient } from "@/server/db/prisma";
import { AdminSectionForms } from "@/components/admin/AdminSectionForms";
import type { AdminProductOption } from "@/components/admin/AdminSectionForms";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import type { PermissionCode } from "@/server/auth/permissions";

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
  campaigns: "Marketing campaigns",
  reviews: "Reviews and ratings",
  "sales-performance": "Sales performance",
  returns: "Returns & refunds",
  purchasing: "Purchasing",
  notifications: "Notifications",
  "payment-settings": "Payment settings",
  "delivery-settings": "Delivery settings",
  "whatsapp-settings": "WhatsApp settings",
  repairs: "Device repair requests",
  support: "Customer support",
  staff: "Staff and roles",
  audit: "Audit logs",
  settings: "Store settings",
};

const sectionPermissions: Record<string, PermissionCode> = {
  products: "products:read",
  categories: "products:read",
  orders: "orders:read",
  inventory: "inventory:read",
  customers: "customers:read",
  payments: "payments:read",
  deliveries: "deliveries:write",
  analytics: "analytics:read",
  expenses: "finance:read",
  suppliers: "inventory:write",
  "purchase-orders": "inventory:write",
  marketing: "marketing:write",
  coupons: "marketing:write",
  campaigns: "marketing:write",
  reviews: "products:read",
  "sales-performance": "analytics:read",
  returns: "refunds:write",
  purchasing: "inventory:write",
  notifications: "settings:read",
  "payment-settings": "settings:read",
  "delivery-settings": "settings:read",
  "whatsapp-settings": "settings:read",
  repairs: "customers:read",
  support: "customers:read",
  staff: "staff:read",
  audit: "settings:read",
  settings: "settings:read",
};

const formPermissions: Partial<Record<string, PermissionCode>> = {
  products: "products:write",
  expenses: "finance:write",
  inventory: "inventory:write",
  staff: "staff:write",
  settings: "settings:write",
  campaigns: "marketing:write",
  returns: "refunds:write",
};

export default async function AdminSectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  if (!sectionTitles[section]) notFound();

  const authorization = await getAuthorizationContext();
  if (!authorization) redirect("/account");
  if (!authorization.permissions.has(sectionPermissions[section])) notFound();

  const prisma = getPrismaClient();
  let records: Array<{ id: string; title: string; detail: string; status: string; href?: string }> = [];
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
      href: `/admin/orders/${order.id}`,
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
  } else if (section === "returns") {
    const returns = await prisma.returnRequest.findMany({
      include: { order: true, items: true },
      orderBy: { requestedAt: "desc" },
      take: 100,
    });
    records = returns.map((item) => ({
      id: item.id,
      title: `${item.reference} · ${item.order.number}`,
      detail: item.reason,
      status: item.status,
    }));
  } else if (section === "campaigns") {
    const campaigns = await prisma.campaign.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    records = campaigns.map((campaign) => ({
      id: campaign.id,
      title: campaign.name,
      detail: `${campaign.channel} · ${campaign.audience ?? "All customers"}`,
      status: campaign.status,
    }));
  } else if (section === "marketing") {
    const promotions = await prisma.promotion.findMany({
      include: { _count: { select: { products: true, categories: true, coupons: true } } },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    records = promotions.map((promotion) => ({
      id: promotion.id,
      title: promotion.name,
      detail: `${promotion.discountType.replaceAll("_", " ")} · ${promotion.discountValue.toFixed(2)} · ${promotion._count.products} products · ${promotion._count.coupons} coupons`,
      status: promotion.status,
    }));
  } else if (section === "coupons") {
    const coupons = await prisma.coupon.findMany({
      include: { promotion: true, _count: { select: { redemptions: true } } },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    records = coupons.map((coupon) => ({
      id: coupon.id,
      title: coupon.code,
      detail: `${coupon.promotion?.name ?? "No promotion"} · ${coupon._count.redemptions} redemptions`,
      status: coupon.isActive ? "ACTIVE" : "INACTIVE",
    }));
  } else if (section === "notifications") {
    const notifications = await prisma.notification.findMany({
      include: { user: { select: { name: true, email: true } } },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    records = notifications.map((notification) => ({
      id: notification.id,
      title: notification.subject ?? "MAYDO notification",
      detail: notification.user.email,
      status: notification.status,
    }));
  } else if (section === "reviews") {
    const reviews = await prisma.productReview.findMany({
      include: { product: true, customer: { include: { user: { select: { name: true } } } } },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    records = reviews.map((review) => ({
      id: review.id,
      title: `${review.rating}/5 · ${review.product.name}`,
      detail: review.body ?? "No written review",
      status: review.status,
    }));
  } else if (section === "analytics" || section === "sales-performance") {
    const from = new Date();
    from.setDate(from.getDate() - 29);
    from.setHours(0, 0, 0, 0);
    const [paidRevenue, paidOrderCount, deliveredOrderCount] = await Promise.all([
      prisma.payment.aggregate({
        where: { status: "SUCCEEDED", succeededAt: { gte: from } },
        _sum: { amount: true },
        _count: { id: true },
      }),
      prisma.order.count({
        where: { placedAt: { gte: from }, payments: { some: { status: "SUCCEEDED" } } },
      }),
      prisma.order.count({
        where: { placedAt: { gte: from }, status: { in: ["DELIVERED", "FULFILLED"] } },
      }),
    ]);
    if (section === "analytics") {
      records = [
        {
          id: "paid-revenue",
          title: "Collected payment revenue",
          detail: "Successful payments during the last 30 days",
          status: `KES ${Number(paidRevenue._sum.amount ?? 0).toLocaleString("en-KE", { maximumFractionDigits: 2 })}`,
        },
        {
          id: "paid-orders",
          title: "Paid orders",
          detail: "Orders with at least one successful payment during the last 30 days",
          status: paidOrderCount.toLocaleString("en-KE"),
        },
        {
          id: "successful-payments",
          title: "Successful transactions",
          detail: "Payment transactions during the last 30 days",
          status: paidRevenue._count.id.toLocaleString("en-KE"),
        },
        {
          id: "delivered-orders",
          title: "Delivered or fulfilled orders",
          detail: "Orders marked delivered or fulfilled during the last 30 days",
          status: deliveredOrderCount.toLocaleString("en-KE"),
        },
      ];
    } else {
      const productSales = await prisma.orderItem.groupBy({
        by: ["productNameSnapshot", "skuSnapshot"],
        where: {
          order: {
            is: {
              placedAt: { gte: from },
              payments: { some: { status: "SUCCEEDED" } },
            },
          },
        },
        _sum: { quantity: true },
        orderBy: { _sum: { quantity: "desc" } },
        take: 100,
      });
      records = productSales.map((item, index) => ({
        id: `${item.skuSnapshot}-${index}`,
        title: item.productNameSnapshot,
        detail: `SKU ${item.skuSnapshot} · units in paid orders during the last 30 days`,
        status: `${Number(item._sum.quantity ?? 0).toLocaleString("en-KE")} sold`,
      }));
    }
  } else if (section === "categories") {
    const categories = await prisma.category.findMany({
      include: { _count: { select: { products: true } } },
      orderBy: { name: "asc" },
      take: 100,
    });
    records = categories.map((category) => ({
      id: category.id,
      title: category.name,
      detail: `${category._count.products} product links`,
      status: category.isActive ? "ACTIVE" : "INACTIVE",
    }));
  } else if (section === "purchasing" || section === "suppliers") {
    if (section === "purchasing") {
      const purchaseOrders = await prisma.purchaseOrder.findMany({
        include: { supplier: true, items: true },
        orderBy: { createdAt: "desc" },
        take: 100,
      });
      records = purchaseOrders.map((purchase) => ({
        id: purchase.id,
        title: purchase.number,
        detail: `${purchase.supplier.name} · ${purchase.items.length} items`,
        status: purchase.status,
      }));
    } else {
      const suppliers = await prisma.supplier.findMany({
        include: { orders: true },
        orderBy: { name: "asc" },
        take: 100,
      });
      records = suppliers.map((supplier) => ({
        id: supplier.id,
        title: supplier.name,
        detail: `${supplier.phone ?? "No phone"} · ${supplier.email ?? "No email"}`,
        status: supplier.isActive ? "ACTIVE" : "INACTIVE",
      }));
    }
  } else if (
    section === "settings" ||
    section === "payment-settings" ||
    section === "delivery-settings" ||
    section === "whatsapp-settings"
  ) {
    const setting = await prisma.storeSetting.findUnique({
      where: { key: "store.business" },
      select: { key: true, updatedAt: true },
    });
    if (setting) {
      const titleBySection: Record<string, string> = {
        settings: "Business profile",
        "payment-settings": "Payment instructions",
        "delivery-settings": "Delivery information",
        "whatsapp-settings": "WhatsApp contact settings",
      };
      records = [{
        id: setting.key,
        title: titleBySection[section],
        detail: `Last saved ${setting.updatedAt.toLocaleString("en-KE")}`,
        status: "CONFIGURED",
      }];
    }
  } else if (section === "audit") {
    const events = await prisma.auditLog.findMany({
      include: { actor: { select: { name: true, email: true } } },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    records = events.map((event) => ({
      id: event.id,
      title: `${event.action} · ${event.entityType}`,
      detail: `${event.actor?.name ?? event.actorEmail ?? "System"} · ${event.entityId ?? "No record ID"}`,
      status: event.createdAt.toLocaleString("en-KE"),
    }));
  }

  return (
    <main className="admin-simple-shell">
      <AdminSidebar
        signedInName={authorization.name}
        permissions={[...authorization.permissions]}
      />
      <section className="admin-simple-main">
        <header className="admin-page-heading"><div><p className="admin-eyebrow">Administration</p><h1>{sectionTitles[section]}</h1></div><Link className="admin-store-link" href="/">View storefront</Link></header>
        {formPermissions[section] && authorization.permissions.has(formPermissions[section]) ? (
          <AdminSectionForms section={section} products={productOptions} />
        ) : null}
        <section className="admin-record-panel">
          {records.length === 0 ? (
            <p className="admin-empty-state">No persisted {sectionTitles[section].toLowerCase()} records are available yet.</p>
          ) : (
            <div className="admin-record-list">
              {records.map((record) => (
                <article key={record.id}>
                  <div>
                    {record.href
                      ? <Link href={record.href}><strong>{record.title}</strong></Link>
                      : <strong>{record.title}</strong>}
                    <p>{record.detail}</p>
                  </div>
                  <span className="admin-status">{record.status.toLowerCase().replaceAll("_", " ")}</span>
                </article>
              ))}
            </div>
          )}
        </section>
      </section>
    </main>
  );
}
