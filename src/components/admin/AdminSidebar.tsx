"use client";

import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import type { PermissionCode } from "@/server/auth/permissions";

const groups = [
  {
    label: "Business",
    items: [
      ["Overview", "/admin"],
      ["Analytics & Reports", "/admin/analytics"],
      ["Sales Performance", "/admin/sales-performance"],
    ],
  },
  {
    label: "Commerce",
    items: [
      ["Orders", "/admin/orders"],
      ["Products", "/admin/products"],
      ["Categories & Brands", "/admin/categories"],
      ["Inventory", "/admin/inventory"],
      ["Customers", "/admin/customers"],
      ["Payments", "/admin/payments"],
      ["Deliveries", "/admin/deliveries"],
      ["Returns & Refunds", "/admin/returns"],
    ],
  },
  {
    label: "Operations",
    items: [
      ["Staff & Roles", "/admin/staff"],
      ["Suppliers", "/admin/suppliers"],
      ["Purchasing", "/admin/purchase-orders"],
      ["Expenses", "/admin/expenses"],
      ["Customer Support", "/admin/support"],
      ["Repair Requests", "/admin/repairs"],
    ],
  },
  {
    label: "Marketing",
    items: [
      ["Promotions", "/admin/marketing"],
      ["Coupons", "/admin/coupons"],
      ["Campaigns", "/admin/campaigns"],
      ["Reviews", "/admin/reviews"],
    ],
  },
  {
    label: "System",
    items: [
      ["Notifications", "/admin/notifications"],
      ["Activity & Audit Logs", "/admin/audit"],
      ["Business Settings", "/admin/settings"],
      ["Payment Settings", "/admin/payment-settings"],
      ["Delivery Settings", "/admin/delivery-settings"],
      ["WhatsApp Settings", "/admin/whatsapp-settings"],
    ],
  },
];

const permissionByPath: Record<string, PermissionCode> = {
  "/admin": "dashboard:read",
  "/admin/analytics": "analytics:read",
  "/admin/sales-performance": "analytics:read",
  "/admin/orders": "orders:read",
  "/admin/products": "products:read",
  "/admin/categories": "products:read",
  "/admin/inventory": "inventory:read",
  "/admin/customers": "customers:read",
  "/admin/payments": "payments:read",
  "/admin/deliveries": "deliveries:write",
  "/admin/returns": "refunds:write",
  "/admin/staff": "staff:read",
  "/admin/suppliers": "inventory:write",
  "/admin/purchase-orders": "inventory:write",
  "/admin/expenses": "finance:read",
  "/admin/support": "customers:read",
  "/admin/repairs": "customers:read",
  "/admin/marketing": "marketing:write",
  "/admin/coupons": "marketing:write",
  "/admin/campaigns": "marketing:write",
  "/admin/reviews": "products:read",
  "/admin/notifications": "settings:read",
  "/admin/audit": "settings:read",
  "/admin/settings": "settings:read",
  "/admin/payment-settings": "settings:read",
  "/admin/delivery-settings": "settings:read",
  "/admin/whatsapp-settings": "settings:read",
};

export function AdminSidebar({
  signedInName,
  permissions,
}: {
  signedInName?: string;
  permissions: readonly string[];
}) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const grantedPermissions = new Set(permissions);

  return (
    <>
      <button
        type="button"
        className="admin-mobile-menu"
        onClick={() => setMobileOpen((open) => !open)}
        aria-expanded={mobileOpen}
      >
        {mobileOpen ? "Close menu" : "Menu"}
      </button>
      <aside className={`admin-sidebar enterprise-admin-sidebar ${collapsed ? "collapsed" : ""} ${mobileOpen ? "mobile-open" : ""}`}>
        <div className="admin-sidebar-top">
          <Link className="admin-brand" href="/admin">
            <span>MAYDO</span>
            <small>ADMINISTRATION</small>
          </Link>
          <button
            type="button"
            className="admin-collapse-button"
            onClick={() => setCollapsed((value) => !value)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? "»" : "«"}
          </button>
        </div>
        <nav aria-label="Administration">
          {groups.map((group) => {
            const availableItems = group.items.filter(([, href]) => {
              const permission = permissionByPath[href];
              return permission ? grantedPermissions.has(permission) : false;
            });
            return availableItems.length > 0 ? (
              <div className="admin-nav-group" key={group.label}>
                <p>{group.label}</p>
                {availableItems.map(([label, href]) => (
                  <Link
                    href={href}
                    key={href}
                    title={collapsed ? label : undefined}
                    className={pathname === href || (href !== "/admin" && pathname.startsWith(href)) ? "admin-nav-active" : undefined}
                    onClick={() => setMobileOpen(false)}
                  >
                    <span className="admin-nav-icon" aria-hidden="true">
                      {label.charAt(0)}
                    </span>
                    <span className="admin-nav-label">{label}</span>
                  </Link>
                ))}
              </div>
            ) : null;
          })}
        </nav>
        <div className="admin-sidebar-footer">
          <ThemeToggle />
          {signedInName ? (
            <p className="admin-sidebar-note">
              Signed in as <strong>{signedInName}</strong>
            </p>
          ) : null}
        </div>
      </aside>
    </>
  );
}
