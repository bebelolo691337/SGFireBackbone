"use strict";

function tryFixBody(req) {
  if (req.body && typeof req.body === "object") return req.body;

  let raw = req.rawBody;

  if ((!raw || typeof raw !== "string") && typeof req.body === "string") {
    raw = req.body;
  }

  if (!raw || typeof raw !== "string") return null;

  raw = raw.trim();
  if (!raw) return null;

  try { return JSON.parse(raw); } catch {}

  let s = raw
    .replace(/\\:/g, ":")
    .replace(/\\,/g, ",")
    .replace(/\\"/g, '"')
    .replace(/\\n/g, "")
    .replace(/\\r/g, "")
    .trim();

  s = s.replace(/([{,]\s*)([A-Za-z_][A-Za-z0-9_]*)\s*:/g, '$1"$2":');

  s = s.replace(/:\s*([A-Za-z_][A-Za-z0-9_-]*)\s*([,}])/g, (m, v, end) => {
    const lower = String(v).toLowerCase();
    if (lower === "true" || lower === "false" || lower === "null") return `:${v}${end}`;
    if (/^-?\d+(\.\d+)?$/.test(v)) return `:${v}${end}`;
    return `:"${v}"${end}`;
  });

  try { return JSON.parse(s); } catch { return null; }
}

function FixBodyMiddleware(req, _res, next) {
  try {
    const fixed = tryFixBody(req);
    if (fixed && typeof fixed === "object") req.body = fixed;
  } catch (e) {
    console.error("[FixBodyMiddleware] error:", e);
  }
  return next();
}

module.exports = FixBodyMiddleware;
module.exports.tryFixBody = tryFixBody;