/** Bloqueia caminhos sensíveis e aplica headers de segurança. */

const BLOCKED_PREFIXES = [
  "/data",
  "/server",
  "/node_modules",
  "/scripts",
  "/products",
  "/.env",
  "/.git",
];

const BLOCKED_EXACT = [
  "/package.json",
  "/package-lock.json",
  "/.env.example",
];

export function securityMiddleware(req, res, next) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "interest-cohort=()");
  res.removeHeader("X-Powered-By");

  const p = req.path.toLowerCase();

  if (BLOCKED_EXACT.includes(p)) {
    return res.status(404).end();
  }

  for (const prefix of BLOCKED_PREFIXES) {
    if (p === prefix || p.startsWith(prefix + "/")) {
      return res.status(404).end();
    }
  }

  if (p.includes("..")) {
    return res.status(400).end();
  }

  next();
}

const loginAttempts = new Map();
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;

export function loginRateLimit(req, res, next) {
  const ip =
    req.headers["x-forwarded-for"]?.toString().split(",")[0]?.trim() ||
    req.socket.remoteAddress ||
    "unknown";
  const now = Date.now();
  const entry = loginAttempts.get(ip) || { count: 0, reset: now + WINDOW_MS };

  if (now > entry.reset) {
    entry.count = 0;
    entry.reset = now + WINDOW_MS;
  }

  if (entry.count >= MAX_ATTEMPTS) {
    return res.status(429).json({ error: "Muitas tentativas. Aguarde alguns minutos." });
  }

  entry.count += 1;
  loginAttempts.set(ip, entry);
  req._loginAttempt = entry;
  next();
}

export function clearLoginAttempt(req) {
  const ip =
    req.headers["x-forwarded-for"]?.toString().split(",")[0]?.trim() ||
    req.socket.remoteAddress ||
    "unknown";
  loginAttempts.delete(ip);
}

export function safeError(err, fallback = "Erro interno.") {
  if (process.env.NODE_ENV === "production") return fallback;
  return err?.message || fallback;
}
