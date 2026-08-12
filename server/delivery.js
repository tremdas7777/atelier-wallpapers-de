import crypto from "crypto";
import { v4 as uuidv4 } from "uuid";
import {
  createOrder,
  getOrderBySessionId,
  getOrderByUid,
  markOrderPaid,
  trackCheckoutEvent,
} from "./db.js";
import { productFileExists } from "./products.js";

const DOWNLOAD_DAYS = 7;

export function newOrderUid() {
  return "AW-" + uuidv4().split("-")[0].toUpperCase();
}

export function newDownloadToken() {
  return crypto.randomBytes(32).toString("hex");
}

export function downloadExpiryDate() {
  const d = new Date();
  d.setDate(d.getDate() + DOWNLOAD_DAYS);
  return d.toISOString();
}

export function createPendingOrder({ email, customerName, plan, amountCents, sessionId }) {
  const orderUid = newOrderUid();
  const token = newDownloadToken();
  createOrder({
    order_uid: orderUid,
    email,
    customer_name: customerName || null,
    plan,
    amount_cents: amountCents,
    currency: "eur",
    status: "pending",
    stripe_session_id: sessionId,
    download_token: token,
    download_expires_at: downloadExpiryDate(),
  });
  trackCheckoutEvent("checkout_started", plan, email, { order_uid: orderUid });
  return orderUid;
}

export async function fulfillPaidOrder(session, baseUrl) {
  let order = getOrderBySessionId(session.id);
  if (!order && session.metadata?.order_uid) {
    order = getOrderByUid(session.metadata.order_uid);
  }
  if (!order) {
    throw new Error("Bestellung nicht gefunden: " + session.id);
  }
  if (order.status === "paid") return order;

  markOrderPaid(order.id, session.payment_intent || "");
  order = getOrderBySessionId(session.id);

  if (!productFileExists(order.plan)) {
    trackCheckoutEvent("delivery_missing_file", order.plan, order.email, {
      order_uid: order.order_uid,
    });
    throw new Error("Produktdatei fehlt für Plan: " + order.plan);
  }

  trackCheckoutEvent("download_ready", order.plan, order.email, {
    order_uid: order.order_uid,
    download_url: `${baseUrl}/api/download/${order.download_token}`,
  });

  return order;
}

export function isTokenValid(order) {
  if (!order || order.status !== "paid") return false;
  if (!order.download_expires_at) return true;
  return new Date(order.download_expires_at) > new Date();
}

export function planDisplayName(plan) {
  return plan === "premium" ? "Premium-Kollektion" : "Essenzielle Kollektion";
}

export function orderDownloadUrl(order, baseUrl) {
  if (!order?.download_token || order.status !== "paid") return null;
  return `${baseUrl}/api/download/${order.download_token}`;
}
