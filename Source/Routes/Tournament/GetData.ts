import { Router, Request, Response } from "express";
import j from "joi";
import FixBodyMiddleware from "../../Handlers/FixBodyMiddleware";
import { ValidateBody, ValidateHeaders } from "../../Modules/Middleware";
import { TournamentGetData } from "../../Backbone/Logic/TournamentData";

const App = Router();

const TournamentDataSchema = j
  .object({
    backbone_app_id: j.string(),
    "backbone-app-id": j.string(),
    appid: j.string(),
    "x-backbone-app-id": j.string(),

    "x-unity-version": j.string(),
    unity: j.string(),

    access_token: j.string(),
    authorization: j.string(),
  })
  .unknown(true);

// ✅ aceita tournamentId number OU string numérica
const GetDataBodySchema = j
  .object({
    tournamentId: j.alternatives().try(j.number(), j.string()).required(),

    // o client manda 0/1
    getAllData: j.number().required().valid(0, 1),
    readyForNextMatch: j.number().required().valid(0, 1),

    accessToken: j.string().allow("").optional(),
  })
  .unknown(true);

App.post(
  "/tournamentGetData",
  ValidateHeaders(TournamentDataSchema),
  FixBodyMiddleware,
  ValidateBody(GetDataBodySchema),
  async (req: Request, res: Response) => {
    try {
      const tidRaw: any = (req.body as any).tournamentId;

      // ✅ converte pra number com segurança
      const tournamentId =
        typeof tidRaw === "number" ? tidRaw : Number(String(tidRaw).trim());

      if (!Number.isFinite(tournamentId) || tournamentId <= 0) {
        return res.status(400).json({
          error: "invalid_tournamentId",
          message: "tournamentId must be a valid number",
          got: tidRaw,
        });
      }

      const getAllData = Number((req.body as any).getAllData);
      const readyForNextMatch = Number((req.body as any).readyForNextMatch);
      const auth = String(((req as any).headers?.authorization as any) ?? "");
      const bearer = auth.toLowerCase().startsWith("bearer ") ? auth.slice(7).trim() : "";
      const accessToken = String(
        (req.body as any).accessToken ||
          ((req as any).headers?.access_token as any) ||
          ((req as any).headers?.["access-token"] as any) ||
          bearer ||
          ""
      );

      const data = await TournamentGetData(
        tournamentId,
        getAllData,
        readyForNextMatch,
        accessToken
      );

      // ✅ se vier undefined/null, devolve algo explícito pra não ficar “vazio”
      if (data === undefined || data === null) {
        return res.status(200).json({
          message: "ok",
          tournamentId,
          data: null,
        });
      }

      // ✅ status antes do json
      return res.status(200).json(data);
    } catch (err: any) {
      console.error("[tournamentGetData] error:", err);
      return res.status(500).json({
        error: "internal",
        message: err?.message ?? "Server error",
      });
    }
  }
);

export default {
  App,
  DefaultAPI: "/api/v1",
};