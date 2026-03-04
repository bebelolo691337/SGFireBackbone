import { Router } from "express";
import j from "joi";
import FixBodyMiddleware from "../../Handlers/FixBodyMiddleware";
import { ValidateBody, ValidateHeaders } from "../../Modules/Middleware";
import { GetScores } from "../../Backbone/Logic/GetScores";

const App = Router();
const GetScoresSchema = j
  .object({
    backbone_app_id: j.string(),
    "x-unity-version": j.string(),
    access_token: j.string(),
  })
  .unknown(true);

const GetScoresBodySchema = j
  .object({
    tournamentId: j.number().required(),
    phaseId: j.number().required(),
    groupId: j.number().required(),
    maxResults: j.number().required(),
    page: j.number().required(),
    accessToken: j.string().allow("").optional(),
  })
  .unknown(true);

App.post(
  "/tournamentGetScores",
  ValidateHeaders(GetScoresSchema),
  FixBodyMiddleware,
  ValidateBody(GetScoresBodySchema),
  async (req, res) => {
    const body: any = req.body ?? {};

    const Data = await GetScores(
      String(body.tournamentId ?? "").toString(),
      Number(body.phaseId ?? 0),
      Number(body.groupId ?? 0),
      Number(body.maxResults ?? 50),
      Number(body.page ?? 0)
    );

    return res.status(200).json(Data);
  }
);
export default {
  App,
  DefaultAPI: "/api/v1",
};
