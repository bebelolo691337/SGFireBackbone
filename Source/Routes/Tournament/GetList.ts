import { Router } from "express";
import { GetTournamentList } from "../../Backbone/Logic/TournamentList";

const App = Router();

/**
 * Reconstrói body caso Unity mande x-www-form-urlencoded
 * e seu parser não pegue direito.
 */
function parseFromRaw(req: any) {
  const body: any = (req.body ?? {}) as any;

  if (typeof req.rawBody === "string" && req.rawBody.length > 0) {
    const params = new URLSearchParams(req.rawBody);
    for (const [k, v] of params.entries()) {
      // não sobrescreve se já veio no body
      if (body[k] == null) body[k] = v;
    }
  }

  return body;
}

/** garante defaults pra não quebrar o client */
function ensureDefaults(body: any) {
  const now = Date.now();

  if (!body.sinceDate) body.sinceDate = new Date(now - 30 * 24 * 60 * 60 * 1000).toISOString();
  if (!body.untilDate) body.untilDate = new Date(now + 30 * 24 * 60 * 60 * 1000).toISOString();

  if (body.maxResults == null) body.maxResults = 50;
  if (body.page == null) body.page = 0;
}

/** extrai token de todos lugares possíveis */
function getToken(req: any, body: any) {
  const auth = String(req.headers["authorization"] ?? "");
  const bearer = auth.toLowerCase().startsWith("bearer ") ? auth.slice(7).trim() : "";

  return (
    body.accessToken ||
    body.access_token ||
    req.headers["access_token"] ||
    req.headers["access-token"] ||
    bearer ||
    ""
  );
}

/** resposta segura no formato que o jogo espera */
function safeTournamentList(result: any, fallbackPage: number, fallbackMax: number) {
  return {
    pagination: {
      currentPage: result?.pagination?.currentPage ?? fallbackPage,
      maxResults: result?.pagination?.maxResults ?? fallbackMax,
      totalResultCount: result?.pagination?.totalResultCount ?? (Array.isArray(result?.tournaments) ? result.tournaments.length : 0),
    },
    tournaments: Array.isArray(result?.tournaments) ? result.tournaments : [],
  };
}

async function handler(req: any, res: any) {
  try {
    const body = parseFromRaw(req);
    ensureDefaults(body);

    const maxResults = Math.max(1, Math.min(200, Number(body.maxResults ?? 50)));
    const page = Math.max(0, Number(body.page ?? 0));
    const token = getToken(req, body);

    // (opcional) log útil
    console.log("[GetList]", {
      page,
      maxResults,
      sinceDate: body.sinceDate,
      untilDate: body.untilDate,
      hasToken: Boolean(token),
    });

    const result = await GetTournamentList(maxResults, page, token);
    const safe = safeTournamentList(result, page, maxResults);

    return res.status(200).json(safe);
  } catch (err: any) {
    console.error("[GetList ERROR]", err?.message || err);

    // nunca deixa o client cair
    return res.status(200).json({
      pagination: {
        currentPage: 0,
        maxResults: 0,
        totalResultCount: 0,
      },
      tournaments: [],
    });
  }
}

// ✅ rotas reais (o mount DefaultAPI vai colocar /api/v1 na frente)
App.post("/tournamentGetList", handler);

// ✅ alias explícito pro 0.56 (vai ficar /api/v1/api/v2/... se você montar errado)
// então só use isso SE você NÃO estiver montando /api/v2 no index.
// se você já faz App.use("/api/v2", Module.App), então essa linha aqui DEVE SER "/tournamentGetList" apenas.
// Eu deixei como /tournamentGetList e você monta o /api/v2 no index (melhor).
App.post("/tournamentGetList", handler);

export default { App, DefaultAPI: "/api/v1" };