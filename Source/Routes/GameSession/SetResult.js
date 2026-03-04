"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
var express_1 = require("express");
var Service_1 = require("../../Modules/Service");
var BackboneUser_1 = require("../../Models/BackboneUser");
var fast_xml_parser_1 = require("fast-xml-parser");
var Tournament_1 = require("../../Models/Tournament");
var Config_1 = require("../../Backbone/Config");
var Matches_1 = require("../../Models/Matches");
var GetMatches_1 = require("../../Backbone/Logic/GetMatches");
var App = (0, express_1.Router)();
App.use((0, Service_1.ForService)(Service_1.ServiceType.Public));
App.post("/gameSessionSetResult", function (Req, Res) { return __awaiter(void 0, void 0, void 0, function () {
    var _a, gameSessionId, gameSessionData, accessToken, DecodedXML, Parser, ParsedXML, ResultData, Users, MatchId, FoundMatch_1, DatabaseTournament, UserResults, I, User, UserId, Place, TeamId, InvalidUsers, TeamPlacements, _i, UserResults_1, Result, CurrentPlace, Place, SortedTeams, NumTeams, NextRoundMatches, IsLastRound, TeamsPerMatch, QualifyingTeamCount, WinningTeamIds_1, TeamPoints, I, Team, Points, _b, _c, MatchUser, TeamId, IsWinner, TeamPoint, UpdateResult, AllMatchUserIds, AllMatchUsers, WinningUserIds_1, WinningUsers, _d, WinningUsers_1, Winner, Err_1;
    var _e;
    return __generator(this, function (_f) {
        switch (_f.label) {
            case 0:
                _f.trys.push([0, 10, , 11]);
                _a = Req.body, gameSessionId = _a.gameSessionId, gameSessionData = _a.gameSessionData, accessToken = _a.accessToken;
                if (!gameSessionId || !accessToken || !gameSessionData) {
                    return [2 /*return*/, Res.status(400).json({})];
                }
                DecodedXML = void 0;
                try {
                    DecodedXML = Buffer.from(gameSessionData, "base64").toString("utf-8");
                    if (!DecodedXML.trim().startsWith("<")) {
                        DecodedXML = decodeURIComponent(gameSessionData);
                    }
                }
                catch (_g) {
                    return [2 /*return*/, Res.status(400).json({})];
                }
                Parser = new fast_xml_parser_1.XMLParser({
                    ignoreAttributes: false,
                    attributeNamePrefix: "",
                    parseAttributeValue: true,
                });
                ParsedXML = Parser.parse(DecodedXML);
                if (!((_e = ParsedXML === null || ParsedXML === void 0 ? void 0 : ParsedXML.data) === null || _e === void 0 ? void 0 : _e["game-session"])) {
                    return [2 /*return*/, Res.status(400).json({})];
                }
                ResultData = ParsedXML.data["game-session"];
                Users = ResultData.user || [];
                if (!Array.isArray(Users)) {
                    Users = [Users];
                }
                MatchId = ResultData["tournament-match-id"];
                return [4 /*yield*/, Matches_1.Match.findOne({ id: MatchId })];
            case 1:
                FoundMatch_1 = _f.sent();
                if (!FoundMatch_1) {
                    return [2 /*return*/, Res.status(404).json({})];
                }
                if (FoundMatch_1.status !== Config_1.TournamentMatchStatus.GameInProgress) {
                    return [2 /*return*/, Res.status(200).json({})];
                }
                return [4 /*yield*/, Tournament_1.Tournament.findOne({
                        TournamentId: FoundMatch_1.tournamentid,
                    })];
            case 2:
                DatabaseTournament = _f.sent();
                if (!DatabaseTournament) {
                    return [2 /*return*/, Res.status(404).json({})];
                }
                UserResults = [];
                for (I = 0; I < Users.length; I++) {
                    User = Users[I];
                    UserId = User["user-id"].toString();
                    Place = User.place ? User.place.toString() : (I + 1).toString();
                    TeamId = User["team-id"].toString();
                    UserResults.push({
                        UserId: UserId,
                        TeamId: TeamId,
                        Place: Place,
                    });
                }
                InvalidUsers = UserResults.filter(function (Result) { return !FoundMatch_1.users.some(function (MatchUser) { return MatchUser["@user-id"].toString() === Result.UserId; }); });
                if (InvalidUsers.length > 0) {
                    return [2 /*return*/, Res.status(400).json({})];
                }
                TeamPlacements = new Map();
                for (_i = 0, UserResults_1 = UserResults; _i < UserResults_1.length; _i++) {
                    Result = UserResults_1[_i];
                    CurrentPlace = TeamPlacements.get(Result.TeamId);
                    Place = parseInt(Result.Place);
                    if (!CurrentPlace || Place < CurrentPlace) {
                        TeamPlacements.set(Result.TeamId, Place);
                    }
                }
                SortedTeams = Array.from(TeamPlacements.entries())
                    .sort(function (A, B) { return A[1] - B[1]; })
                    .map(function (_a) {
                    var TeamId = _a[0], Place = _a[1];
                    return ({ TeamId: TeamId, Place: Place });
                });
                NumTeams = SortedTeams.length;
                return [4 /*yield*/, Matches_1.Match.find({
                        tournamentid: FoundMatch_1.tournamentid,
                        phaseid: FoundMatch_1.phaseid,
                        roundid: FoundMatch_1.roundid + 1,
                        groupid: FoundMatch_1.groupid,
                    })];
            case 3:
                NextRoundMatches = _f.sent();
                IsLastRound = NextRoundMatches.length === 0;
                TeamsPerMatch = DatabaseTournament.MaxPlayersPerMatch;
                QualifyingTeamCount = IsLastRound ? 1 : Math.max(1, Math.floor(TeamsPerMatch / 2));
                WinningTeamIds_1 = new Set(SortedTeams.slice(0, QualifyingTeamCount).map(function (T) { return T.TeamId; }));
                TeamPoints = new Map();
                for (I = 0; I < SortedTeams.length; I++) {
                    Team = SortedTeams[I];
                    Points = NumTeams - I;
                    TeamPoints.set(Team.TeamId, Points);
                }
                for (_b = 0, _c = FoundMatch_1.users; _b < _c.length; _b++) {
                    MatchUser = _c[_b];
                    TeamId = MatchUser["@team-id"];
                    IsWinner = WinningTeamIds_1.has(TeamId);
                    TeamPoint = TeamPoints.get(TeamId) || 0;
                    MatchUser["@match-winner"] = IsWinner ? "1" : "0";
                    MatchUser["@match-points"] = IsWinner ? "1" : "0";
                    MatchUser["@team-score"] = TeamPoint.toString();
                }
                return [4 /*yield*/, Matches_1.Match.updateOne({ id: MatchId, status: Config_1.TournamentMatchStatus.GameInProgress }, { $set: { status: Config_1.TournamentMatchStatus.GameFinished, users: FoundMatch_1.users } })];
            case 4:
                UpdateResult = _f.sent();
                if (UpdateResult.modifiedCount === 0) {
                    return [2 /*return*/, Res.status(200).json({})];
                }
                AllMatchUserIds = FoundMatch_1.users.map(function (U) { return U["@user-id"]; });
                return [4 /*yield*/, BackboneUser_1.BackboneUser.find({ UserId: { $in: AllMatchUserIds } })];
            case 5:
                AllMatchUsers = _f.sent();
                WinningUserIds_1 = FoundMatch_1.users.filter(function (U) { return WinningTeamIds_1.has(U["@team-id"]); }).map(function (U) { return U["@user-id"]; });
                WinningUsers = AllMatchUsers.filter(function (U) { return WinningUserIds_1.includes(U.UserId); });
                if (!(WinningUsers.length > 0)) return [3 /*break*/, 9];
                _d = 0, WinningUsers_1 = WinningUsers;
                _f.label = 6;
            case 6:
                if (!(_d < WinningUsers_1.length)) return [3 /*break*/, 9];
                Winner = WinningUsers_1[_d];
                return [4 /*yield*/, (0, GetMatches_1.Qualify)(Winner, DatabaseTournament)];
            case 7:
                _f.sent();
                _f.label = 8;
            case 8:
                _d++;
                return [3 /*break*/, 6];
            case 9: return [2 /*return*/, Res.status(200).json({})];
            case 10:
                Err_1 = _f.sent();
                console.log(Err_1);
                return [2 /*return*/, Res.status(500).json({})];
            case 11: return [2 /*return*/];
        }
    });
}); });
exports.default = {
    App: App,
    DefaultAPI: "/api/v1",
};
