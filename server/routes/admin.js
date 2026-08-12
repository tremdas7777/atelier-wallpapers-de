import { Router } from "express";
import multer from "multer";
import fs from "fs";
import path from "path";
import {
  verifyAdminPassword,
  getAllSettings,
  setSetting,
  listOrders,
  getAnalytics,
  getLiveFeed,
  countOrdersByStatus,
  db,
  getSetting,
} from "../db.js";
import { getStripe } from "../stripe.js";
import { loginRateLimit, clearLoginAttempt } from "../security.js";
import {
  PRODUCT_CATALOG,
  listProductsInfo,
  ensureProductDirs,
  absoluteProductPath,
  productFileExists,
} from "../products.js";

ensureProductDirs();

const router = Router();

function requireAuth(req, res, next) {
  if (req.session?.adminAuth) return next();
  res.status(401).json({ error: "Não autenticado." });
}

router.post("/login", loginRateLimit, (req, res) => {
  const { password } = req.body || {};
  if (!verifyAdminPassword(password)) {
    return res.status(401).json({ error: "Senha incorreta." });
  }
  clearLoginAttempt(req);
  req.session.adminAuth = true;
  req.session.save((err) => {
    if (err) return res.status(500).json({ error: "Erro ao iniciar sessão." });
    res.json({ ok: true });
  });
});

router.post("/logout", (req, res) => {
  req.session.destroy(() => res.json({ ok: true }));
});

router.get("/me", (req, res) => {
  if (!req.session?.adminAuth) return res.status(401).json({ error: "Não autenticado." });
  res.json({ ok: true });
});

router.get("/dashboard", requireAuth, (_req, res) => {
  const statusCounts = countOrdersByStatus();
  const analytics = getAnalytics(30);
  const live = getLiveFeed(30);
  const today = db
    .prepare(
      `SELECT COUNT(*) as orders,
              SUM(CASE WHEN status='paid' THEN amount_cents ELSE 0 END) as revenue
       FROM orders WHERE date(created_at) = date('now')`
    )
    .get();
  const viewsToday = db
    .prepare(
      "SELECT COUNT(*) as c FROM page_views WHERE date(created_at) = date('now')"
    )
    .get();

  res.json({
    statusCounts,
    analytics,
    live,
    today: {
      orders: today?.orders ?? 0,
      revenueCents: today?.revenue ?? 0,
      views: viewsToday?.c ?? 0,
    },
    stripeConfigured: Boolean(getStripe()),
    products: {
      essentiell: productFileExists("essentiell"),
      premium: productFileExists("premium"),
    },
  });
});

router.get("/orders", requireAuth, (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 50, 200);
  const offset = Number(req.query.offset) || 0;
  const orders = listOrders(limit, offset).map(sanitizeOrder);
  res.json({ orders });
});

router.get("/analytics", requireAuth, (req, res) => {
  const days = Math.min(Number(req.query.days) || 30, 365);
  res.json(getAnalytics(days));
});

router.get("/live", requireAuth, (req, res) => {
  res.json({ feed: getLiveFeed(Number(req.query.limit) || 40) });
});

router.get("/products", requireAuth, (_req, res) => {
  res.json({ products: listProductsInfo() });
});

const upload = multer({
  storage: multer.diskStorage({
    destination(req, _file, cb) {
      const plan = req.body?.plan;
      const cfg = PRODUCT_CATALOG[plan];
      if (!cfg) return cb(new Error("Plano inválido."));
      const dir = path.dirname(absoluteProductPath(plan));
      fs.mkdirSync(dir, { recursive: true });
      cb(null, dir);
    },
    filename(req, _file, cb) {
      const cfg = PRODUCT_CATALOG[req.body?.plan];
      cb(null, cfg?.filename || "produto.zip");
    },
  }),
  limits: { fileSize: 2 * 1024 * 1024 * 1024 },
  fileFilter(_req, file, cb) {
    const name = (file.originalname || "").toLowerCase();
    if (!name.endsWith(".zip")) {
      return cb(new Error("Envie apenas arquivos .zip"));
    }
    cb(null, true);
  },
});

router.post(
  "/upload-product",
  requireAuth,
  (req, res, next) => {
    upload.single("file")(req, res, (err) => {
      if (err) {
        return res.status(400).json({
          error: err.message || "Falha no upload.",
        });
      }
      next();
    });
  },
  (req, res) => {
    const plan = req.body?.plan;
    if (!PRODUCT_CATALOG[plan]) {
      if (req.file?.path) fs.unlinkSync(req.file.path);
      return res.status(400).json({ error: "Plano inválido." });
    }
    if (!req.file) {
      return res.status(400).json({ error: "Nenhum arquivo enviado." });
    }

    const cfg = PRODUCT_CATALOG[plan];
    const relative = `${cfg.dir}/${cfg.filename}`;
    setSetting(cfg.settingKey, relative);

    res.json({
      ok: true,
      product: getProductInfoSafe(plan),
    });
  }
);

function getProductInfoSafe(plan) {
  const info = listProductsInfo().find((p) => p.plan === plan);
  return info || { plan, exists: false };
}

router.get("/settings", requireAuth, (_req, res) => {
  const settings = getAllSettings();
  res.json({
    settings: {
      stripe_publishable_key: maskSecret(settings.stripe_publishable_key, 7),
      stripe_secret_key: maskSecret(settings.stripe_secret_key),
      stripe_webhook_secret: maskSecret(settings.stripe_webhook_secret),
      essential_price_cents: settings.essential_price_cents,
      premium_price_cents: settings.premium_price_cents,
      store_name: settings.store_name,
      support_email: settings.support_email,
    },
  });
});

router.put("/settings", requireAuth, (req, res) => {
  const allowed = [
    "stripe_publishable_key",
    "stripe_secret_key",
    "stripe_webhook_secret",
    "essential_price_cents",
    "premium_price_cents",
    "store_name",
    "support_email",
  ];

  for (const key of allowed) {
    if (req.body[key] === undefined) continue;
    let value = String(req.body[key]).trim();
    if (value.includes("••••") || value === "********") continue;
    setSetting(key, value);
  }

  res.json({ ok: true });
});

function sanitizeOrder(order) {
  return {
    order_uid: order.order_uid,
    email: order.email,
    customer_name: order.customer_name,
    plan: order.plan,
    amount_cents: order.amount_cents,
    currency: order.currency,
    status: order.status,
    created_at: order.created_at,
    paid_at: order.paid_at,
  };
}

function maskSecret(value, visible = 4) {
  if (!value) return "";
  if (value.length <= visible * 2) return "••••••••";
  return value.slice(0, visible) + "••••" + value.slice(-visible);
}

export default router;
