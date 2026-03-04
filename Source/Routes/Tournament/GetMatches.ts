import { Router } from "express";
import j from "joi";
import FixBodyMiddleware from "../../Handlers/FixBodyMiddleware";
import { ValidateBody, ValidateHeaders } from "../../Modules/Middleware";
import { GetTournamentMatches, GenerateBracketMatches } from "../../Backbone/Logic/GetMatches";
import { ITournament, Tournament } from "../../Models/Tournament";

const App = Router();

const GetMatchesListSchema = j
  .object({
    backbone_app_id: j.string(),
    "x-unity-version": j.string(),
    access_token: j.string(),
  })
  .unknown(true);

const GetMatchesBodySchema = j
  .object({
    tournamentId: j.number().required(),
    phaseId: j.number().required(),
    groupId: j.number().required(),
    fromRoundId: j.number().required(),
    toRoundId: j.number().required(),
    maxResults: j.number().required(),
    page: j.number().required(),
    onlyInProgress: j.number().required().valid(0, 1),
    accessToken: j.string().allow("").optional(),
  })
  .unknown(true);

App.post(
  "/tournamentGetMatches",
  ValidateHeaders(GetMatchesListSchema),
  FixBodyMiddleware,
  ValidateBody(GetMatchesBodySchema),
  async (req, res) => {
    const body: any = req.body ?? {};
    const tournamentId = Number(body.tournamentId);
    const groupId = Number(body.groupId);
    const fromRoundId = Number(body.fromRoundId);
    const toRoundId = Number(body.toRoundId);
    const maxResults = Number(body.maxResults ?? 50);
    const page = Number(body.page ?? 0);


    try {
      const DatabaseTournament = await Tournament.findOne({ TournamentId: String(tournamentId) });
      if (!DatabaseTournament) return res.status(404).json({ message: "" });

      await GenerateBracketMatches(DatabaseTournament as ITournament);

      const Data = await GetTournamentMatches(
        DatabaseTournament.TournamentId.toString(),
        DatabaseTournament.CurrentPhaseId,
        groupId,
        fromRoundId,
        toRoundId,
        maxResults,
        page
      );

      res.status(200).json(Data);
    } catch (error) {
      console.error("Error fetching matches :( || ", error);
      res.status(500).json({ message: "" });
    }
  }
);

export default {
  App,
  DefaultAPI: "/api/v1",
};
