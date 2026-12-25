import type { OrderStatus } from "@/generated/prisma/client";

const allowedTransitions: Record<OrderStatus, readonly OrderStatus[]> = {
  PENDING: ["PENDING_PAYMENT", "AWAITING_PAYMENT", "PAYMENT_VERIFICATION", "CONFIRMED", "CANCELLED"],
  PENDING_PAYMENT: ["AWAITING_PAYMENT", "PAYMENT_VERIFICATION", "CONFIRMED", "CANCELLED"],
  AWAITING_PAYMENT: ["PAYMENT_VERIFICATION", "CONFIRMED", "CANCELLED"],
  PAYMENT_VERIFICATION: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PROCESSING", "PACKED", "READY_FOR_DISPATCH", "CANCELLED"],
  PROCESSING: ["PACKED", "READY_FOR_DISPATCH", "CANCELLED"],
  PACKED: ["READY_FOR_DISPATCH", "DISPATCHED", "CANCELLED"],
  READY_FOR_DISPATCH: ["DISPATCHED", "OUT_FOR_DELIVERY", "CANCELLED"],
  DISPATCHED: ["OUT_FOR_DELIVERY", "DELIVERED", "FAILED_DELIVERY"],
  OUT_FOR_DELIVERY: ["DELIVERED", "FAILED_DELIVERY"],
  DELIVERED: [],
  FAILED_DELIVERY: ["DISPATCHED", "OUT_FOR_DELIVERY", "CANCELLED"],
  PARTIALLY_FULFILLED: ["FULFILLED", "CANCELLED"],
  FULFILLED: [],
  CANCELLED: [],
  RETURN_REQUESTED: [],
  RETURNED: [],
  REFUNDED: [],
};

export function canTransitionOrderStatus(current: OrderStatus, next: OrderStatus) {
  return current === next || allowedTransitions[current].includes(next);
}

export type ReturnItemQuantity = {
  orderItemId: string;
  quantity: number;
};

export function aggregateReturnQuantities(items: readonly ReturnItemQuantity[]) {
  const quantities = new Map<string, number>();
  for (const item of items) {
    quantities.set(item.orderItemId, (quantities.get(item.orderItemId) ?? 0) + item.quantity);
  }
  return quantities;
}

export function validateReturnQuantities(
  requested: ReadonlyMap<string, number>,
  purchased: ReadonlyMap<string, number>,
  alreadyRequested: ReadonlyMap<string, number>,
): "item-not-in-order" | "quantity-exceeded" | null {
  for (const [orderItemId, quantity] of requested) {
    const purchasedQuantity = purchased.get(orderItemId);
    if (purchasedQuantity === undefined) return "item-not-in-order";
    if (quantity + (alreadyRequested.get(orderItemId) ?? 0) > purchasedQuantity) {
      return "quantity-exceeded";
    }
  }
  return null;
}
