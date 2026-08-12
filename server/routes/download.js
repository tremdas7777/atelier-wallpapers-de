import { Router } from "express";
import path from "path";
import fs from "fs";
import { getOrderByToken } from "../db.js";
import { isTokenValid } from "../delivery.js";
import { resolveProductFile } from "../products.js";

const router = Router();

router.get("/:token", (req, res) => {
  const order = getOrderByToken(req.params.token);
  if (!isTokenValid(order)) {
    return res.status(403).send(`
      <!DOCTYPE html><html lang="de"><body style="font-family:sans-serif;background:#111;color:#fff;padding:40px;text-align:center">
      <h1>Link ungültig oder abgelaufen</h1>
      <p>Bitte kontaktiere <a href="mailto:kontakt@atelierwallpapers.de" style="color:#c9a962">kontakt@atelierwallpapers.de</a></p>
      </body></html>`);
  }

  const filePath = resolveProductFile(order.plan);
  if (!fs.existsSync(filePath)) {
    return res.status(503).send("Produktdatei vorübergehend nicht verfügbar.");
  }

  const filename = path.basename(filePath);
  res.download(filePath, filename, (err) => {
    if (err) console.error("download error:", err);
  });
});

export default router;
