import fs from "fs";
import path from "path";
import { getSetting, ROOT } from "./db.js";

export const PRODUCT_CATALOG = {
  essentiell: {
    dir: "products/essentiell",
    filename: "Atelier-Essential.zip",
    settingKey: "product_essential_file",
    label: "Essencial",
  },
  premium: {
    dir: "products/premium",
    filename: "Atelier-Premium.zip",
    settingKey: "product_premium_file",
    label: "Premium",
  },
};

export function resolveProductFile(plan) {
  const key =
    plan === "premium" ? "product_premium_file" : "product_essential_file";
  const rel = getSetting(key);
  return path.isAbsolute(rel) ? rel : path.join(ROOT, rel);
}

export function productFileExists(plan) {
  return fs.existsSync(resolveProductFile(plan));
}

export function formatBytes(bytes) {
  if (!bytes) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  let n = bytes;
  let i = 0;
  while (n >= 1024 && i < units.length - 1) {
    n /= 1024;
    i += 1;
  }
  return `${n.toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

export function getProductInfo(plan) {
  const cfg = PRODUCT_CATALOG[plan];
  if (!cfg) return null;
  const file = resolveProductFile(plan);
  if (!fs.existsSync(file)) {
    return {
      plan,
      label: cfg.label,
      exists: false,
      path: cfg.settingKey,
    };
  }
  const stat = fs.statSync(file);
  return {
    plan,
    label: cfg.label,
    exists: true,
    filename: path.basename(file),
    sizeBytes: stat.size,
    sizeHuman: formatBytes(stat.size),
    updatedAt: stat.mtime.toISOString(),
    relativePath: getSetting(cfg.settingKey),
  };
}

export function listProductsInfo() {
  return Object.keys(PRODUCT_CATALOG).map(getProductInfo);
}

export function ensureProductDirs() {
  for (const cfg of Object.values(PRODUCT_CATALOG)) {
    fs.mkdirSync(path.join(ROOT, cfg.dir), { recursive: true });
  }
}

export function absoluteProductPath(plan) {
  const cfg = PRODUCT_CATALOG[plan];
  return path.join(ROOT, cfg.dir, cfg.filename);
}
