import type { Request, Response, NextFunction } from "express";

function tryFixBody(req: any) {
  // Já veio OK
  if (req.body && typeof req.body === "object") return req.body;

  let raw = req.rawBody;

  // Alguns setups não colocam rawBody: tenta pegar do body se veio como string
  if ((!raw || typeof raw !== "string") && typeof req.body === "string") {
    raw = req.body;
  }

  if (!raw || typeof raw !== "string") return null;

  raw = raw.trim();
  if (!raw) return null;

  // 1) tentar parse direto
  try {
    return JSON.parse(raw);
  } catch {}

  // 2) limpar escapes comuns
  let s = raw
    .replace(/\\:/g, ":")
    .replace(/\\,/g, ",")
    .replace(/\\"/g, '"')
    .replace(/\\n/g, "")
    .replace(/\\r/g, "")
    .trim();

  // 3) keys sem aspas => "key":
  s = s.replace(/([{,]\s*)([A-Za-z_][A-Za-z0-9_]*)\s*:/g, '$1"$2":');

  // 4) valores sem aspas => "valor" (exceto bool/null/número)
  s = s.replace(/:\s*([A-Za-z_][A-Za-z0-9_-]*)\s*([,}])/g, (_m, v, end) => {
    const lower = String(v).toLowerCase();
    if (lower === "true" || lower === "false" || lower === "null") return `:${v}${end}`;
    if (/^-?\d+(\.\d+)?$/.test(v)) return `:${v}${end}`;
    return `:"${v}"${end}`;
  });

  // 5) parse final
  try {
    return JSON.parse(s);
  } catch {
    return null;
  }
}

export default function FixBodyMiddleware(req: Request, _res: Response, next: NextFunction) {
  try {
    const fixed = tryFixBody(req as any);
    if (fixed && typeof fixed === "object") {
      (req as any).body = fixed;
    }
  } catch (e) {
    console.error("[FixBodyMiddleware] error:", e);
  }
  return next();
}

export { tryFixBody };