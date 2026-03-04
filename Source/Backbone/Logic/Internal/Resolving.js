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
Object.defineProperty(exports, "__esModule", { value: true });
exports.ResolveMatches = ResolveMatches;
exports.StartLoop = StartLoop;
var crypto = require("crypto");
var BackboneUser_1 = require("../../../Models/BackboneUser");
var Config_1 = require("../../Config");
var Matches_1 = require("../../../Models/Matches");
var Phase_1 = require("./Phase");
var Rules_1 = require("../../Settings/Rules");
var GetMatches_1 = require("../GetMatches");
var Phase_2 = require("./Phase");
var Tournament_1 = require("../../../Models/Tournament");
var GetTournamentData_1 = require("../../../Modules/GetTournamentData");
function GetExpectedRoundCount(Tournament, PhaseId, GroupId) {
    return __awaiter(this, void 0, void 0, function () {
        var PhaseConfig, TypeNum, PhaseType, AllMatches;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    PhaseConfig = Tournament.Phases[PhaseId - 1];
                    if (!PhaseConfig)
                        return [2 /*return*/, 0];
                    TypeNum = Number(PhaseConfig.PhaseType) || Config_1.TournamentPhaseType.SingleEliminationBracket;
                    PhaseType = Config_1.TournamentPhaseType[TypeNum];
                    if (PhaseType === "RoundRobin" || PhaseType === "Arena") {
                        return [2 /*return*/, PhaseConfig.RoundCount || Tournament.RoundCount];
                    }
                    return [4 /*yield*/, Matches_1.Match.find({
                            tournamentid: Tournament.TournamentId.toString(),
                            phaseid: PhaseId,
                            groupid: GroupId,
                        })
                            .select("roundid")
                            .lean()];
                case 1:
                    AllMatches = _a.sent();
                    if (AllMatches.length === 0)
                        return [2 /*return*/, 0];
                    return [2 /*return*/, Math.max.apply(Math, AllMatches.map(function (M) { return M.roundid; }))];
            }
        });
    });
}
function CreateNotPlayedMatch(UserId, Tournament, PhaseId, GroupId, RoundId) {
    return __awaiter(this, void 0, void 0, function () {
        var TournamentId, User, UserInfo, ExistingMatch, AlreadyInHistory, PartyIds, _i, _a, Member, PhaseConfig, TypeNum, PhaseType, ExistingRound, NextMatchId, MatchIdString, Users, Secret, Deadline, NewMatch, MatchCopy_1, AllPartyMembers, UpdateOps, Err_1;
        var _b;
        return __generator(this, function (_c) {
            switch (_c.label) {
                case 0:
                    TournamentId = Tournament.TournamentId.toString();
                    return [4 /*yield*/, BackboneUser_1.BackboneUser.findOne({ UserId: UserId }).lean()];
                case 1:
                    User = _c.sent();
                    if (!User)
                        return [2 /*return*/];
                    UserInfo = User.Tournaments.get
                        ? User.Tournaments.get(TournamentId)
                        : (0, GetTournamentData_1.getTournamentData)(User.Tournaments, TournamentId);
                    if (!UserInfo)
                        return [2 /*return*/];
                    return [4 /*yield*/, Matches_1.Match.findOne({
                            tournamentid: TournamentId,
                            phaseid: PhaseId,
                            groupid: GroupId,
                            roundid: RoundId,
                            "users.@user-id": UserId,
                        }).lean()];
                case 2:
                    ExistingMatch = _c.sent();
                    if (ExistingMatch)
                        return [2 /*return*/];
                    AlreadyInHistory = (_b = UserInfo.UserMatches) === null || _b === void 0 ? void 0 : _b.some(function (M) { return M.phaseid === PhaseId && M.groupid === GroupId && M.roundid === RoundId; });
                    if (AlreadyInHistory)
                        return [2 /*return*/];
                    PartyIds = new Set([UserId]);
                    if (UserInfo.PartyMembers) {
                        for (_i = 0, _a = UserInfo.PartyMembers; _i < _a.length; _i++) {
                            Member = _a[_i];
                            if (Member === null || Member === void 0 ? void 0 : Member.UserId)
                                PartyIds.add(Member.UserId);
                        }
                    }
                    PhaseConfig = Tournament.Phases[PhaseId - 1];
                    TypeNum = Number(PhaseConfig.PhaseType) || Config_1.TournamentPhaseType.SingleEliminationBracket;
                    PhaseType = Config_1.TournamentPhaseType[TypeNum];
                    return [4 /*yield*/, Matches_1.Match.find({
                            tournamentid: TournamentId,
                            phaseid: PhaseId,
                            groupid: GroupId,
                            roundid: RoundId,
                        })
                            .select("matchid")
                            .sort({ matchid: -1 })
                            .limit(1)
                            .lean()];
                case 3:
                    ExistingRound = _c.sent();
                    NextMatchId = ExistingRound.length > 0 ? ExistingRound[0].matchid + 1 : 1;
                    MatchIdString = "".concat(Tournament.TournamentId).concat(PhaseId).concat(RoundId);
                    if (PhaseType === "RoundRobin" || PhaseType === "Arena") {
                        MatchIdString += "".concat(GroupId || 0).concat(NextMatchId);
                    }
                    else {
                        MatchIdString += "0".concat(NextMatchId);
                    }
                    Users = Array.from(PartyIds).map(function (Id) {
                        var _a;
                        var UserData = Id === UserId ? User : (_a = UserInfo.PartyMembers) === null || _a === void 0 ? void 0 : _a.find(function (M) { return M.UserId === Id; });
                        return {
                            "@user-id": Id,
                            "@team-id": "1",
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
                    Secret = crypto.randomBytes(32).toString("hex");
                    Deadline = new Date();
                    _c.label = 4;
                case 4:
                    _c.trys.push([4, 9, , 10]);
                    return [4 /*yield*/, Matches_1.Match.create({
                            id: MatchIdString,
                            matchid: NextMatchId,
                            secret: Secret,
                            deadline: Deadline,
                            phaseid: PhaseId,
                            groupid: GroupId,
                            roundid: RoundId,
                            playedgamecount: 0,
                            status: Config_1.TournamentMatchStatus.Closed,
                            tournamentid: TournamentId,
                            users: Users,
                        })];
                case 5:
                    NewMatch = _c.sent();
                    MatchCopy_1 = {
                        id: NewMatch.id,
                        secret: NewMatch.secret,
                        deadline: NewMatch.deadline,
                        matchid: NewMatch.matchid,
                        phaseid: NewMatch.phaseid,
                        groupid: NewMatch.groupid,
                        roundid: NewMatch.roundid,
                        playedgamecount: NewMatch.playedgamecount,
                        status: NewMatch.status,
                        tournamentid: NewMatch.tournamentid,
                        users: NewMatch.users,
                    };
                    return [4 /*yield*/, (0, Phase_1.GetAllPartyMembers)(UserId, TournamentId)];
                case 6:
                    AllPartyMembers = _c.sent();
                    UpdateOps = Array.from(AllPartyMembers).map(function (Id) {
                        var _a, _b;
                        return ({
                            updateOne: {
                                filter: (_a = { UserId: Id }, _a["Tournaments.".concat(TournamentId)] = { $exists: true }, _a),
                                update: {
                                    $push: (_b = {}, _b["Tournaments.".concat(TournamentId, ".UserMatches")] = MatchCopy_1, _b),
                                },
                            },
                        });
                    });
                    if (!(UpdateOps.length > 0)) return [3 /*break*/, 8];
                    return [4 /*yield*/, BackboneUser_1.BackboneUser.bulkWrite(UpdateOps, { ordered: false })];
                case 7:
                    _c.sent();
                    _c.label = 8;
                case 8: return [3 /*break*/, 10];
                case 9:
                    Err_1 = _c.sent();
                    if (Err_1.code !== 11000) {
                        console.error("Error creating not played match:", Err_1);
                    }
                    return [3 /*break*/, 10];
                case 10: return [2 /*return*/];
            }
        });
    });
}
function ProcessExpiredMatch(ExpiredMatch, Tournament, PhaseType) {
    return __awaiter(this, void 0, void 0, function () {
        var PhaseConfig, Configs, Config, Deadline, MatchStartDeadline, TotalGameTime, AdjustedTime, GracePeriod, Now, CheckedInTeams, _i, _a, MatchUser, TeamId, FullyCheckedInTeams, NotCheckedInTeams, _loop_1, _b, _c, _d, TeamId, IsCheckedIn, UniqueTeams, MaxTeams, UpdatedUsers, WinnerUserIds, WinnerUser, UpdatedUsers, MatchCopy_2, AllUserIds, AllPartyMembers_1, _e, AllUserIds_1, UserId, Members, UpdateOps, UpdatedUsers, WinnerUserIds, WinnerUser;
        return __generator(this, function (_f) {
            switch (_f.label) {
                case 0:
                    PhaseConfig = Tournament.Phases[ExpiredMatch.phaseid - 1];
                    if (!PhaseConfig)
                        return [2 /*return*/];
                    Configs = (0, Rules_1.GetRoundConfigs)(Tournament);
                    Config = Configs.get(ExpiredMatch.roundid);
                    if (!Config)
                        return [2 /*return*/];
                    Deadline = new Date(ExpiredMatch.deadline);
                    if (ExpiredMatch.status === Config_1.TournamentMatchStatus.WaitingForOpponent) {
                        MatchStartDeadline = Deadline;
                    }
                    else {
                        TotalGameTime = Config.MaxGameCount * Config.MinGameLength;
                        AdjustedTime = TotalGameTime === Config.MaxLength ? TotalGameTime - 1 : TotalGameTime;
                        MatchStartDeadline = new Date(Deadline.getTime() - AdjustedTime * 60 * 1000 - 15000);
                    }
                    GracePeriod = new Date(MatchStartDeadline.getTime() + 5000);
                    Now = new Date();
                    if (Now < GracePeriod)
                        return [2 /*return*/];
                    CheckedInTeams = new Map();
                    for (_i = 0, _a = ExpiredMatch.users; _i < _a.length; _i++) {
                        MatchUser = _a[_i];
                        TeamId = MatchUser["@team-id"];
                        if (!TeamId)
                            continue;
                        if (!CheckedInTeams.has(TeamId)) {
                            CheckedInTeams.set(TeamId, false);
                        }
                        if (MatchUser["@checked-in"] === "1") {
                            CheckedInTeams.set(TeamId, true);
                        }
                    }
                    FullyCheckedInTeams = [];
                    NotCheckedInTeams = [];
                    _loop_1 = function (TeamId, IsCheckedIn) {
                        var TeamUsers = ExpiredMatch.users.filter(function (U) { return U["@team-id"] === TeamId; });
                        var AllCheckedIn = TeamUsers.every(function (U) { return U["@checked-in"] === "1"; });
                        if (AllCheckedIn && TeamUsers.length > 0) {
                            FullyCheckedInTeams.push(TeamId);
                        }
                        else if (!IsCheckedIn) {
                            NotCheckedInTeams.push(TeamId);
                        }
                    };
                    for (_b = 0, _c = CheckedInTeams.entries(); _b < _c.length; _b++) {
                        _d = _c[_b], TeamId = _d[0], IsCheckedIn = _d[1];
                        _loop_1(TeamId, IsCheckedIn);
                    }
                    UniqueTeams = new Set(ExpiredMatch.users.map(function (U) { return U["@team-id"]; }).filter(function (T) { return T; })).size;
                    MaxTeams = Tournament.MaxPlayersPerMatch || 2;
                    if (!(ExpiredMatch.status === Config_1.TournamentMatchStatus.WaitingForOpponent &&
                        FullyCheckedInTeams.length === 1 &&
                        UniqueTeams < MaxTeams)) return [3 /*break*/, 7];
                    UpdatedUsers = ExpiredMatch.users.map(function (U) {
                        if (FullyCheckedInTeams.includes(U["@team-id"])) {
                            return __assign(__assign({}, U), { "@match-winner": "1", "@match-points": "1", "@team-score": "1" });
                        }
                        else {
                            return __assign(__assign({}, U), { "@match-winner": "0", "@match-points": "0", "@team-score": "0" });
                        }
                    });
                    return [4 /*yield*/, Matches_1.Match.updateOne({ id: ExpiredMatch.id }, { $set: { users: UpdatedUsers, status: Config_1.TournamentMatchStatus.Closed } })];
                case 1:
                    _f.sent();
                    WinnerUserIds = UpdatedUsers.filter(function (U) { return U["@match-winner"] === "1"; }).map(function (U) { return U["@user-id"]; });
                    if (!(WinnerUserIds.length > 0)) return [3 /*break*/, 6];
                    return [4 /*yield*/, BackboneUser_1.BackboneUser.findOne({ UserId: WinnerUserIds[0] })];
                case 2:
                    WinnerUser = _f.sent();
                    if (!WinnerUser) return [3 /*break*/, 6];
                    if (!(PhaseType === "RoundRobin" || PhaseType === "Arena")) return [3 /*break*/, 4];
                    return [4 /*yield*/, (0, Phase_1.QualifyPhase)(WinnerUser, Tournament)];
                case 3:
                    _f.sent();
                    return [3 /*break*/, 6];
                case 4: return [4 /*yield*/, (0, GetMatches_1.Qualify)(WinnerUser, Tournament)];
                case 5:
                    _f.sent();
                    _f.label = 6;
                case 6: return [2 /*return*/];
                case 7:
                    if (!(ExpiredMatch.roundid === 1 && FullyCheckedInTeams.length === 0)) return [3 /*break*/, 15];
                    UpdatedUsers = ExpiredMatch.users.map(function (U) { return (__assign(__assign({}, U), { "@match-winner": "0", "@match-points": "0", "@team-score": "0" })); });
                    return [4 /*yield*/, Matches_1.Match.updateOne({ id: ExpiredMatch.id }, { $set: { users: UpdatedUsers, status: Config_1.TournamentMatchStatus.Closed } })];
                case 8:
                    _f.sent();
                    MatchCopy_2 = {
                        id: ExpiredMatch.id,
                        secret: ExpiredMatch.secret,
                        deadline: ExpiredMatch.deadline,
                        matchid: ExpiredMatch.matchid,
                        phaseid: ExpiredMatch.phaseid,
                        groupid: ExpiredMatch.groupid,
                        roundid: ExpiredMatch.roundid,
                        playedgamecount: ExpiredMatch.playedgamecount,
                        status: Config_1.TournamentMatchStatus.Closed,
                        tournamentid: ExpiredMatch.tournamentid,
                        users: UpdatedUsers,
                    };
                    AllUserIds = ExpiredMatch.users.map(function (U) { return U["@user-id"]; });
                    AllPartyMembers_1 = new Set();
                    _e = 0, AllUserIds_1 = AllUserIds;
                    _f.label = 9;
                case 9:
                    if (!(_e < AllUserIds_1.length)) return [3 /*break*/, 12];
                    UserId = AllUserIds_1[_e];
                    return [4 /*yield*/, (0, Phase_1.GetAllPartyMembers)(UserId, ExpiredMatch.tournamentid)];
                case 10:
                    Members = _f.sent();
                    Members.forEach(function (M) { return AllPartyMembers_1.add(M); });
                    _f.label = 11;
                case 11:
                    _e++;
                    return [3 /*break*/, 9];
                case 12:
                    UpdateOps = Array.from(AllPartyMembers_1).map(function (Id) {
                        var _a, _b, _c;
                        return ({
                            updateOne: {
                                filter: (_a = { UserId: Id }, _a["Tournaments.".concat(ExpiredMatch.tournamentid)] = { $exists: true }, _a),
                                update: {
                                    $set: (_b = {}, _b["Tournaments.".concat(ExpiredMatch.tournamentid, ".UserMatch")] = null, _b),
                                    $push: (_c = {}, _c["Tournaments.".concat(ExpiredMatch.tournamentid, ".UserMatches")] = MatchCopy_2, _c),
                                },
                            },
                        });
                    });
                    if (!(UpdateOps.length > 0)) return [3 /*break*/, 14];
                    return [4 /*yield*/, BackboneUser_1.BackboneUser.bulkWrite(UpdateOps, { ordered: false })];
                case 13:
                    _f.sent();
                    _f.label = 14;
                case 14: return [2 /*return*/];
                case 15:
                    if (!(FullyCheckedInTeams.length > 0 && NotCheckedInTeams.length > 0)) return [3 /*break*/, 21];
                    UpdatedUsers = ExpiredMatch.users.map(function (U) {
                        if (FullyCheckedInTeams.includes(U["@team-id"])) {
                            return __assign(__assign({}, U), { "@match-winner": "1", "@match-points": "1", "@team-score": "1" });
                        }
                        else {
                            return __assign(__assign({}, U), { "@match-winner": "0", "@match-points": "0", "@team-score": "0" });
                        }
                    });
                    return [4 /*yield*/, Matches_1.Match.updateOne({ id: ExpiredMatch.id }, { $set: { users: UpdatedUsers, status: Config_1.TournamentMatchStatus.Closed } })];
                case 16:
                    _f.sent();
                    WinnerUserIds = UpdatedUsers.filter(function (U) { return U["@match-winner"] === "1"; }).map(function (U) { return U["@user-id"]; });
                    if (!(WinnerUserIds.length > 0)) return [3 /*break*/, 21];
                    return [4 /*yield*/, BackboneUser_1.BackboneUser.findOne({ UserId: WinnerUserIds[0] })];
                case 17:
                    WinnerUser = _f.sent();
                    if (!WinnerUser) return [3 /*break*/, 21];
                    if (!(PhaseType === "RoundRobin" || PhaseType === "Arena")) return [3 /*break*/, 19];
                    return [4 /*yield*/, (0, Phase_1.QualifyPhase)(WinnerUser, Tournament)];
                case 18:
                    _f.sent();
                    return [3 /*break*/, 21];
                case 19: return [4 /*yield*/, (0, GetMatches_1.Qualify)(WinnerUser, Tournament)];
                case 20:
                    _f.sent();
                    _f.label = 21;
                case 21: return [2 /*return*/];
            }
        });
    });
}
function HandleNotPlayedMatches(Tournament, PhaseId, PhaseType) {
    return __awaiter(this, void 0, void 0, function () {
        var Now, TournamentId, SignedUpUsers, ProcessedLeaders, _i, SignedUpUsers_1, User, UserInfo, LeaderId, Leader, UserPosition, GroupId, HasActiveMatch, AllUserMatches, PlayedRounds, ExpectedRounds, NextPhaseStart, PhaseStart, PhaseElapsed, TotalPhaseDuration, ExpectedCompletedRounds, ProgressRatio, RoundId;
        var _a, _b, _c;
        var _d;
        return __generator(this, function (_e) {
            switch (_e.label) {
                case 0:
                    if (PhaseType !== "RoundRobin" && PhaseType !== "Arena")
                        return [2 /*return*/];
                    Now = new Date();
                    TournamentId = Tournament.TournamentId.toString();
                    return [4 /*yield*/, BackboneUser_1.BackboneUser.find((_a = {},
                            _a["Tournaments.".concat(TournamentId, ".SignedUp")] = true,
                            _a.$or = [
                                (_b = {}, _b["Tournaments.".concat(TournamentId, ".KnockedOut")] = { $exists: false }, _b),
                                (_c = {}, _c["Tournaments.".concat(TournamentId, ".KnockedOut")] = false, _c),
                            ],
                            _a)).lean()];
                case 1:
                    SignedUpUsers = _e.sent();
                    ProcessedLeaders = new Set();
                    _i = 0, SignedUpUsers_1 = SignedUpUsers;
                    _e.label = 2;
                case 2:
                    if (!(_i < SignedUpUsers_1.length)) return [3 /*break*/, 10];
                    User = SignedUpUsers_1[_i];
                    UserInfo = User.Tournaments.get
                        ? User.Tournaments.get(TournamentId)
                        : (0, GetTournamentData_1.getTournamentData)(User.Tournaments, TournamentId);
                    if (!UserInfo)
                        return [3 /*break*/, 9];
                    LeaderId = User.UserId;
                    if (UserInfo.PartyMembers && Tournament.PartySize > 1) {
                        Leader = UserInfo.PartyMembers.find(function (M) { return M.IsPartyLeader; });
                        if (Leader)
                            LeaderId = Leader.UserId;
                    }
                    if (ProcessedLeaders.has(LeaderId))
                        return [3 /*break*/, 9];
                    ProcessedLeaders.add(LeaderId);
                    UserPosition = (_d = UserInfo.UserPosition) === null || _d === void 0 ? void 0 : _d.find(function (P) { return P.phaseid === PhaseId; });
                    GroupId = (UserPosition === null || UserPosition === void 0 ? void 0 : UserPosition.groupid) || 0;
                    return [4 /*yield*/, Matches_1.Match.exists({
                            tournamentid: TournamentId,
                            phaseid: PhaseId,
                            groupid: GroupId,
                            "users.@user-id": User.UserId,
                            status: {
                                $in: [
                                    Config_1.TournamentMatchStatus.GameInProgress,
                                    Config_1.TournamentMatchStatus.GameReady,
                                    Config_1.TournamentMatchStatus.WaitingForOpponent,
                                ],
                            },
                        })];
                case 3:
                    HasActiveMatch = _e.sent();
                    if (HasActiveMatch)
                        return [3 /*break*/, 9];
                    return [4 /*yield*/, Matches_1.Match.find({
                            tournamentid: TournamentId,
                            phaseid: PhaseId,
                            groupid: GroupId,
                            "users.@user-id": User.UserId,
                        })
                            .select("roundid status")
                            .lean()];
                case 4:
                    AllUserMatches = _e.sent();
                    PlayedRounds = new Set(AllUserMatches.filter(function (M) { return M.status === Config_1.TournamentMatchStatus.Closed || M.status === Config_1.TournamentMatchStatus.GameFinished; }).map(function (M) { return M.roundid; }));
                    return [4 /*yield*/, GetExpectedRoundCount(Tournament, PhaseId, GroupId)];
                case 5:
                    ExpectedRounds = _e.sent();
                    NextPhaseStart = Tournament.NextPhaseStarted || new Date(Date.now() + 24 * 60 * 60 * 1000);
                    PhaseStart = Tournament.CurrentPhaseStarted || new Date(Tournament.StartTime);
                    PhaseElapsed = Now.getTime() - PhaseStart.getTime();
                    TotalPhaseDuration = NextPhaseStart.getTime() - PhaseStart.getTime();
                    ExpectedCompletedRounds = 0;
                    if (TotalPhaseDuration > 0) {
                        ProgressRatio = Math.min(1, PhaseElapsed / TotalPhaseDuration);
                        ExpectedCompletedRounds = Math.floor(ExpectedRounds * ProgressRatio);
                    }
                    RoundId = 2;
                    _e.label = 6;
                case 6:
                    if (!(RoundId <= ExpectedCompletedRounds)) return [3 /*break*/, 9];
                    if (!!PlayedRounds.has(RoundId)) return [3 /*break*/, 8];
                    return [4 /*yield*/, CreateNotPlayedMatch(LeaderId, Tournament, PhaseId, GroupId, RoundId)];
                case 7:
                    _e.sent();
                    _e.label = 8;
                case 8:
                    RoundId++;
                    return [3 /*break*/, 6];
                case 9:
                    _i++;
                    return [3 /*break*/, 2];
                case 10: return [2 /*return*/];
            }
        });
    });
}
function ResolveMatches(Tournament) {
    return __awaiter(this, void 0, void 0, function () {
        var Now, PhaseId, TournamentId, PhaseConfig, TypeNum, PhaseType, AllExpiredMatches, _i, AllExpiredMatches_1, ExpiredMatch;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    Now = new Date();
                    PhaseId = Tournament.CurrentPhaseId || 1;
                    TournamentId = Tournament.TournamentId.toString();
                    PhaseConfig = Tournament.Phases[PhaseId - 1];
                    if (!PhaseConfig)
                        return [2 /*return*/];
                    TypeNum = Number(PhaseConfig.PhaseType) || Config_1.TournamentPhaseType.SingleEliminationBracket;
                    PhaseType = Config_1.TournamentPhaseType[TypeNum];
                    return [4 /*yield*/, Matches_1.Match.find({
                            tournamentid: TournamentId,
                            phaseid: PhaseId,
                            deadline: { $lt: Now },
                            status: { $in: [Config_1.TournamentMatchStatus.GameReady, Config_1.TournamentMatchStatus.WaitingForOpponent] },
                        }).lean()];
                case 1:
                    AllExpiredMatches = _a.sent();
                    _i = 0, AllExpiredMatches_1 = AllExpiredMatches;
                    _a.label = 2;
                case 2:
                    if (!(_i < AllExpiredMatches_1.length)) return [3 /*break*/, 5];
                    ExpiredMatch = AllExpiredMatches_1[_i];
                    return [4 /*yield*/, ProcessExpiredMatch(ExpiredMatch, Tournament, PhaseType)];
                case 3:
                    _a.sent();
                    _a.label = 4;
                case 4:
                    _i++;
                    return [3 /*break*/, 2];
                case 5: return [4 /*yield*/, HandleNotPlayedMatches(Tournament, PhaseId, PhaseType)];
                case 6:
                    _a.sent();
                    return [2 /*return*/];
            }
        });
    });
}
var IsLoopRunning = false;
function StartLoop() {
    return __awaiter(this, void 0, void 0, function () {
        var _this = this;
        return __generator(this, function (_a) {
            if (IsLoopRunning)
                return [2 /*return*/];
            IsLoopRunning = true;
            setInterval(function () { return __awaiter(_this, void 0, void 0, function () {
                var RunningTournaments, _i, RunningTournaments_1, Tour, Err_2, Err_3;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            _a.trys.push([0, 9, , 10]);
                            return [4 /*yield*/, Tournament_1.Tournament.find({
                                    Status: Config_1.TournamentStatus.Running,
                                }).limit(10)];
                        case 1:
                            RunningTournaments = _a.sent();
                            _i = 0, RunningTournaments_1 = RunningTournaments;
                            _a.label = 2;
                        case 2:
                            if (!(_i < RunningTournaments_1.length)) return [3 /*break*/, 8];
                            Tour = RunningTournaments_1[_i];
                            _a.label = 3;
                        case 3:
                            _a.trys.push([3, 6, , 7]);
                            return [4 /*yield*/, ResolveMatches(Tour)];
                        case 4:
                            _a.sent();
                            return [4 /*yield*/, (0, Phase_2.CheckPhases)(Tour)];
                        case 5:
                            _a.sent();
                            return [3 /*break*/, 7];
                        case 6:
                            Err_2 = _a.sent();
                            console.error("Error resolving tournament ".concat(Tour.TournamentId, ":"), Err_2);
                            return [3 /*break*/, 7];
                        case 7:
                            _i++;
                            return [3 /*break*/, 2];
                        case 8: return [3 /*break*/, 10];
                        case 9:
                            Err_3 = _a.sent();
                            console.error("Error in resolution loop:", Err_3);
                            return [3 /*break*/, 10];
                        case 10: return [2 /*return*/];
                    }
                });
            }); }, 10000);
            return [2 /*return*/];
        });
    });
}
