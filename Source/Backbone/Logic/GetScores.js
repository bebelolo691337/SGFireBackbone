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
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GetScores = GetScores;
var BackboneUser_1 = require("../../Models/BackboneUser");
var Matches_1 = require("../../Models/Matches");
var Tournament_1 = require("../../Models/Tournament");
var Config_1 = require("../Config");
function GetScores(TournamentId, PhaseId, GroupId, MaxResults, Page) {
    return __awaiter(this, void 0, void 0, function () {
        var Skip, ActualPhaseId, TournamentIdStr, TournamentDoc, IsFinalPhase, IsTournamentEnded, PhaseConfig, PhaseTypeNum, PhaseType, IsPointBasedPhase, AllMatches, AllBackboneUsers, UserMap, _i, AllBackboneUsers_1, BBUser, TournamentData, TeamScoreMap, LastRoundNumber_1, _a, AllMatches_1, MatchDoc, LastRoundMatches, AllLastRoundClosed, _loop_1, _b, AllMatches_2, MatchDoc, Scores, i, TopScore, Winners, WinnerUserIds, _c, _d, User, UserId, UserData, TournamentData, _loop_2, _e, _f, Member, CurrentTournament, ShouldCount, WinnerUpdatePromises, err_1, UpdatePromises, ProcessedParties, _g, Scores_1, Score, PartyUserIds, _h, _j, User, UserId, UserData, TournamentData, _k, _l, Member, _m, PartyUserIds_1, UserId, ProcessedFinalPlace, _o, Scores_2, Score, _loop_3, _p, _q, User, err_2, TotalCount, PaginatedScores, err_3;
        var _r, _s, _t;
        var _u, _v;
        return __generator(this, function (_w) {
            switch (_w.label) {
                case 0:
                    _w.trys.push([0, 15, , 16]);
                    Skip = (Page - 1) * MaxResults;
                    ActualPhaseId = PhaseId || 1;
                    TournamentIdStr = TournamentId.toString();
                    return [4 /*yield*/, Tournament_1.Tournament.findOne({ TournamentId: TournamentIdStr }).lean()];
                case 1:
                    TournamentDoc = _w.sent();
                    if (!TournamentDoc) {
                        throw new Error("invalid tournamentid: ".concat(TournamentIdStr));
                    }
                    IsFinalPhase = ActualPhaseId === TournamentDoc.Phases.length;
                    IsTournamentEnded = TournamentDoc.Status === Config_1.TournamentStatus.Finished;
                    PhaseConfig = TournamentDoc.Phases[ActualPhaseId - 1];
                    PhaseTypeNum = Number(PhaseConfig === null || PhaseConfig === void 0 ? void 0 : PhaseConfig.PhaseType) || Config_1.TournamentPhaseType.SingleEliminationBracket;
                    PhaseType = Config_1.TournamentPhaseType[PhaseTypeNum];
                    IsPointBasedPhase = PhaseType === "RoundRobin" || PhaseType === "Arena";
                    return [4 /*yield*/, Matches_1.Match.find({
                            tournamentid: TournamentIdStr,
                            phaseid: ActualPhaseId,
                            groupid: GroupId,
                        }).lean()];
                case 2:
                    AllMatches = _w.sent();
                    return [4 /*yield*/, BackboneUser_1.BackboneUser.find((_r = {},
                            _r["Tournaments.".concat(TournamentIdStr)] = { $exists: true },
                            _r))
                            .select("UserId Username Tournaments TournamentsWon")
                            .lean()];
                case 3:
                    AllBackboneUsers = _w.sent();
                    UserMap = new Map();
                    for (_i = 0, AllBackboneUsers_1 = AllBackboneUsers; _i < AllBackboneUsers_1.length; _i++) {
                        BBUser = AllBackboneUsers_1[_i];
                        try {
                            TournamentData = BBUser.Tournaments.get
                                ? BBUser.Tournaments.get(TournamentIdStr)
                                : BBUser.Tournaments[TournamentIdStr];
                            if (TournamentData) {
                                UserMap.set(BBUser.UserId, {
                                    user: BBUser,
                                    tournamentData: TournamentData,
                                });
                            }
                        }
                        catch (err) {
                            console.error("error while getting ".concat(BBUser.Username, " data:"), err);
                            continue;
                        }
                    }
                    TeamScoreMap = new Map();
                    LastRoundNumber_1 = 0;
                    for (_a = 0, AllMatches_1 = AllMatches; _a < AllMatches_1.length; _a++) {
                        MatchDoc = AllMatches_1[_a];
                        if (MatchDoc.roundid > LastRoundNumber_1) {
                            LastRoundNumber_1 = MatchDoc.roundid;
                        }
                    }
                    LastRoundMatches = AllMatches.filter(function (m) { return m.roundid === LastRoundNumber_1; });
                    AllLastRoundClosed = LastRoundMatches.every(function (m) { return m.status === Config_1.TournamentMatchStatus.Closed || m.status === Config_1.TournamentMatchStatus.GameFinished; });
                    _loop_1 = function (MatchDoc) {
                        if (!MatchDoc.users || MatchDoc.users.length === 0)
                            return "continue";
                        var TeamMap = new Map();
                        for (var _x = 0, _y = MatchDoc.users; _x < _y.length; _x++) {
                            var User = _y[_x];
                            var TeamId = User["@team-id"];
                            if (!TeamId)
                                continue;
                            if (!TeamMap.has(TeamId)) {
                                TeamMap.set(TeamId, []);
                            }
                            TeamMap.get(TeamId).push(User);
                        }
                        var _loop_4 = function (TeamId, TeamUsers) {
                            if (TeamUsers.length === 0)
                                return "continue";
                            var PartyLeaderUserId = TeamUsers[0]["@user-id"];
                            var PartyMembers = [];
                            var PartyLeaderData = UserMap.get(PartyLeaderUserId);
                            for (var _2 = 0, TeamUsers_1 = TeamUsers; _2 < TeamUsers_1.length; _2++) {
                                var TeamUser = TeamUsers_1[_2];
                                var UserId = TeamUser["@user-id"];
                                var UserData = UserMap.get(UserId);
                                if (UserData && UserData.tournamentData.PartyMembers && UserData.tournamentData.PartyMembers.length > 0) {
                                    PartyMembers = UserData.tournamentData.PartyMembers;
                                    var Leader = PartyMembers.find(function (pm) { return pm.IsPartyLeader === true; });
                                    if (Leader) {
                                        PartyLeaderUserId = Leader.UserId;
                                    }
                                    break;
                                }
                            }
                            var PartyId = ((_v = (_u = PartyLeaderData === null || PartyLeaderData === void 0 ? void 0 : PartyLeaderData.tournamentData) === null || _u === void 0 ? void 0 : _u.InviteId) === null || _v === void 0 ? void 0 : _v.toString()) || null;
                            if (!TeamScoreMap.has(PartyId)) {
                                var SortedUsers = __spreadArray([], TeamUsers, true).sort(function (a, b) {
                                    var aUserId = a["@user-id"];
                                    var bUserId = b["@user-id"];
                                    var aIsLeader = aUserId === PartyLeaderUserId;
                                    var bIsLeader = bUserId === PartyLeaderUserId;
                                    if (aIsLeader !== bIsLeader) {
                                        return aIsLeader ? -1 : 1;
                                    }
                                    return aUserId.localeCompare(bUserId);
                                });
                                TeamScoreMap.set(PartyId, {
                                    partyid: PartyId,
                                    phaseid: ActualPhaseId,
                                    groupid: GroupId,
                                    checkin: false,
                                    position: 0,
                                    totalpoints: 0,
                                    matchwins: 0,
                                    matchloses: 0,
                                    gamewins: 0,
                                    gameloses: 0,
                                    stat1sum: 0,
                                    stat2sum: 0,
                                    loseweight: 0,
                                    totalrounds: 0,
                                    seed: 0,
                                    users: SortedUsers.map(function (u) { return ({
                                        "@user-id": u["@user-id"],
                                        "@status": "1",
                                        "@checked-in": u["@checked-in"],
                                        "@is-party-leader": u["@user-id"] === PartyLeaderUserId ? "1" : "0",
                                        "@nick": u["@nick"],
                                    }); }),
                                });
                            }
                            var ScoreEntry = TeamScoreMap.get(PartyId);
                            var IsCheckedIn = TeamUsers.some(function (u) { return u["@checked-in"] === "1"; });
                            if (IsCheckedIn) {
                                ScoreEntry.checkin = true;
                            }
                            if (MatchDoc.status === Config_1.TournamentMatchStatus.Closed ||
                                MatchDoc.status === Config_1.TournamentMatchStatus.GameFinished) {
                                var IsWinner = TeamUsers.some(function (u) { return u["@match-winner"] === "1"; });
                                if (IsWinner) {
                                    ScoreEntry.checkin = true;
                                }
                                ScoreEntry.totalrounds += 1;
                                var IsWinnerFinal = TeamUsers.some(function (u) { return u["@match-winner"] === "1"; });
                                if (!IsWinnerFinal) {
                                    var _loop_5 = function (TeamUser) {
                                        var UserId = TeamUser["@user-id"];
                                        var UserData = UserMap.get(UserId);
                                        if (UserData && UserData.tournamentData.UserMatches) {
                                            var UserMatch = UserData.tournamentData.UserMatches.find(function (um) { return um.id === MatchDoc.id; });
                                            if (UserMatch && UserMatch.users) {
                                                var MatchUser = UserMatch.users.find(function (u) { return u["@user-id"] === UserId; });
                                                if (MatchUser && MatchUser["@match-winner"] === "1") {
                                                    IsWinnerFinal = true;
                                                    return "break";
                                                }
                                            }
                                        }
                                    };
                                    for (var _3 = 0, TeamUsers_2 = TeamUsers; _3 < TeamUsers_2.length; _3++) {
                                        var TeamUser = TeamUsers_2[_3];
                                        var state_1 = _loop_5(TeamUser);
                                        if (state_1 === "break")
                                            break;
                                    }
                                }
                                var TeamScore = parseInt(TeamUsers[0]["@team-score"] || "0");
                                var UserScore = parseInt(TeamUsers[0]["@user-score"] || "0");
                                var ActualScore = Math.max(TeamScore, UserScore);
                                var MatchPoints = parseInt(TeamUsers[0]["@match-points"] || "0");
                                if (IsWinnerFinal) {
                                    ScoreEntry.matchwins += 1;
                                    ScoreEntry.totalpoints += MatchPoints > 0 ? MatchPoints : 1;
                                    ScoreEntry.gamewins += ActualScore > 0 ? ActualScore : 1;
                                }
                                else {
                                    ScoreEntry.matchloses += 1;
                                    var OpponentScore = 0;
                                    for (var _4 = 0, _5 = TeamMap.entries(); _4 < _5.length; _4++) {
                                        var _6 = _5[_4], OtherTeamId = _6[0], OtherTeamUsers = _6[1];
                                        if (OtherTeamId !== TeamId) {
                                            var OtherIsWinner = OtherTeamUsers.some(function (u) { return u["@match-winner"] === "1"; });
                                            if (OtherIsWinner) {
                                                var OtherTeamScore = parseInt(OtherTeamUsers[0]["@team-score"] || "0");
                                                var OtherUserScore = parseInt(OtherTeamUsers[0]["@user-score"] || "0");
                                                OpponentScore = Math.max(OtherTeamScore, OtherUserScore);
                                                break;
                                            }
                                        }
                                    }
                                    ScoreEntry.gameloses += OpponentScore > 0 ? OpponentScore : 1;
                                    ScoreEntry.loseweight += ScoreEntry.totalrounds;
                                }
                            }
                        };
                        for (var _z = 0, _0 = TeamMap.entries(); _z < _0.length; _z++) {
                            var _1 = _0[_z], TeamId = _1[0], TeamUsers = _1[1];
                            _loop_4(TeamId, TeamUsers);
                        }
                    };
                    for (_b = 0, AllMatches_2 = AllMatches; _b < AllMatches_2.length; _b++) {
                        MatchDoc = AllMatches_2[_b];
                        _loop_1(MatchDoc);
                    }
                    Scores = Array.from(TeamScoreMap.values());
                    Scores.sort(function (a, b) {
                        if (b.totalpoints !== a.totalpoints)
                            return b.totalpoints - a.totalpoints;
                        if (b.matchwins !== a.matchwins)
                            return b.matchwins - a.matchwins;
                        if (a.matchloses !== b.matchloses)
                            return a.matchloses - b.matchloses;
                        if (b.gamewins !== a.gamewins)
                            return b.gamewins - a.gamewins;
                        if (a.gameloses !== b.gameloses)
                            return a.gameloses - b.gameloses;
                        if (a.loseweight !== b.loseweight)
                            return a.loseweight - b.loseweight;
                        return 0;
                    });
                    for (i = 0; i < Scores.length; i++) {
                        Scores[i].position = i + 1;
                    }
                    if (!(IsFinalPhase && AllLastRoundClosed && LastRoundMatches.length > 0)) return [3 /*break*/, 10];
                    TopScore = Scores[0];
                    if (!(TopScore && TopScore.matchwins > 0)) return [3 /*break*/, 10];
                    Winners = [];
                    WinnerUserIds = new Set();
                    for (_c = 0, _d = TopScore.users; _c < _d.length; _c++) {
                        User = _d[_c];
                        UserId = User["@user-id"];
                        UserData = UserMap.get(UserId);
                        if (UserData) {
                            Winners.push({ nick: User["@nick"], userId: UserId });
                            WinnerUserIds.add(UserId);
                            if (TournamentDoc.PartySize > 1) {
                                TournamentData = UserData.tournamentData;
                                if ((TournamentData === null || TournamentData === void 0 ? void 0 : TournamentData.PartyMembers) && Array.isArray(TournamentData.PartyMembers)) {
                                    _loop_2 = function (Member) {
                                        if (Member.UserId && Member.UserId !== UserId) {
                                            var MemberBBUser = AllBackboneUsers.find(function (u) { return u.UserId === Member.UserId; });
                                            if (MemberBBUser && !WinnerUserIds.has(Member.UserId)) {
                                                Winners.push({ nick: MemberBBUser.Username, userId: Member.UserId });
                                                WinnerUserIds.add(Member.UserId);
                                            }
                                        }
                                    };
                                    for (_e = 0, _f = TournamentData.PartyMembers; _e < _f.length; _e++) {
                                        Member = _f[_e];
                                        _loop_2(Member);
                                    }
                                }
                            }
                        }
                    }
                    if (!(Winners.length > 0)) return [3 /*break*/, 10];
                    _w.label = 4;
                case 4:
                    _w.trys.push([4, 9, , 10]);
                    return [4 /*yield*/, Tournament_1.Tournament.findOne({ TournamentId: TournamentIdStr })
                            .select("Winners Status")
                            .lean()];
                case 5:
                    CurrentTournament = _w.sent();
                    ShouldCount = !(CurrentTournament === null || CurrentTournament === void 0 ? void 0 : CurrentTournament.Winners) ||
                        CurrentTournament.Winners.length === 0 ||
                        CurrentTournament.Status !== Config_1.TournamentStatus.Finished;
                    return [4 /*yield*/, Tournament_1.Tournament.updateOne({
                            TournamentId: TournamentIdStr,
                            $or: [
                                { Winners: { $exists: false } },
                                { Winners: { $size: 0 } },
                                { Status: { $ne: Config_1.TournamentStatus.Finished } },
                            ],
                        }, {
                            $set: {
                                Winners: Winners,
                                Status: Config_1.TournamentStatus.Finished,
                            },
                        })];
                case 6:
                    _w.sent();
                    if (!ShouldCount) return [3 /*break*/, 8];
                    WinnerUpdatePromises = Array.from(WinnerUserIds).map(function (WinnerUserId) {
                        return BackboneUser_1.BackboneUser.updateOne({ UserId: WinnerUserId }, { $inc: { TournamentsWon: 1, TournamentCrowns: 1 } }).catch(function (err) {
                            return null;
                        });
                    });
                    return [4 /*yield*/, Promise.all(WinnerUpdatePromises)];
                case 7:
                    _w.sent();
                    _w.label = 8;
                case 8: return [3 /*break*/, 10];
                case 9:
                    err_1 = _w.sent();
                    console.error("error while setting tour winners:", err_1);
                    return [3 /*break*/, 10];
                case 10:
                    UpdatePromises = [];
                    ProcessedParties = new Set();
                    for (_g = 0, Scores_1 = Scores; _g < Scores_1.length; _g++) {
                        Score = Scores_1[_g];
                        if (ProcessedParties.has(Score.partyid))
                            continue;
                        ProcessedParties.add(Score.partyid);
                        PartyUserIds = new Set();
                        for (_h = 0, _j = Score.users; _h < _j.length; _h++) {
                            User = _j[_h];
                            UserId = User["@user-id"];
                            if (!UserId)
                                continue;
                            PartyUserIds.add(UserId);
                            UserData = UserMap.get(UserId);
                            if (UserData && TournamentDoc.PartySize > 1) {
                                TournamentData = UserData.tournamentData;
                                if ((TournamentData === null || TournamentData === void 0 ? void 0 : TournamentData.PartyMembers) && Array.isArray(TournamentData.PartyMembers)) {
                                    for (_k = 0, _l = TournamentData.PartyMembers; _k < _l.length; _k++) {
                                        Member = _l[_k];
                                        if (Member === null || Member === void 0 ? void 0 : Member.UserId) {
                                            PartyUserIds.add(Member.UserId);
                                        }
                                    }
                                }
                            }
                        }
                        for (_m = 0, PartyUserIds_1 = PartyUserIds; _m < PartyUserIds_1.length; _m++) {
                            UserId = PartyUserIds_1[_m];
                            UpdatePromises.push(BackboneUser_1.BackboneUser.updateOne((_s = {
                                    UserId: UserId
                                },
                                _s["Tournaments.".concat(TournamentIdStr, ".UserPosition.phaseid")] = ActualPhaseId,
                                _s), {
                                $set: (_t = {},
                                    _t["Tournaments.".concat(TournamentIdStr, ".UserPosition.$[pos].rankposition")] = Score.position,
                                    _t["Tournaments.".concat(TournamentIdStr, ".UserPosition.$[pos].sameposition")] = 0,
                                    _t["Tournaments.".concat(TournamentIdStr, ".UserPosition.$[pos].totalpoints")] = Score.totalpoints,
                                    _t["Tournaments.".concat(TournamentIdStr, ".UserPosition.$[pos].matchloses")] = Score.matchloses,
                                    _t["Tournaments.".concat(TournamentIdStr, ".UserPosition.$[pos].totalrounds")] = Score.totalrounds,
                                    _t),
                            }, {
                                arrayFilters: [{ "pos.phaseid": ActualPhaseId, "pos.groupid": GroupId }],
                            }).catch(function (err) {
                                return null;
                            }));
                        }
                    }
                    if (IsFinalPhase && IsTournamentEnded) {
                        ProcessedFinalPlace = new Set();
                        for (_o = 0, Scores_2 = Scores; _o < Scores_2.length; _o++) {
                            Score = Scores_2[_o];
                            _loop_3 = function (User) {
                                var _7, _8;
                                var UserId = User["@user-id"];
                                if (!UserId || ProcessedFinalPlace.has(UserId))
                                    return "continue";
                                var UserData = UserMap.get(UserId);
                                if (UserData) {
                                    ProcessedFinalPlace.add(UserId);
                                    UpdatePromises.push(BackboneUser_1.BackboneUser.updateOne({ UserId: UserId }, { $set: (_7 = {}, _7["Tournaments.".concat(TournamentIdStr, ".FinalPlace")] = Score.position, _7) }).catch(function (err) {
                                        return null;
                                    }));
                                    if (TournamentDoc.PartySize > 1) {
                                        var TournamentData = UserData.tournamentData;
                                        if ((TournamentData === null || TournamentData === void 0 ? void 0 : TournamentData.PartyMembers) && Array.isArray(TournamentData.PartyMembers)) {
                                            var IsLeader = TournamentData.PartyMembers.some(function (m) { return m.IsPartyLeader && m.UserId === UserId; });
                                            if (IsLeader) {
                                                for (var _9 = 0, _10 = TournamentData.PartyMembers; _9 < _10.length; _9++) {
                                                    var Member = _10[_9];
                                                    if ((Member === null || Member === void 0 ? void 0 : Member.UserId) && Member.UserId !== UserId && !ProcessedFinalPlace.has(Member.UserId)) {
                                                        ProcessedFinalPlace.add(Member.UserId);
                                                        UpdatePromises.push(BackboneUser_1.BackboneUser.updateOne({ UserId: Member.UserId }, { $set: (_8 = {}, _8["Tournaments.".concat(TournamentIdStr, ".FinalPlace")] = Score.position, _8) }).catch(function (err) {
                                                            return null;
                                                        }));
                                                    }
                                                }
                                            }
                                        }
                                    }
                                }
                            };
                            for (_p = 0, _q = Score.users; _p < _q.length; _p++) {
                                User = _q[_p];
                                _loop_3(User);
                            }
                        }
                    }
                    if (!(UpdatePromises.length > 0)) return [3 /*break*/, 14];
                    _w.label = 11;
                case 11:
                    _w.trys.push([11, 13, , 14]);
                    return [4 /*yield*/, Promise.all(UpdatePromises)];
                case 12:
                    _w.sent();
                    return [3 /*break*/, 14];
                case 13:
                    err_2 = _w.sent();
                    return [3 /*break*/, 14];
                case 14:
                    TotalCount = Scores.length;
                    PaginatedScores = Scores.slice(Skip, Skip + MaxResults);
                    return [2 /*return*/, {
                            pagination: {
                                totalResultCount: TotalCount,
                                maxResults: MaxResults,
                                currentPage: Page,
                            },
                            scores: PaginatedScores,
                        }];
                case 15:
                    err_3 = _w.sent();
                    console.error("Hey, there was an error while fetching GetScores:", err_3);
                    throw err_3;
                case 16: return [2 /*return*/];
            }
        });
    });
}
