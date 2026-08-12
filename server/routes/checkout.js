import { Router } from "express";
import crypto from "crypto";
import { trackPageView } from "../db.js";
import { createCheckoutSession, planConfig, getStripe } from "../stripe.js";
import {
  newOrderUid,
  newDownloadToken,
  downloadExpiryDate,
  fulfillPaidOrder,
  planDisplayName,
  orderDownloadUrl,
} from "../delivery.js";
import { productFileExists } from "../products.js";
import { createOrder, getOrderBySessionId, trackCheckoutEvent } from "../db.js";
import { safeError } from "../security.js";

const router = Router();

function clientIp(req) {
  return (
    req.headers["x-forwarded-for"]?.toString().split(",")[0]?.trim() ||
    req.socket.remoteAddress ||
    ""
  );
}

function buildOrderStatus(order, baseUrl) {
  const paid = order.status === "paid";
  return {
    status: order.status,
    email: order.email,
    plan: order.plan,
    planName: planDisplayName(order.plan),
    orderUid: order.order_uid,
    paid,
    downloadUrl: orderDownloadUrl(order, baseUrl),
    downloadReady: paid && productFileExists(order.plan),
  };
}

router.post("/track", (req, res) => {
  const { path: pagePath, referrer } = req.body || {};
  if (!pagePath) return res.status(400).json({ error: "path required" });
  const ipHash = crypto
    .createHash("sha256")
    .update(clientIp(req) + (process.env.SESSION_SECRET || "salt"))
    .digest("hex")
    .slice(0, 16);
  trackPageView({
    path: pagePath,
    referrer,
    userAgent: req.headers["user-agent"],
    ipHash,
  });
  res.json({ ok: true });
});

router.post("/checkout", async (req, res) => {
  try {
    const { plan, email, name } = req.body || {};
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: "Gültige E-Mail erforderlich." });
    }

    const normalizedPlan = plan === "premium" ? "premium" : "essentiell";
    const cfg = planConfig(normalizedPlan);
    const baseUrl = process.env.BASE_URL || `${req.protocol}://${req.get("host")}`;
    const orderUid = newOrderUid();

    if (!getStripe()) {
      return res.status(503).json({ error: "Pagamento indisponível no momento." });
    }

    const session = await createCheckoutSession({
      plan: normalizedPlan,
      email: email.trim().toLowerCase(),
      customerName: (name || "").trim(),
      successUrl: `${baseUrl}/success.html?session_id={CHECKOUT_SESSION_ID}`,
      cancelUrl: `${baseUrl}/kasse.html?plan=${normalizedPlan}&cancelled=1`,
      orderUid,
    });

    createOrder({
      order_uid: orderUid,
      email: email.trim().toLowerCase(),
      customer_name: (name || "").trim() || null,
      plan: normalizedPlan,
      amount_cents: cfg.amountCents,
      currency: "eur",
      status: "pending",
      stripe_session_id: session.id,
      download_token: newDownloadToken(),
      download_expires_at: downloadExpiryDate(),
    });

    trackCheckoutEvent("checkout_created", normalizedPlan, email, {
      order_uid: orderUid,
      session_id: session.id,
    });

    res.json({ url: session.url, sessionId: session.id });
  } catch (err) {
    console.error("checkout error:", err.message);
    res.status(500).json({ error: safeError(err, "Não foi possível iniciar o pagamento.") });
  }
});

router.get("/order/status", async (req, res) => {
  try {
    const { session_id: sessionId } = req.query;
    if (!sessionId) return res.status(400).json({ error: "session_id required" });

    const baseUrl = process.env.BASE_URL || `${req.protocol}://${req.get("host")}`;
    let order = getOrderBySessionId(String(sessionId));
    const stripe = getStripe();

    if (stripe) {
      try {
        const session = await stripe.checkout.sessions.retrieve(String(sessionId));
        if (session.payment_status === "paid") {
          if (!order) {
            return res.status(404).json({ error: "Bestellung nicht gefunden." });
          }
          if (order.status !== "paid") {
            order = await fulfillPaidOrder(session, baseUrl);
          }
          return res.json(buildOrderStatus(order, baseUrl));
        }
      } catch (stripeErr) {
        if (!order) {
          return res.status(404).json({
            error: "Ungültige Sitzung oder Bestellung nicht gefunden.",
          });
        }
      }
    }

    if (!order) {
      return res.status(404).json({ error: "Bestellung nicht gefunden." });
    }

    res.json(buildOrderStatus(order, baseUrl));
  } catch (err) {
    console.error("order/status error:", err.message);
    res.status(500).json({ error: err.message || "Status konnte nicht geladen werden." });
  }
});

export default router;
