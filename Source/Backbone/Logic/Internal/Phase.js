"use strict";
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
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
exports.GetAllPartyMembers = GetAllPartyMembers;
exports.CreateOrAssignMatch = CreateOrAssignMatch;
exports.CheckPhases = CheckPhases;
exports.QualifyPhase = QualifyPhase;
var Config_1 = require("../../Config");
var BackboneUser_1 = require("../../../Models/BackboneUser");
var Tournament_1 = require("../../../Models/Tournament");
var Matches_1 = require("../../../Models/Matches");
var Properties_1 = require("../../Settings/Properties");
var GetMatches_1 = require("../GetMatches");
var Rules_1 = require("../../Settings/Rules");
var GetTournamentData_1 = require("../../../Modules/GetTournamentData");
var AssignmentLocks = new Map();
function GetAllPartyMembers(UserId, TournamentId) {
    return __awaiter(this, void 0, void 0, function () {
        var Members, User, Data, _i, _a, Member;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    Members = new Set([UserId]);
                    return [4 /*yield*/, BackboneUser_1.BackboneUser.findOne({ UserId: UserId }).lean()];
                case 1:
                    User = _b.sent();
                    if (!User)
                        return [2 /*return*/, Members];
                    Data = User.Tournaments.get
                        ? User.Tournaments.get(TournamentId)
                        : (0, GetTournamentData_1.getTournamentData)(User.Tournaments, TournamentId);
                    if (Data === null || Data === void 0 ? void 0 : Data.PartyMembers) {
                        for (_i = 0, _a = Data.PartyMembers; _i < _a.length; _i++) {
                            Member = _a[_i];
                            if (Member === null || Member === void 0 ? void 0 : Member.UserId)
                                Members.add(Member.UserId);
                        }
                    }
                    return [2 /*return*/, Members];
            }
        });
    });
}
function IsPartyLeader(UserId, TournamentId) {
    return __awaiter(this, void 0, void 0, function () {
        var User, Data, CurrentMember;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, BackboneUser_1.BackboneUser.findOne({ UserId: UserId }).lean()];
                case 1:
                    User = _a.sent();
                    if (!User)
                        return [2 /*return*/, false];
                    Data = User.Tournaments.get
                        ? User.Tournaments.get(TournamentId)
                        : (0, GetTournamentData_1.getTournamentData)(User.Tournaments, TournamentId);
                    if (!(Data === null || Data === void 0 ? void 0 : Data.PartyMembers) || Data.PartyMembers.length === 0) {
                        return [2 /*return*/, true];
                    }
                    CurrentMember = Data.PartyMembers.find(function (M) { return M.UserId === UserId; });
                    return [2 /*return*/, (CurrentMember === null || CurrentMember === void 0 ? void 0 : CurrentMember.IsPartyLeader) === true];
            }
        });
    });
}
function GetPartyLeaderId(UserId, TournamentId) {
    return __awaiter(this, void 0, void 0, function () {
        var User, Data, Leader;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, BackboneUser_1.BackboneUser.findOne({ UserId: UserId }).lean()];
                case 1:
                    User = _a.sent();
                    if (!User)
                        return [2 /*return*/, UserId];
                    Data = User.Tournaments.get
                        ? User.Tournaments.get(TournamentId)
                        : (0, GetTournamentData_1.getTournamentData)(User.Tournaments, TournamentId);
                    if (!(Data === null || Data === void 0 ? void 0 : Data.PartyMembers) || Data.PartyMembers.length === 0) {
                        return [2 /*return*/, UserId];
                    }
                    Leader = Data.PartyMembers.find(function (M) { return M.IsPartyLeader === true; });
                    return [2 /*return*/, (Leader === null || Leader === void 0 ? void 0 : Leader.UserId) || UserId];
            }
        });
    });
}
function CreateOrAssignMatch(User, Tournament) {
    return __awaiter(this, void 0, void 0, function () {
        var PhaseId, TournamentId, UserInfo, PhaseConfig, CurrentMember, LockKey, Task;
        var _this = this;
        return __generator(this, function (_a) {
            PhaseId = Tournament.CurrentPhaseId || 1;
            TournamentId = Tournament.TournamentId.toString();
            UserInfo = User.Tournaments.get(TournamentId);
            if (!UserInfo)
                return [2 /*return*/, null];
            PhaseConfig = Tournament.Phases[PhaseId - 1];
            if (!PhaseConfig)
                return [2 /*return*/, null];
            if (UserInfo.PartyMembers && UserInfo.PartyMembers.length > 0) {
                CurrentMember = UserInfo.PartyMembers.find(function (M) { return M.UserId === User.UserId; });
                if (!(CurrentMember === null || CurrentMember === void 0 ? void 0 : CurrentMember.IsPartyLeader)) {
                    return [2 /*return*/, null];
                }
            }
            LockKey = "".concat(TournamentId, "-").concat(PhaseId, "-").concat(User.UserId);
            if (AssignmentLocks.has(LockKey))
                return [2 /*return*/, AssignmentLocks.get(LockKey)];
            Task = (function () { return __awaiter(_this, void 0, void 0, function () {
                var UserPosition, GroupId_1, PartyIds_1, _i, _a, Member, PartyArray, ActiveMatch, LastCompleted, NextRoundId, Available, MaxTeams_1, UserPoints_1, AllMatchUserIds, _b, Available_1, M, _c, _d, U, OpponentUsers, OpponentPoints_1, _e, OpponentUsers_1, OppUser, OppData, OppPos, ScoredMatches, Selected, _f, ScoredMatches_1, Item, _g, Available_2, M, Teams, HasConflict, MinTeams, ExistingTeamIds, NewTeamId_1, NewUsers, UniqueTeams, OldStatus, NewStatus, UpdateQuery, RoundConfigs, Config, GameCount, TotalMinutes, AdjustedMinutes, SubtractedTime, CheckInTime, Updated, Retry, MatchData, AllUserIds, Err_1;
                var _h, _j;
                var _k, _l;
                return __generator(this, function (_m) {
                    switch (_m.label) {
                        case 0:
                            _m.trys.push([0, 9, 10, 11]);
                            UserPosition = (_k = UserInfo.UserPosition) === null || _k === void 0 ? void 0 : _k.find(function (P) { return P.phaseid === PhaseId; });
                            GroupId_1 = (UserPosition === null || UserPosition === void 0 ? void 0 : UserPosition.groupid) || 0;
                            PartyIds_1 = new Set([User.UserId]);
                            if (UserInfo.PartyMembers) {
                                for (_i = 0, _a = UserInfo.PartyMembers; _i < _a.length; _i++) {
                                    Member = _a[_i];
                                    if (Member === null || Member === void 0 ? void 0 : Member.UserId)
                                        PartyIds_1.add(Member.UserId);
                                }
                            }
                            PartyArray = Array.from(PartyIds_1);
                            return [4 /*yield*/, Matches_1.Match.findOne({
                                    tournamentid: TournamentId,
                                    phaseid: PhaseId,
                                    groupid: GroupId_1,
                                    "users.@user-id": { $in: PartyArray },
                                    status: { $nin: [Config_1.TournamentMatchStatus.Closed, Config_1.TournamentMatchStatus.GameFinished] },
                                })
                                    .sort({ roundid: 1, matchid: 1 })
                                    .lean()];
                        case 1:
                            ActiveMatch = _m.sent();
                            if (ActiveMatch) {
                                return [2 /*return*/, {
                                        id: ActiveMatch.id,
                                        secret: ActiveMatch.secret,
                                        deadline: ActiveMatch.deadline,
                                        matchid: ActiveMatch.matchid,
                                        phaseid: ActiveMatch.phaseid,
                                        groupid: ActiveMatch.groupid,
                                        roundid: ActiveMatch.roundid,
                                        playedgamecount: ActiveMatch.playedgamecount,
                                        status: ActiveMatch.status,
                                        tournamentid: ActiveMatch.tournamentid,
                                        users: ActiveMatch.users,
                                    }];
                            }
                            return [4 /*yield*/, Matches_1.Match.findOne({
                                    tournamentid: TournamentId,
                                    phaseid: PhaseId,
                                    groupid: GroupId_1,
                                    "users.@user-id": { $in: PartyArray },
                                    status: { $in: [Config_1.TournamentMatchStatus.Closed, Config_1.TournamentMatchStatus.GameFinished] },
                                })
                                    .sort({ roundid: -1 })
                                    .select("roundid")
                                    .lean()];
                        case 2:
                            LastCompleted = _m.sent();
                            NextRoundId = ((LastCompleted === null || LastCompleted === void 0 ? void 0 : LastCompleted.roundid) || 0) + 1;
                            return [4 /*yield*/, Matches_1.Match.find({
                                    tournamentid: TournamentId,
                                    phaseid: PhaseId,
                                    groupid: GroupId_1,
                                    roundid: NextRoundId,
                                    "users.@user-id": { $nin: PartyArray },
                                    status: { $in: [Config_1.TournamentMatchStatus.Created, Config_1.TournamentMatchStatus.WaitingForOpponent] },
                                })
                                    .select("id users status matchid")
                                    .sort({ matchid: 1 })
                                    .lean()];
                        case 3:
                            Available = _m.sent();
                            if (Available.length === 0)
                                return [2 /*return*/, null];
                            MaxTeams_1 = Tournament.MaxPlayersPerMatch;
                            UserPoints_1 = (UserPosition === null || UserPosition === void 0 ? void 0 : UserPosition.totalpoints) || 0;
                            AllMatchUserIds = new Set();
                            for (_b = 0, Available_1 = Available; _b < Available_1.length; _b++) {
                                M = Available_1[_b];
                                for (_c = 0, _d = M.users; _c < _d.length; _c++) {
                                    U = _d[_c];
                                    AllMatchUserIds.add(U["@user-id"]);
                                }
                            }
                            return [4 /*yield*/, BackboneUser_1.BackboneUser.find({
                                    UserId: { $in: Array.from(AllMatchUserIds) },
                                })
                                    .select("UserId Tournaments")
                                    .lean()];
                        case 4:
                            OpponentUsers = _m.sent();
                            OpponentPoints_1 = new Map();
                            for (_e = 0, OpponentUsers_1 = OpponentUsers; _e < OpponentUsers_1.length; _e++) {
                                OppUser = OpponentUsers_1[_e];
                                OppData = OppUser.Tournaments.get
                                    ? OppUser.Tournaments.get(TournamentId)
                                    : (0, GetTournamentData_1.getTournamentData)(User.Tournaments, TournamentId);
                                if (OppData) {
                                    OppPos = (_l = OppData.UserPosition) === null || _l === void 0 ? void 0 : _l.find(function (P) { return P.phaseid === PhaseId && P.groupid === GroupId_1; });
                                    if (OppPos) {
                                        OpponentPoints_1.set(OppUser.UserId, OppPos.totalpoints || 0);
                                    }
                                }
                            }
                            ScoredMatches = Available.map(function (M) {
                                var Teams = new Set(M.users.map(function (U) { return U["@team-id"]; }).filter(function (T) { return T; }));
                                if (Teams.size >= MaxTeams_1)
                                    return { match: M, score: -999999 };
                                var HasConflict = M.users.some(function (U) { return PartyIds_1.has(U["@user-id"]); });
                                if (HasConflict)
                                    return { match: M, score: -999999 };
                                if (M.users.length === 0)
                                    return { match: M, score: 10000 };
                                var MatchUserIds = M.users.map(function (U) { return U["@user-id"]; });
                                var AvgPoints = MatchUserIds.reduce(function (Sum, Id) { return Sum + (OpponentPoints_1.get(Id) || 0); }, 0) / MatchUserIds.length;
                                var Diff = Math.abs(UserPoints_1 - AvgPoints);
                                return { match: M, score: 10000 - Diff };
                            });
                            ScoredMatches.sort(function (A, B) { return B.score - A.score; });
                            Selected = null;
                            for (_f = 0, ScoredMatches_1 = ScoredMatches; _f < ScoredMatches_1.length; _f++) {
                                Item = ScoredMatches_1[_f];
                                if (Item.score > -999999) {
                                    Selected = Item.match;
                                    break;
                                }
                            }
                            if (!Selected) {
                                for (_g = 0, Available_2 = Available; _g < Available_2.length; _g++) {
                                    M = Available_2[_g];
                                    Teams = new Set(M.users.map(function (U) { return U["@team-id"]; }).filter(function (T) { return T; }));
                                    if (Teams.size >= MaxTeams_1)
                                        continue;
                                    HasConflict = M.users.some(function (U) { return PartyIds_1.has(U["@user-id"]); });
                                    if (HasConflict)
                                        continue;
                                    Selected = M;
                                    break;
                                }
                            }
                            if (!Selected)
                                return [2 /*return*/, null];
                            MinTeams = Tournament.MinPlayersPerMatch;
                            ExistingTeamIds = Selected.users.map(function (U) { return U["@team-id"]; }).filter(function (T) { return T; });
                            NewTeamId_1 = (Math.max.apply(Math, __spreadArray([0], ExistingTeamIds.map(function (Id) { return parseInt(Id); }), false)) + 1).toString();
                            NewUsers = Array.from(PartyIds_1).map(function (Id) {
                                var _a;
                                var UserData = Id === User.UserId ? User : (_a = UserInfo.PartyMembers) === null || _a === void 0 ? void 0 : _a.find(function (M) { return M.UserId === Id; });
                                return {
                                    "@user-id": Id,
                                    "@team-id": NewTeamId_1,
                                    "@checked-in": "0",
                                    "@user-score": "0",
                                    "@team-score": "0",
                                    "@user-points": "0",
                                    "@team-points": "0",
                                    "@match-points": "0",
                                    "@match-winner": "0",
                                    "@nick": (UserData === null || UserData === void 0 ? void 0 : UserData.Username) || "",
                                };
                            });
                            UniqueTeams = new Set(__spreadArray(__spreadArray([], Selected.users, true), NewUsers, true).map(function (U) { return U["@team-id"]; }).filter(function (T) { return T; })).size;
                            OldStatus = Selected.status;
                            NewStatus = UniqueTeams >= MinTeams ? Config_1.TournamentMatchStatus.GameReady : Config_1.TournamentMatchStatus.WaitingForOpponent;
                            UpdateQuery = { $push: { users: { $each: NewUsers } }, $set: { status: NewStatus } };
                            if (NewStatus === Config_1.TournamentMatchStatus.GameReady) {
                                RoundConfigs = (0, Rules_1.GetRoundConfigs)(Tournament, PhaseId);
                                Config = RoundConfigs.get(NextRoundId) || { MinGameLength: 8, MaxLength: 12, MaxGameCount: 1 };
                                GameCount = Config.MaxGameCount;
                                TotalMinutes = GameCount * Config.MinGameLength;
                                AdjustedMinutes = TotalMinutes === Config.MaxLength ? TotalMinutes - 1 : TotalMinutes;
                                SubtractedTime = AdjustedMinutes * 60 * 1000 + 15000;
                                CheckInTime = 2.5 * 60 * 1000;
                                UpdateQuery.$set.deadline = new Date(Date.now() + CheckInTime + SubtractedTime);
                            }
                            return [4 /*yield*/, Matches_1.Match.findOneAndUpdate({
                                    id: Selected.id,
                                    "users.@user-id": { $nin: PartyArray },
                                    status: { $in: [Config_1.TournamentMatchStatus.Created, Config_1.TournamentMatchStatus.WaitingForOpponent] },
                                }, UpdateQuery, { new: true }).lean()];
                        case 5:
                            Updated = _m.sent();
                            if (!!Updated) return [3 /*break*/, 7];
                            return [4 /*yield*/, Matches_1.Match.findOne({
                                    tournamentid: TournamentId,
                                    phaseid: PhaseId,
                                    groupid: GroupId_1,
                                    roundid: NextRoundId,
                                    "users.@user-id": { $in: PartyArray },
                                    status: { $nin: [Config_1.TournamentMatchStatus.Closed, Config_1.TournamentMatchStatus.GameFinished] },
                                }).lean()];
                        case 6:
                            Retry = _m.sent();
                            if (Retry) {
                                return [2 /*return*/, {
                                        id: Retry.id,
                                        secret: Retry.secret,
                                        deadline: Retry.deadline,
                                        matchid: Retry.matchid,
                                        phaseid: Retry.phaseid,
                                        groupid: Retry.groupid,
                                        roundid: Retry.roundid,
                                        playedgamecount: Retry.playedgamecount,
                                        status: Retry.status,
                                        tournamentid: Retry.tournamentid,
                                        users: Retry.users,
                                    }];
                            }
                            return [2 /*return*/, null];
                        case 7:
                            MatchData = {
                                id: Updated.id,
                                secret: Updated.secret,
                                deadline: Updated.deadline,
                                matchid: Updated.matchid,
                                phaseid: Updated.phaseid,
                                groupid: Updated.groupid,
                                roundid: Updated.roundid,
                                playedgamecount: Updated.playedgamecount,
                                status: Updated.status,
                                tournamentid: Updated.tournamentid,
                                users: Updated.users,
                            };
                            AllUserIds = Updated.users.map(function (U) { return U["@user-id"]; });
                            return [4 /*yield*/, BackboneUser_1.BackboneUser.updateMany((_h = { UserId: { $in: AllUserIds } }, _h["Tournaments.".concat(TournamentId)] = { $exists: true }, _h), { $set: (_j = {}, _j["Tournaments.".concat(TournamentId, ".UserMatch")] = MatchData, _j) })];
                        case 8:
                            _m.sent();
                            return [2 /*return*/, MatchData];
                        case 9:
                            Err_1 = _m.sent();
                            throw Err_1;
                        case 10:
                            AssignmentLocks.delete(LockKey);
                            return [7 /*endfinally*/];
                        case 11: return [2 /*return*/];
                    }
                });
            }); })();
            AssignmentLocks.set(LockKey, Task);
            return [2 /*return*/, Task];
        });
    });
}
function GetLeaderId(UserId, TournamentId) {
    return __awaiter(this, void 0, void 0, function () {
        var User, Data, Leader;
        var _a;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0: return [4 /*yield*/, BackboneUser_1.BackboneUser.findOne({ UserId: UserId }).lean()];
                case 1:
                    User = _b.sent();
                    if (!User)
                        return [2 /*return*/, UserId];
                    Data = User.Tournaments.get
                        ? User.Tournaments.get(TournamentId)
                        : (0, GetTournamentData_1.getTournamentData)(User.Tournaments, TournamentId);
                    if (!((_a = Data === null || Data === void 0 ? void 0 : Data.PartyMembers) === null || _a === void 0 ? void 0 : _a.length))
                        return [2 /*return*/, UserId];
                    Leader = Data.PartyMembers.find(function (M) { return M.IsPartyLeader; });
                    return [2 /*return*/, Leader ? Leader.UserId : UserId];
            }
        });
    });
}
function UpdatePositions(TournamentId, PhaseId, GroupId) {
    return __awaiter(this, void 0, void 0, function () {
        var Matches, Stats, _i, Matches_2, Match_1, Teams, _a, _b, U, TeamId, _c, _d, _e, TeamId, TeamUsers, Points, TeamScore, UserScore, Score, Winner, FirstId, Leader, Members, Stat, OpponentScore, _f, _g, _h, OtherTeam, OtherUsers, OtherWinner, OtherTeamScore, OtherUserScore, Rankings, AllIds, _j, Rankings_1, Rank, _k, _l, Mid, Users, UserMap, Ops, I, Team, Rank, _m, _o, MemberId, User, Data, Entry;
        var _p;
        return __generator(this, function (_q) {
            switch (_q.label) {
                case 0: return [4 /*yield*/, Matches_1.Match.find({
                        tournamentid: TournamentId,
                        phaseid: PhaseId,
                        groupid: GroupId,
                        status: { $in: [Config_1.TournamentMatchStatus.Closed, Config_1.TournamentMatchStatus.GameFinished] },
                    }).lean()];
                case 1:
                    Matches = _q.sent();
                    Stats = new Map();
                    _i = 0, Matches_2 = Matches;
                    _q.label = 2;
                case 2:
                    if (!(_i < Matches_2.length)) return [3 /*break*/, 8];
                    Match_1 = Matches_2[_i];
                    Teams = new Map();
                    for (_a = 0, _b = Match_1.users; _a < _b.length; _a++) {
                        U = _b[_a];
                        TeamId = U["@team-id"];
                        if (!TeamId)
                            continue;
                        if (!Teams.has(TeamId))
                            Teams.set(TeamId, []);
                        Teams.get(TeamId).push(U);
                    }
                    _c = 0, _d = Teams.entries();
                    _q.label = 3;
                case 3:
                    if (!(_c < _d.length)) return [3 /*break*/, 7];
                    _e = _d[_c], TeamId = _e[0], TeamUsers = _e[1];
                    if (TeamUsers.length === 0)
                        return [3 /*break*/, 6];
                    Points = parseInt(TeamUsers[0]["@match-points"] || "0");
                    TeamScore = parseInt(TeamUsers[0]["@team-score"] || "0");
                    UserScore = parseInt(TeamUsers[0]["@user-score"] || "0");
                    Score = Math.max(TeamScore, UserScore);
                    Winner = TeamUsers.some(function (U) { return U["@match-winner"] === "1"; });
                    FirstId = TeamUsers[0]["@user-id"];
                    return [4 /*yield*/, GetLeaderId(FirstId, TournamentId)];
                case 4:
                    Leader = _q.sent();
                    return [4 /*yield*/, GetAllPartyMembers(Leader, TournamentId)];
                case 5:
                    Members = _q.sent();
                    if (!Stats.has(Leader)) {
                        Stats.set(Leader, {
                            Points: 0,
                            Wins: 0,
                            Loses: 0,
                            Rounds: 0,
                            Members: Members,
                            GameWins: 0,
                            GameLoses: 0,
                            LoseWeight: 0,
                        });
                    }
                    Stat = Stats.get(Leader);
                    Stat.Rounds += 1;
                    if (Winner) {
                        Stat.Wins += 1;
                        Stat.Points += Points > 0 ? Points : 1;
                        Stat.GameWins += Score > 0 ? Score : 1;
                    }
                    else {
                        Stat.Loses += 1;
                        OpponentScore = 0;
                        for (_f = 0, _g = Teams.entries(); _f < _g.length; _f++) {
                            _h = _g[_f], OtherTeam = _h[0], OtherUsers = _h[1];
                            if (OtherTeam !== TeamId) {
                                OtherWinner = OtherUsers.some(function (U) { return U["@match-winner"] === "1"; });
                                if (OtherWinner) {
                                    OtherTeamScore = parseInt(OtherUsers[0]["@team-score"] || "0");
                                    OtherUserScore = parseInt(OtherUsers[0]["@user-score"] || "0");
                                    OpponentScore = Math.max(OtherTeamScore, OtherUserScore);
                                    break;
                                }
                            }
                        }
                        Stat.GameLoses += OpponentScore > 0 ? OpponentScore : 1;
                        Stat.LoseWeight += Stat.Rounds;
                    }
                    _q.label = 6;
                case 6:
                    _c++;
                    return [3 /*break*/, 3];
                case 7:
                    _i++;
                    return [3 /*break*/, 2];
                case 8:
                    Rankings = Array.from(Stats.entries()).map(function (_a) {
                        var Leader = _a[0], Stat = _a[1];
                        return ({
                            Leader: Leader,
                            Members: Stat.Members,
                            Points: Stat.Points,
                            Wins: Stat.Wins,
                            Loses: Stat.Loses,
                            Rounds: Stat.Rounds,
                            GameWins: Stat.GameWins,
                            GameLoses: Stat.GameLoses,
                            LoseWeight: Stat.LoseWeight,
                        });
                    });
                    Rankings.sort(function (A, B) {
                        if (B.Points !== A.Points)
                            return B.Points - A.Points;
                        if (B.Wins !== A.Wins)
                            return B.Wins - A.Wins;
                        if (A.Loses !== B.Loses)
                            return A.Loses - B.Loses;
                        if (B.GameWins !== A.GameWins)
                            return B.GameWins - A.GameWins;
                        if (A.GameLoses !== B.GameLoses)
                            return A.GameLoses - B.GameLoses;
                        if (A.LoseWeight !== B.LoseWeight)
                            return A.LoseWeight - B.LoseWeight;
                        return 0;
                    });
                    AllIds = new Set();
                    for (_j = 0, Rankings_1 = Rankings; _j < Rankings_1.length; _j++) {
                        Rank = Rankings_1[_j];
                        for (_k = 0, _l = Rank.Members; _k < _l.length; _k++) {
                            Mid = _l[_k];
                            AllIds.add(Mid);
                        }
                    }
                    return [4 /*yield*/, BackboneUser_1.BackboneUser.find({ UserId: { $in: Array.from(AllIds) } }).lean()];
                case 9:
                    Users = _q.sent();
                    UserMap = new Map(Users.map(function (U) { return [U.UserId, U]; }));
                    Ops = [];
                    for (I = 0; I < Rankings.length; I++) {
                        Team = Rankings[I];
                        Rank = I + 1;
                        for (_m = 0, _o = Team.Members; _m < _o.length; _m++) {
                            MemberId = _o[_m];
                            User = UserMap.get(MemberId);
                            if (!User)
                                continue;
                            Data = User.Tournaments.get
                                ? User.Tournaments.get(TournamentId)
                                : (0, GetTournamentData_1.getTournamentData)(User.Tournaments, TournamentId);
                            if (!Data)
                                continue;
                            if (!Data.UserPosition)
                                Data.UserPosition = [];
                            Entry = Data.UserPosition.find(function (P) { return P.phaseid === PhaseId && P.groupid === GroupId; });
                            if (!Entry) {
                                Entry = {
                                    phaseid: PhaseId,
                                    rankposition: Rank,
                                    sameposition: 0,
                                    matchloses: Team.Loses,
                                    totalpoints: Team.Points,
                                    totalrounds: Team.Rounds,
                                    groupid: GroupId,
                                };
                                Data.UserPosition.push(Entry);
                            }
                            else {
                                Entry.rankposition = Rank;
                                Entry.sameposition = 0;
                                Entry.matchloses = Team.Loses;
                                Entry.totalpoints = Team.Points;
                                Entry.totalrounds = Team.Rounds;
                            }
                            Ops.push({
                                updateOne: {
                                    filter: { UserId: MemberId },
                                    update: { $set: (_p = {}, _p["Tournaments.".concat(TournamentId)] = Data, _p) },
                                },
                            });
                        }
                    }
                    if (!(Ops.length > 0)) return [3 /*break*/, 11];
                    return [4 /*yield*/, BackboneUser_1.BackboneUser.bulkWrite(Ops)];
                case 10:
                    _q.sent();
                    _q.label = 11;
                case 11: return [2 /*return*/];
            }
        });
    });
}
function CheckPhases(T) {
    return __awaiter(this, void 0, void 0, function () {
        var Now, Current, Phase, Next, NextPhase, QualTime, ShouldQual, TypeNum, Type, Delay, Updated;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    Now = new Date();
                    if (!T.NextPhaseStarted || Now < T.NextPhaseStarted)
                        return [2 /*return*/];
                    Current = T.CurrentPhaseId;
                    Phase = T.Phases[Current - 1];
                    if (!Phase)
                        return [2 /*return*/];
                    Next = Current + 1;
                    NextPhase = T.Phases[Next - 1];
                    if (!NextPhase)
                        return [2 /*return*/];
                    QualTime = new Date(T.NextPhaseStarted.getTime() - 2 * 60 * 1000);
                    ShouldQual = Now >= QualTime;
                    TypeNum = Number(Phase.PhaseType) || Config_1.TournamentPhaseType.SingleEliminationBracket;
                    Type = Config_1.TournamentPhaseType[TypeNum];
                    if (!((Type === "RoundRobin" || Type === "Arena") && ShouldQual && Phase.IsPhase && Phase.GroupCount)) return [3 /*break*/, 2];
                    return [4 /*yield*/, QualifyGroups(T, Current, Next)];
                case 1:
                    _a.sent();
                    _a.label = 2;
                case 2: return [4 /*yield*/, (0, Properties_1.GetNextPhaseStarted)(T, Next)];
                case 3:
                    Delay = _a.sent();
                    return [4 /*yield*/, Tournament_1.Tournament.updateOne({ TournamentId: T.TournamentId }, { $set: { CurrentPhaseId: Next, CurrentPhaseStarted: new Date(), NextPhaseStarted: new Date(Date.now() + Delay) } })];
                case 4:
                    _a.sent();
                    return [4 /*yield*/, Tournament_1.Tournament.findOne({ TournamentId: T.TournamentId })];
                case 5:
                    Updated = _a.sent();
                    if (!Updated) return [3 /*break*/, 7];
                    return [4 /*yield*/, (0, GetMatches_1.GenerateBracketMatches)(Updated)];
                case 6:
                    _a.sent();
                    _a.label = 7;
                case 7: return [2 /*return*/];
            }
        });
    });
}
function QualifyGroups(T, Current, Next) {
    return __awaiter(this, void 0, void 0, function () {
        var CurrentPhase, NextPhase, Groups, NextMax, PerGroup, Promises, G;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    CurrentPhase = T.Phases[Current - 1];
                    NextPhase = T.Phases[Next - 1];
                    if (!CurrentPhase.IsPhase || !CurrentPhase.GroupCount || !NextPhase)
                        return [2 /*return*/];
                    Groups = CurrentPhase.GroupCount;
                    NextMax = NextPhase.MaxTeams || 0;
                    PerGroup = Math.floor(NextMax / Groups);
                    Promises = [];
                    for (G = 1; G <= Groups; G++) {
                        Promises.push(QualifyTop(T.TournamentId.toString(), Current, G, PerGroup));
                    }
                    return [4 /*yield*/, Promise.all(Promises)];
                case 1:
                    _a.sent();
                    return [2 /*return*/];
            }
        });
    });
}
function QualifyTop(TournamentId, PhaseId, GroupId, Count) {
    return __awaiter(this, void 0, void 0, function () {
        var Users, TeamMap, Done, _i, Users_1, User, Leader, LeaderUser, Data, Pos, Members, Sorted, Qualified, Eliminated, QualIds, _a, Qualified_1, Team, _b, _c, Mid, ElimIds, _d, Eliminated_1, Team, _e, _f, Mid, AllIds, AllUsers, Ops, _g, AllUsers_1, User, Data;
        var _h, _j, _k;
        var _l;
        return __generator(this, function (_m) {
            switch (_m.label) {
                case 0: return [4 /*yield*/, UpdatePositions(TournamentId, PhaseId, GroupId)];
                case 1:
                    _m.sent();
                    return [4 /*yield*/, BackboneUser_1.BackboneUser.find((_h = {},
                            _h["Tournaments.".concat(TournamentId, ".SignedUp")] = true,
                            _h["Tournaments.".concat(TournamentId, ".UserPosition")] = { $elemMatch: { phaseid: PhaseId, groupid: GroupId } },
                            _h)).lean()];
                case 2:
                    Users = _m.sent();
                    TeamMap = new Map();
                    Done = new Set();
                    _i = 0, Users_1 = Users;
                    _m.label = 3;
                case 3:
                    if (!(_i < Users_1.length)) return [3 /*break*/, 8];
                    User = Users_1[_i];
                    return [4 /*yield*/, GetLeaderId(User.UserId, TournamentId)];
                case 4:
                    Leader = _m.sent();
                    if (Done.has(Leader))
                        return [3 /*break*/, 7];
                    Done.add(Leader);
                    return [4 /*yield*/, BackboneUser_1.BackboneUser.findOne({ UserId: Leader }).lean()];
                case 5:
                    LeaderUser = _m.sent();
                    if (!LeaderUser)
                        return [3 /*break*/, 7];
                    Data = LeaderUser.Tournaments.get
                        ? LeaderUser.Tournaments.get(TournamentId)
                        : (0, GetTournamentData_1.getTournamentData)(User.Tournaments, TournamentId);
                    if (!Data)
                        return [3 /*break*/, 7];
                    Pos = (_l = Data.UserPosition) === null || _l === void 0 ? void 0 : _l.find(function (P) { return P.phaseid === PhaseId && P.groupid === GroupId; });
                    if (!Pos)
                        return [3 /*break*/, 7];
                    return [4 /*yield*/, GetAllPartyMembers(Leader, TournamentId)];
                case 6:
                    Members = _m.sent();
                    TeamMap.set(Leader, {
                        Leader: Leader,
                        Members: Members,
                        Rank: Pos.rankposition || 9999,
                        Points: Pos.totalpoints || 0,
                        Loses: Pos.matchloses || 0,
                        Rounds: Pos.totalrounds || 0,
                    });
                    _m.label = 7;
                case 7:
                    _i++;
                    return [3 /*break*/, 3];
                case 8:
                    Sorted = Array.from(TeamMap.values()).sort(function (A, B) {
                        if (A.Rank !== B.Rank)
                            return A.Rank - B.Rank;
                        if (A.Points !== B.Points)
                            return B.Points - A.Points;
                        if (A.Loses !== B.Loses)
                            return A.Loses - B.Loses;
                        return B.Rounds - A.Rounds;
                    });
                    Qualified = Sorted.slice(0, Math.min(Count, Sorted.length));
                    Eliminated = Sorted.slice(Qualified.length);
                    QualIds = new Set();
                    for (_a = 0, Qualified_1 = Qualified; _a < Qualified_1.length; _a++) {
                        Team = Qualified_1[_a];
                        for (_b = 0, _c = Team.Members; _b < _c.length; _b++) {
                            Mid = _c[_b];
                            QualIds.add(Mid);
                        }
                    }
                    ElimIds = new Set();
                    for (_d = 0, Eliminated_1 = Eliminated; _d < Eliminated_1.length; _d++) {
                        Team = Eliminated_1[_d];
                        for (_e = 0, _f = Team.Members; _e < _f.length; _e++) {
                            Mid = _f[_e];
                            ElimIds.add(Mid);
                        }
                    }
                    AllIds = new Set(__spreadArray(__spreadArray([], QualIds, true), ElimIds, true));
                    return [4 /*yield*/, BackboneUser_1.BackboneUser.find({ UserId: { $in: Array.from(AllIds) } }).lean()];
                case 9:
                    AllUsers = _m.sent();
                    Ops = [];
                    for (_g = 0, AllUsers_1 = AllUsers; _g < AllUsers_1.length; _g++) {
                        User = AllUsers_1[_g];
                        Data = User.Tournaments.get
                            ? User.Tournaments.get(TournamentId)
                            : (0, GetTournamentData_1.getTournamentData)(User.Tournaments, TournamentId);
                        if (!Data)
                            continue;
                        if (QualIds.has(User.UserId)) {
                            Data.KnockedOut = false;
                            Ops.push({
                                updateOne: {
                                    filter: { UserId: User.UserId },
                                    update: { $set: (_j = {}, _j["Tournaments.".concat(TournamentId)] = Data, _j) },
                                },
                            });
                        }
                        else if (ElimIds.has(User.UserId)) {
                            Data.KnockedOut = true;
                            Data.UserMatch = null;
                            Ops.push({
                                updateOne: {
                                    filter: { UserId: User.UserId },
                                    update: { $set: (_k = {}, _k["Tournaments.".concat(TournamentId)] = Data, _k) },
                                },
                            });
                        }
                    }
                    if (!(Ops.length > 0)) return [3 /*break*/, 11];
                    return [4 /*yield*/, BackboneUser_1.BackboneUser.bulkWrite(Ops)];
                case 10:
                    _m.sent();
                    _m.label = 11;
                case 11: return [2 /*return*/];
            }
        });
    });
}
function QualifyPhase(User, Tournament) {
    return __awaiter(this, void 0, void 0, function () {
        var Info, PhaseId, PhaseConfig, TypeNum, Type, DbMatch, RoundId, GroupId, TournamentId, AllTeams, _i, _a, U, TeamScores, _loop_1, _b, AllTeams_1, TeamId, Sorted, Winners, Losers, TopScore, TopWinner, _c, Sorted_1, TeamId, Data, WinIds, LoseIds, _d, _e, U, WinMembers, _f, WinIds_1, Id, Members, _g, Members_1, Mid, LoseMembers, _h, LoseIds_1, Id, Members, _j, Members_2, Mid, Updated, MatchCopy, TotalRounds, IsLast, NextMatch, NextCopy, WinOps, _k, WinMembers_1, Id, UserDoc, Data, Has, LoseOps, _l, LoseMembers_1, Id, UserDoc, Data, Has, IsFinalPhase, AllDone, TopUsers, TeamMap, _m, TopUsers_1, TopUser, Data, Pos, Members, Leader, Sorted_2, WinTeam, TourWinners, _o, _p, Mid, WinUser;
        var _q, _r, _s;
        var _t;
        return __generator(this, function (_u) {
            switch (_u.label) {
                case 0:
                    Info = User.Tournaments.get(Tournament.TournamentId.toString());
                    if (!Info || !Info.UserMatch)
                        return [2 /*return*/];
                    PhaseId = Tournament.CurrentPhaseId || 1;
                    PhaseConfig = Tournament.Phases[PhaseId - 1];
                    if (!PhaseConfig)
                        return [2 /*return*/];
                    TypeNum = Number(PhaseConfig.PhaseType) || Config_1.TournamentPhaseType.SingleEliminationBracket;
                    Type = Config_1.TournamentPhaseType[TypeNum];
                    if (Type !== "RoundRobin" && Type !== "Arena")
                        return [2 /*return*/];
                    return [4 /*yield*/, Matches_1.Match.findOne({ id: Info.UserMatch.id }).lean()];
                case 1:
                    DbMatch = _u.sent();
                    if (!DbMatch)
                        return [2 /*return*/];
                    RoundId = DbMatch.roundid;
                    GroupId = DbMatch.groupid;
                    TournamentId = Tournament.TournamentId.toString();
                    AllTeams = new Set();
                    for (_i = 0, _a = DbMatch.users; _i < _a.length; _i++) {
                        U = _a[_i];
                        if (U["@team-id"])
                            AllTeams.add(U["@team-id"]);
                    }
                    TeamScores = new Map();
                    _loop_1 = function (TeamId) {
                        var TeamUsers = DbMatch.users.filter(function (U) { return U["@team-id"] === TeamId; });
                        var HasWinner = TeamUsers.some(function (U) { return U["@match-winner"] === "1"; });
                        var Score = TeamUsers.reduce(function (Sum, U) { return Sum + parseInt(U["@team-score"] || "0"); }, 0);
                        TeamScores.set(TeamId, { Score: Score, HasWinner: HasWinner });
                    };
                    for (_b = 0, AllTeams_1 = AllTeams; _b < AllTeams_1.length; _b++) {
                        TeamId = AllTeams_1[_b];
                        _loop_1(TeamId);
                    }
                    Sorted = Array.from(TeamScores.entries())
                        .sort(function (A, B) {
                        if (A[1].HasWinner !== B[1].HasWinner)
                            return A[1].HasWinner ? -1 : 1;
                        return B[1].Score - A[1].Score;
                    })
                        .map(function (_a) {
                        var TeamId = _a[0];
                        return TeamId;
                    });
                    Winners = [];
                    Losers = [];
                    if (Sorted.length > 0) {
                        TopScore = TeamScores.get(Sorted[0]).Score;
                        TopWinner = TeamScores.get(Sorted[0]).HasWinner;
                        for (_c = 0, Sorted_1 = Sorted; _c < Sorted_1.length; _c++) {
                            TeamId = Sorted_1[_c];
                            Data = TeamScores.get(TeamId);
                            if (Data.Score === TopScore && Data.HasWinner === TopWinner) {
                                Winners.push(TeamId);
                            }
                            else {
                                Losers.push(TeamId);
                            }
                        }
                    }
                    WinIds = new Set();
                    LoseIds = new Set();
                    for (_d = 0, _e = DbMatch.users; _d < _e.length; _d++) {
                        U = _e[_d];
                        if (Winners.includes(U["@team-id"])) {
                            WinIds.add(U["@user-id"]);
                            U["@match-points"] = "1";
                            U["@match-winner"] = "1";
                            if (!U["@team-score"] || U["@team-score"] === "0")
                                U["@team-score"] = "1";
                        }
                        else if (Losers.includes(U["@team-id"])) {
                            LoseIds.add(U["@user-id"]);
                            U["@match-points"] = "0";
                            U["@match-winner"] = "0";
                            if (!U["@team-score"])
                                U["@team-score"] = "0";
                        }
                    }
                    WinMembers = new Set();
                    _f = 0, WinIds_1 = WinIds;
                    _u.label = 2;
                case 2:
                    if (!(_f < WinIds_1.length)) return [3 /*break*/, 5];
                    Id = WinIds_1[_f];
                    return [4 /*yield*/, GetAllPartyMembers(Id, TournamentId)];
                case 3:
                    Members = _u.sent();
                    for (_g = 0, Members_1 = Members; _g < Members_1.length; _g++) {
                        Mid = Members_1[_g];
                        WinMembers.add(Mid);
                    }
                    _u.label = 4;
                case 4:
                    _f++;
                    return [3 /*break*/, 2];
                case 5:
                    LoseMembers = new Set();
                    _h = 0, LoseIds_1 = LoseIds;
                    _u.label = 6;
                case 6:
                    if (!(_h < LoseIds_1.length)) return [3 /*break*/, 9];
                    Id = LoseIds_1[_h];
                    return [4 /*yield*/, GetAllPartyMembers(Id, TournamentId)];
                case 7:
                    Members = _u.sent();
                    for (_j = 0, Members_2 = Members; _j < Members_2.length; _j++) {
                        Mid = Members_2[_j];
                        LoseMembers.add(Mid);
                    }
                    _u.label = 8;
                case 8:
                    _h++;
                    return [3 /*break*/, 6];
                case 9: return [4 /*yield*/, Matches_1.Match.updateOne({ id: DbMatch.id }, { $set: { status: Config_1.TournamentMatchStatus.Closed, users: DbMatch.users } })];
                case 10:
                    _u.sent();
                    return [4 /*yield*/, Matches_1.Match.findOne({ id: DbMatch.id }).lean()];
                case 11:
                    Updated = _u.sent();
                    if (!Updated)
                        return [2 /*return*/];
                    MatchCopy = {
                        id: Updated.id,
                        secret: Updated.secret,
                        deadline: Updated.deadline,
                        matchid: Updated.matchid,
                        phaseid: Updated.phaseid,
                        groupid: Updated.groupid,
                        roundid: Updated.roundid,
                        playedgamecount: Updated.playedgamecount,
                        status: Updated.status,
                        tournamentid: Updated.tournamentid,
                        users: Updated.users,
                    };
                    return [4 /*yield*/, UpdatePositions(TournamentId, PhaseId, GroupId)];
                case 12:
                    _u.sent();
                    TotalRounds = PhaseConfig.RoundCount || Tournament.RoundCount;
                    IsLast = RoundId === TotalRounds;
                    NextMatch = null;
                    if (!!IsLast) return [3 /*break*/, 14];
                    return [4 /*yield*/, Matches_1.Match.findOne({
                            tournamentid: TournamentId,
                            phaseid: PhaseId,
                            groupid: GroupId,
                            roundid: RoundId + 1,
                            "users.@user-id": { $in: Array.from(WinMembers) },
                            status: { $nin: [Config_1.TournamentMatchStatus.Closed, Config_1.TournamentMatchStatus.GameFinished] },
                        })
                            .sort({ matchid: 1 })
                            .lean()];
                case 13:
                    NextMatch = _u.sent();
                    _u.label = 14;
                case 14:
                    NextCopy = NextMatch ? __assign(__assign({}, JSON.parse(JSON.stringify(NextMatch))), { deadline: NextMatch.deadline }) : null;
                    WinOps = [];
                    _k = 0, WinMembers_1 = WinMembers;
                    _u.label = 15;
                case 15:
                    if (!(_k < WinMembers_1.length)) return [3 /*break*/, 18];
                    Id = WinMembers_1[_k];
                    return [4 /*yield*/, BackboneUser_1.BackboneUser.findOne({ UserId: Id }).lean()];
                case 16:
                    UserDoc = _u.sent();
                    if (!UserDoc)
                        return [3 /*break*/, 17];
                    Data = UserDoc.Tournaments.get
                        ? UserDoc.Tournaments.get(TournamentId)
                        : (0, GetTournamentData_1.getTournamentData)(User.Tournaments, TournamentId);
                    if (!Data)
                        return [3 /*break*/, 17];
                    if (!Data.UserMatches)
                        Data.UserMatches = [];
                    Has = Data.UserMatches.some(function (M) { return M.id === MatchCopy.id; });
                    if (!Has)
                        Data.UserMatches.push(MatchCopy);
                    Data.UserMatch = NextCopy;
                    WinOps.push({
                        updateOne: {
                            filter: { UserId: Id },
                            update: { $set: (_q = {}, _q["Tournaments.".concat(TournamentId)] = Data, _q) },
                        },
                    });
                    _u.label = 17;
                case 17:
                    _k++;
                    return [3 /*break*/, 15];
                case 18:
                    LoseOps = [];
                    _l = 0, LoseMembers_1 = LoseMembers;
                    _u.label = 19;
                case 19:
                    if (!(_l < LoseMembers_1.length)) return [3 /*break*/, 22];
                    Id = LoseMembers_1[_l];
                    return [4 /*yield*/, BackboneUser_1.BackboneUser.findOne({ UserId: Id }).lean()];
                case 20:
                    UserDoc = _u.sent();
                    if (!UserDoc)
                        return [3 /*break*/, 21];
                    Data = UserDoc.Tournaments.get
                        ? UserDoc.Tournaments.get(TournamentId)
                        : (0, GetTournamentData_1.getTournamentData)(User.Tournaments, TournamentId);
                    if (!Data)
                        return [3 /*break*/, 21];
                    if (!Data.UserMatches)
                        Data.UserMatches = [];
                    Has = Data.UserMatches.some(function (M) { return M.id === MatchCopy.id; });
                    if (!Has)
                        Data.UserMatches.push(MatchCopy);
                    Data.UserMatch = null;
                    LoseOps.push({
                        updateOne: {
                            filter: { UserId: Id },
                            update: { $set: (_r = {}, _r["Tournaments.".concat(TournamentId)] = Data, _r) },
                        },
                    });
                    _u.label = 21;
                case 21:
                    _l++;
                    return [3 /*break*/, 19];
                case 22:
                    if (!(WinOps.length > 0)) return [3 /*break*/, 24];
                    return [4 /*yield*/, BackboneUser_1.BackboneUser.bulkWrite(WinOps)];
                case 23:
                    _u.sent();
                    _u.label = 24;
                case 24:
                    if (!(LoseOps.length > 0)) return [3 /*break*/, 26];
                    return [4 /*yield*/, BackboneUser_1.BackboneUser.bulkWrite(LoseOps)];
                case 25:
                    _u.sent();
                    _u.label = 26;
                case 26:
                    IsFinalPhase = PhaseId === Tournament.Phases.length;
                    if (!(IsFinalPhase && IsLast)) return [3 /*break*/, 40];
                    return [4 /*yield*/, Matches_1.Match.countDocuments({
                            tournamentid: TournamentId,
                            phaseid: PhaseId,
                            groupid: GroupId,
                            roundid: RoundId,
                            status: { $nin: [Config_1.TournamentMatchStatus.Closed, Config_1.TournamentMatchStatus.GameFinished] },
                        })];
                case 27:
                    AllDone = (_u.sent()) === 0;
                    if (!AllDone) return [3 /*break*/, 40];
                    return [4 /*yield*/, UpdatePositions(TournamentId, PhaseId, GroupId)];
                case 28:
                    _u.sent();
                    return [4 /*yield*/, BackboneUser_1.BackboneUser.find((_s = {},
                            _s["Tournaments.".concat(TournamentId, ".SignedUp")] = true,
                            _s["Tournaments.".concat(TournamentId, ".UserPosition")] = { $elemMatch: { phaseid: PhaseId, groupid: GroupId } },
                            _s)).lean()];
                case 29:
                    TopUsers = _u.sent();
                    TeamMap = new Map();
                    _m = 0, TopUsers_1 = TopUsers;
                    _u.label = 30;
                case 30:
                    if (!(_m < TopUsers_1.length)) return [3 /*break*/, 34];
                    TopUser = TopUsers_1[_m];
                    Data = TopUser.Tournaments.get
                        ? TopUser.Tournaments.get(TournamentId)
                        : (0, GetTournamentData_1.getTournamentData)(User.Tournaments, TournamentId);
                    Pos = (_t = Data === null || Data === void 0 ? void 0 : Data.UserPosition) === null || _t === void 0 ? void 0 : _t.find(function (P) { return P.phaseid === PhaseId && P.groupid === GroupId; });
                    if (!Pos)
                        return [3 /*break*/, 33];
                    return [4 /*yield*/, GetAllPartyMembers(TopUser.UserId, TournamentId)];
                case 31:
                    Members = _u.sent();
                    return [4 /*yield*/, GetLeaderId(TopUser.UserId, TournamentId)];
                case 32:
                    Leader = _u.sent();
                    if (!TeamMap.has(Leader)) {
                        TeamMap.set(Leader, {
                            Leader: Leader,
                            Members: Members,
                            Rank: Pos.rankposition || 9999,
                            Points: Pos.totalpoints || 0,
                            Loses: Pos.matchloses || 0,
                        });
                    }
                    _u.label = 33;
                case 33:
                    _m++;
                    return [3 /*break*/, 30];
                case 34:
                    Sorted_2 = Array.from(TeamMap.values()).sort(function (A, B) {
                        if (A.Rank !== B.Rank)
                            return A.Rank - B.Rank;
                        if (A.Points !== B.Points)
                            return B.Points - A.Points;
                        return A.Loses - B.Loses;
                    });
                    if (!(Sorted_2.length > 0)) return [3 /*break*/, 40];
                    WinTeam = Sorted_2[0];
                    TourWinners = [];
                    _o = 0, _p = WinTeam.Members;
                    _u.label = 35;
                case 35:
                    if (!(_o < _p.length)) return [3 /*break*/, 38];
                    Mid = _p[_o];
                    return [4 /*yield*/, BackboneUser_1.BackboneUser.findOne({ UserId: Mid }).lean()];
                case 36:
                    WinUser = _u.sent();
                    if (WinUser)
                        TourWinners.push({ nick: WinUser.Username, userId: Mid });
                    _u.label = 37;
                case 37:
                    _o++;
                    return [3 /*break*/, 35];
                case 38:
                    if (!(TourWinners.length > 0)) return [3 /*break*/, 40];
                    return [4 /*yield*/, Tournament.updateOne({ TournamentId: Tournament.TournamentId }, { $addToSet: { Winners: { $each: TourWinners } }, $set: { Status: Config_1.TournamentStatus.Finished } })];
                case 39:
                    _u.sent();
                    _u.label = 40;
                case 40: return [2 /*return*/];
            }
        });
    });
}
