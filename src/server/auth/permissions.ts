export const permissionDefinitions = [
  { code: "dashboard:read", description: "View the administration dashboard." },
  { code: "products:read", description: "View products and categories." },
  { code: "products:write", description: "Create and update products and categories." },
  { code: "inventory:read", description: "View inventory and stock movements." },
  { code: "inventory:write", description: "Adjust inventory and receive stock." },
  { code: "orders:read", description: "View customer orders." },
  { code: "orders:write", description: "Update order fulfilment." },
  { code: "customers:read", description: "View customer profiles." },
  { code: "payments:read", description: "View payment records." },
  { code: "payments:write", description: "Review and manage payment records." },
  { code: "refunds:write", description: "Initiate and manage refunds." },
  { code: "deliveries:write", description: "Manage delivery and tracking." },
  { code: "analytics:read", description: "View sales and performance analytics." },
  { code: "finance:read", description: "View finance and expense records." },
  { code: "finance:write", description: "Manage expenses and finance records." },
  { code: "marketing:write", description: "Manage coupons and promotions." },
  { code: "staff:read", description: "View staff and role assignments." },
  { code: "staff:write", description: "Manage staff and role assignments." },
  { code: "settings:read", description: "View store configuration." },
  { code: "settings:write", description: "Update store configuration." },
] as const;

export type PermissionCode = (typeof permissionDefinitions)[number]["code"];

const allPermissionCodes = permissionDefinitions.map(({ code }) => code);

export const roleDefinitions = [
  {
    code: "OWNER",
    name: "Owner",
    description: "Full access to the store administration system.",
    permissions: allPermissionCodes,
  },
  {
    code: "CATALOG_MANAGER",
    name: "Catalog manager",
    description: "Manage the product catalogue and promotions.",
    permissions: [
      "dashboard:read",
      "products:read",
      "products:write",
      "inventory:read",
      "marketing:write",
    ],
  },
  {
    code: "FULFILLMENT_MANAGER",
    name: "Fulfilment manager",
    description: "Manage inventory, order fulfilment, and delivery.",
    permissions: [
      "dashboard:read",
      "inventory:read",
      "inventory:write",
      "orders:read",
      "orders:write",
      "deliveries:write",
      "customers:read",
    ],
  },
  {
    code: "FINANCE_MANAGER",
    name: "Finance manager",
    description: "Review payments, refunds, finance, and analytics.",
    permissions: [
      "dashboard:read",
      "payments:read",
      "payments:write",
      "refunds:write",
      "finance:read",
      "finance:write",
      "analytics:read",
    ],
  },
  {
    code: "CUSTOMER_SUPPORT",
    name: "Customer support",
    description: "Review customer profiles and order status.",
    permissions: ["dashboard:read", "customers:read", "orders:read"],
  },
  {
    code: "ANALYST",
    name: "Analyst",
    description: "View dashboards and business analytics.",
    permissions: ["dashboard:read", "analytics:read"],
  },
] as const satisfies readonly {
  code: string;
  name: string;
  description: string;
  permissions: readonly PermissionCode[];
}[];
