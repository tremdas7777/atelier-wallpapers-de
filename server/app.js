import "dotenv/config";
import express from "express";
import session from "express-session";
import path from "path";
import crypto from "crypto";
import { fileURLToPath } from "url";
import checkoutRoutes from "./routes/checkout.js";
import adminRoutes from "./routes/admin.js";
import downloadRoutes from "./routes/download.js";
import { constructWebhookEvent } from "./stripe.js";
import { fulfillPaidOrder } from "./delivery.js";
import {
  trackCheckoutEvent,
  ensureAdminPassword,
  ensureDemoOrders,
  trackPageView,
} from "./db.js";
import { securityMiddleware, safeError } from "./security.js";
import { ensureProductDirs } from "./products.js";

ensureProductDirs();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");
const PORT = Number(process.env.PORT) || 3000;

if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32) {
  console.warn(
    "AVISO: defina SESSION_SECRET com pelo menos 32 caracteres no .env"
  );
}

ensureAdminPassword();
ensureDemoOrders();

const app = express();
app.disable("x-powered-by");

app.use(securityMiddleware);

app.use(
  session({
    name: "atelier_admin",
    secret: process.env.SESSION_SECRET || crypto.randomBytes(32).toString("hex"),
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: "strict",
      secure: process.env.NODE_ENV === "production",
      maxAge: 24 * 60 * 60 * 1000,
    },
  })
);

app.post(
  "/api/stripe/webhook",
  express.raw({ type: "application/json" }),
  async (req, res) => {
    const signature = req.headers["stripe-signature"];
    const baseUrl = process.env.BASE_URL || `http://localhost:${PORT}`;

    try {
      const event = constructWebhookEvent(req.body, signature);

      if (event.type === "checkout.session.completed") {
        const session = event.data.object;
        if (session.payment_status === "paid") {
          await fulfillPaidOrder(session, baseUrl);
          trackCheckoutEvent(
            "webhook_paid",
            session.metadata?.plan,
            session.customer_details?.email || session.customer_email,
            { session_id: session.id }
          );
        }
      }

      res.json({ received: true });
    } catch (err) {
      console.error("Webhook error:", err.message);
      res.status(400).send(safeError(err, "Webhook rejected."));
    }
  }
);

app.use(express.json({ limit: "512kb" }));

app.use((req, res, next) => {
  if (
    req.method === "GET" &&
    !req.path.startsWith("/api") &&
    !req.path.startsWith("/admin") &&
    !req.path.includes(".")
  ) {
    const ipHash = crypto
      .createHash("sha256")
      .update(
        (req.headers["x-forwarded-for"] || req.socket.remoteAddress || "") +
          (process.env.SESSION_SECRET || "")
      )
      .digest("hex")
      .slice(0, 16);
    trackPageView({
      path: req.path,
      referrer: req.headers.referer || null,
      userAgent: req.headers["user-agent"],
      ipHash,
    });
  }
  next();
});

app.use("/api", checkoutRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/download", downloadRoutes);

app.use("/admin", express.static(path.join(ROOT, "admin")));
app.use(express.static(ROOT));

app.listen(PORT, () => {
  console.log(`Site  → http://localhost:${PORT}`);
  console.log(`Admin → http://localhost:${PORT}/admin/`);
  console.log(
    `Demo  → http://localhost:${PORT}/success.html?session_id=cs_demo_paid`
  );
});
