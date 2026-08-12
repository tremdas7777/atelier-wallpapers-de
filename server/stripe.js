import Stripe from "stripe";
import { getSetting } from "./db.js";

export function getStripe() {
  const secret = getSetting("stripe_secret_key");
  if (!secret) return null;
  return new Stripe(secret, { apiVersion: "2024-11-20.acacia" });
}

export function planConfig(plan) {
  const essential = Number(getSetting("essential_price_cents", "990"));
  const premium = Number(getSetting("premium_price_cents", "1990"));
  const store = getSetting("store_name", "Atelier Wallpapers");

  if (plan === "premium") {
    return {
      plan: "premium",
      amountCents: premium,
      name: "Premium-Kollektion",
      description:
        "Über 200 Wallpapers in 4K, Ultrawide, iPad, Sperrbildschirm und Bonus-Guide.",
    };
  }

  return {
    plan: "essentiell",
    amountCents: essential,
    name: "Essenzielle Kollektion",
    description:
      "100 Wallpapers in 4K für Laptop und Smartphone. Sofortiger Download.",
  };
}

export async function createCheckoutSession({
  plan,
  email,
  customerName,
  successUrl,
  cancelUrl,
  orderUid,
}) {
  const stripe = getStripe();
  if (!stripe) throw new Error("Stripe ist nicht konfiguriert.");

  const cfg = planConfig(plan);

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    customer_email: email,
    client_reference_id: orderUid,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "eur",
          unit_amount: cfg.amountCents,
          product_data: {
            name: cfg.name,
            description: cfg.description,
            metadata: { plan: cfg.plan },
          },
        },
      },
    ],
    metadata: {
      plan: cfg.plan,
      order_uid: orderUid,
      customer_name: customerName || "",
    },
    billing_address_collection: "never",
    phone_number_collection: { enabled: false },
    allow_promotion_codes: true,
    success_url: successUrl,
    cancel_url: cancelUrl,
    locale: "de",
  });

  return session;
}

export function constructWebhookEvent(rawBody, signature) {
  const stripe = getStripe();
  const secret = getSetting("stripe_webhook_secret");
  if (!stripe || !secret) throw new Error("Webhook nicht konfiguriert.");
  return stripe.webhooks.constructEvent(rawBody, signature, secret);
}
