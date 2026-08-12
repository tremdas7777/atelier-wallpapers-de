import Database from "better-sqlite3";
import bcrypt from "bcryptjs";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");
const DATA_DIR = path.join(ROOT, "data");
const DB_PATH = path.join(DATA_DIR, "atelier.db");

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

export const db = new Database(DB_PATH);
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

db.exec(`
  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL DEFAULT ''
  );

  CREATE TABLE IF NOT EXISTS admin_users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_uid TEXT UNIQUE NOT NULL,
    email TEXT NOT NULL,
    customer_name TEXT,
    plan TEXT NOT NULL,
    amount_cents INTEGER NOT NULL,
    currency TEXT NOT NULL DEFAULT 'eur',
    status TEXT NOT NULL DEFAULT 'pending',
    stripe_session_id TEXT,
    stripe_payment_intent TEXT,
    download_token TEXT,
    download_expires_at TEXT,
    email_sent_at TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    paid_at TEXT
  );

  CREATE TABLE IF NOT EXISTS page_views (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    path TEXT NOT NULL,
    referrer TEXT,
    user_agent TEXT,
    ip_hash TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS checkout_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    event_type TEXT NOT NULL,
    plan TEXT,
    email TEXT,
    metadata TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
  CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at);
  CREATE INDEX IF NOT EXISTS idx_page_views_created ON page_views(created_at);
`);

const DEFAULT_SETTINGS = {
  stripe_publishable_key: "",
  stripe_secret_key: "",
  stripe_webhook_secret: "",
  product_essential_file: "products/essentiell/Atelier-Essential.zip",
  product_premium_file: "products/premium/Atelier-Premium.zip",
  essential_price_cents: "990",
  premium_price_cents: "1990",
  store_name: "Atelier Wallpapers",
  support_email: "kontakt@atelierwallpapers.de",
};

const insertSetting = db.prepare(
  "INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)"
);
for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
  insertSetting.run(key, value);
}

export function getSetting(key, fallback = "") {
  const row = db.prepare("SELECT value FROM settings WHERE key = ?").get(key);
  return row?.value ?? fallback;
}

export function setSetting(key, value) {
  db.prepare(
    "INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value"
  ).run(key, String(value ?? ""));
}

export function getAllSettings() {
  const rows = db.prepare("SELECT key, value FROM settings").all();
  return Object.fromEntries(rows.map((r) => [r.key, r.value]));
}

export function getPublicSettings() {
  return {
    essentialPriceCents: Number(getSetting("essential_price_cents", "990")),
    premiumPriceCents: Number(getSetting("premium_price_cents", "1990")),
    currency: "EUR",
  };
}

/** Hash bcrypt da senha do admin (definida na instalação). Override via ADMIN_PASSWORD no .env */
const ADMIN_PASSWORD_HASH =
  "$2b$12$YH7FeF0qySyYikf/84GTqOIJR3ZZhvFZB38A5RzlSLrHqzbv5uBTu";

/** Senha única do painel admin (hash bcrypt em settings). */
export function ensureAdminPassword() {
  const hash = process.env.ADMIN_PASSWORD
    ? bcrypt.hashSync(process.env.ADMIN_PASSWORD, 12)
    : ADMIN_PASSWORD_HASH;
  setSetting("admin_password_hash", hash);
}

export function verifyAdminPassword(password) {
  if (!password) return false;
  const hash = getSetting("admin_password_hash");
  if (!hash) return false;
  return bcrypt.compareSync(password, hash);
}

export function createOrder(data) {
  const stmt = db.prepare(`
    INSERT INTO orders (
      order_uid, email, customer_name, plan, amount_cents, currency,
      status, stripe_session_id, download_token, download_expires_at
    ) VALUES (
      @order_uid, @email, @customer_name, @plan, @amount_cents, @currency,
      @status, @stripe_session_id, @download_token, @download_expires_at
    )
  `);
  return stmt.run(data);
}

export function getOrderBySessionId(sessionId) {
  return db
    .prepare("SELECT * FROM orders WHERE stripe_session_id = ?")
    .get(sessionId);
}

export function getOrderByToken(token) {
  return db
    .prepare("SELECT * FROM orders WHERE download_token = ?")
    .get(token);
}

export function getOrderByUid(uid) {
  return db.prepare("SELECT * FROM orders WHERE order_uid = ?").get(uid);
}

