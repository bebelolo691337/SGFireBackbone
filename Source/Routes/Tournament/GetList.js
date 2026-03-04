"use strict";

const { Router } = require("express");
const j = require("joi");

// mantém esses imports (se os caminhos existirem no seu bin)
const { ValidateBody, ValidateHeaders } = require("../../Modules/Middleware");
const { GetTournamentList } = require("../../Backbone/Logic/TournamentList");

// =========================
// FixBody (embutido)
// =========================
function tryFixBody(req) {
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

  // 3) keys sem aspas -> "key":
  s = s.replace(/([{,]\s*)([A-Za-z_][A-Za-z0-9_]*)\s*:/g, '$1"$2":');

  // 4) valores sem aspas => "valor" (exceto bool/null/número)
  s = s.replace(/:\s*([A-Za-z_][A-Za-z0-9_-]*)\s*([,}])/g, (m, v, end) => {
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

function FixBodyMiddleware(req, _res, next) {
  try {
    const fixed = tryFixBody(req);
    if (fixed && typeof fixed === "object") req.body = fixed;
  } catch (e) {
    console.error("[FixBodyMiddleware] error:", e);
  }
  return next();
}

// =========================
// Route
// =========================
const App = Router();

const TournamentListHeadersSchema = j
  .object({
    backbone_app_id: j.string().required(),
    "x-unity-version": j.string().required(),
    access_token: j.string().required(),
  })
  .unknown(true);

const GetListBodySchema = j
  .object({
    sinceDate: j.string().required(),
    untilDate: j.string().required(),
    maxResults: j.number().required(),
    page: j.number().required(),
    accessToken: j.string().required(),
  })
  .unknown(true);

App.post(
  "/tournamentGetList",
  ValidateHeaders(TournamentListHeadersSchema),
  FixBodyMiddleware, // <<< tem que vir ANTES do ValidateBody
  ValidateBody(GetListBodySchema),
  async (req, res) => {
    try {
      const data = await GetTournamentList(req.body.maxResults, req.body.page, req.body.accessToken);
      return res.status(200).json(data);
    } catch (err) {
      console.error("[GetList] error:", err);
      return res.status(500).json({ message: "Server error" });
    }
  }
);

exports.default = { App, DefaultAPI: "/api/v1" };