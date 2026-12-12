"use client";

import type { ApiOrder } from "./api/types";
import { notify } from "./notifications";

const key = "freshcart:pending-checkout";
type Line = { productId: string; quantity: number };

function signature(items: Line[]) {
  return items.map(({ productId, quantity }) => `${productId}:${quantity}`).sort().join(",");
}

// The payment provider leaves the app. Keep only the account, time and
// product quantities in this tab, never the checkout URL or credentials.
export function rememberCheckout(userId: string, items: Line[]) {
  try {
    sessionStorage.setItem(key, JSON.stringify({
      userId, started: Date.now(), items: signature(items),
    }));
  } catch {
    // Blocked storage must not prevent checkout.
  }
}

export function reportConfirmedPayment(userId: string, orders: ApiOrder[]) {
  try {
    const pending = JSON.parse(sessionStorage.getItem(key) ?? "null");
    if (!pending) return;
    if (pending.userId !== userId || Date.now() - pending.started > 3_600_000) {
      sessionStorage.removeItem(key);
      return;
    }

    // A return URL, an old paid order or an unpaid order proves no outcome.
    const confirmed = orders.some((order) =>
      order.paymentMethodType === "card" && order.isPaid === true &&
      Date.parse(order.createdAt) >= pending.started &&
      signature(order.cartItems.map((item) => ({
        productId: item.product._id, quantity: item.count ?? item.quantity ?? 1,
      }))) === pending.items,
    );
    if (confirmed) {
      sessionStorage.removeItem(key);
      notify.success("Payment successful.");
    }
  } catch {
    // Missing or unreadable return state cannot confirm a payment.
  }
}