export function markOrderPaid(orderId, paymentIntent) {
  db.prepare(`
    UPDATE orders SET
      status = 'paid',
      stripe_payment_intent = ?,
      paid_at = datetime('now')
    WHERE id = ?
  `).run(paymentIntent, orderId);
}

/** Pedido demo pago — para visualizar a página de obrigado sem Stripe. */
export function ensureDemoOrders() {
  const demos = [
    {
      sessionId: "cs_demo_paid",
      orderUid: "AW-DEMO8F2A",
      email: "anna.mueller@web.de",
      customerName: "Anna Müller",
      plan: "essentiell",
      amountCents: 990,
      token: "demo" + "e".repeat(60),
    },
    {
      sessionId: "cs_demo_premium",
      orderUid: "AW-DEMOPREM",
      email: "anna.mueller@web.de",
      customerName: "Anna Müller",
      plan: "premium",
      amountCents: 1990,
      token: "demo" + "p".repeat(60),
    },
  ];

  const expiry = new Date();
  expiry.setDate(expiry.getDate() + 7);

  for (const d of demos) {
    if (getOrderBySessionId(d.sessionId)) continue;
    createOrder({
      order_uid: d.orderUid,
      email: d.email,
      customer_name: d.customerName,
      plan: d.plan,
      amount_cents: d.amountCents,
      currency: "eur",
      status: "pending",
      stripe_session_id: d.sessionId,
      download_token: d.token,
      download_expires_at: expiry.toISOString(),
    });
    const order = getOrderBySessionId(d.sessionId);
    if (order) markOrderPaid(order.id, "pi_demo_" + d.plan);
  }
}

export function listOrders(limit = 100, offset = 0) {
  return db
    .prepare(
      "SELECT * FROM orders ORDER BY created_at DESC LIMIT ? OFFSET ?"
    )
    .all(limit, offset);
}

export function countOrdersByStatus() {
  return db
    .prepare(
      "SELECT status, COUNT(*) as count FROM orders GROUP BY status"
    )
    .all();
}

export function getAnalytics(days = 30) {
  const revenue = db
    .prepare(
      `SELECT COALESCE(SUM(amount_cents), 0) as total
       FROM orders WHERE status = 'paid'
       AND created_at >= datetime('now', '-' || ? || ' days')`
    )
    .get(days);

  const ordersByDay = db
    .prepare(
      `SELECT date(created_at) as day, COUNT(*) as orders,
              SUM(CASE WHEN status = 'paid' THEN amount_cents ELSE 0 END) as revenue
       FROM orders
       WHERE created_at >= datetime('now', '-' || ? || ' days')
       GROUP BY date(created_at)
       ORDER BY day ASC`
    )
    .all(days);

  const viewsByDay = db
    .prepare(
      `SELECT date(created_at) as day, COUNT(*) as views
       FROM page_views
       WHERE created_at >= datetime('now', '-' || ? || ' days')
       GROUP BY date(created_at)
       ORDER BY day ASC`
    )
    .all(days);

  const planBreakdown = db
    .prepare(
      `SELECT plan, COUNT(*) as count, SUM(amount_cents) as revenue
       FROM orders WHERE status = 'paid'
       GROUP BY plan`
    )
    .all();

  return {
    revenueCents: revenue?.total ?? 0,
    ordersByDay,
    viewsByDay,
    planBreakdown,
  };
}

export function trackPageView({ path, referrer, userAgent, ipHash }) {
  db.prepare(
    "INSERT INTO page_views (path, referrer, user_agent, ip_hash) VALUES (?, ?, ?, ?)"
  ).run(path, referrer || null, userAgent || null, ipHash || null);
}

export function trackCheckoutEvent(eventType, plan, email, metadata = {}) {
  db.prepare(
    "INSERT INTO checkout_events (event_type, plan, email, metadata) VALUES (?, ?, ?, ?)"
  ).run(eventType, plan || null, email || null, JSON.stringify(metadata));
}

export function getLiveFeed(limit = 40) {
  const orders = db
    .prepare(
      `SELECT 'order' as type, order_uid as ref, email, plan, status, amount_cents, created_at
       FROM orders ORDER BY created_at DESC LIMIT ?`
    )
    .all(Math.floor(limit / 2));

  const views = db
    .prepare(
      `SELECT 'view' as type, path as ref, referrer, NULL as plan, NULL as status, NULL as amount_cents, created_at
       FROM page_views ORDER BY created_at DESC LIMIT ?`
    )
    .all(Math.floor(limit / 2));

  return [...orders, ...views]
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, limit);
}

export { ROOT, DATA_DIR };
