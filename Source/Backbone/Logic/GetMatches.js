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
exports.GetMatchDeadline = GetMatchDeadline;
exports.GetTournamentData = GetTournamentData;
exports.GenerateBracketMatches = GenerateBracketMatches;
exports.Qualify = Qualify;
exports.GetUserMatch = GetUserMatch;
exports.AssignNextMatchIfNeeded = AssignNextMatchIfNeeded;
exports.GetTournamentMatches = GetTournamentMatches;
var GetTournamentData_1 = require("../../Modules/GetTournamentData");
var BackboneUser_1 = require("../../Models/BackboneUser");
var Matches_1 = require("../../Models/Matches");
var Config_1 = require("../Config");
var Rules_1 = require("../Settings/Rules");
var crypto = require("crypto");
var Phase_1 = require("./Internal/Phase");
var ActiveGenerations = new Map();
var ProcessedMatches = new Set();
var BracketAssignmentLocks = new Map();
var MatchModificationLocks = new Map();
function ShuffleArray(Array) {
    var _a;
    var Result = __spreadArray([], Array, true);
    for (var I = Result.length - 1; I > 0; I--) {
        var J = Math.floor(Math.random() * (I + 1));
        _a = [Result[J], Result[I]], Result[I] = _a[0], Result[J] = _a[1];
    }
    return Result;
}
function CalculateTotalRounds(TotalTeams, MinPerMatch, MaxPerMatch) {
    if (MinPerMatch === 2 && MaxPerMatch === 2) {
        return Math.ceil(Math.log2(TotalTeams));
    }
    var Rounds = 0;
    var Remaining = TotalTeams;
    while (Remaining > 1) {
        Rounds++;
        var MatchesNeeded = Math.ceil(Remaining / MaxPerMatch);
        if (MatchesNeeded === 1)
            break;
        Remaining = MatchesNeeded * MinPerMatch;
    }
    return Rounds;
}
function CalculateDeadline(PhaseStart, RoundNumber, Config, HasFullMatch, PreviousDeadline) {
    var Minutes = RoundNumber === 1 ? (HasFullMatch ? 15 : Config.MaxLength) : Config.MaxLength;
    var BaseTime = RoundNumber === 1 ? PhaseStart : PreviousDeadline || PhaseStart;
    return new Date(BaseTime.getTime() + Minutes * 60 * 1000);
}
function GetMatchDeadline(CurrentMatch, Tournament, RoundConfigs) {
    var Config = RoundConfigs.get(CurrentMatch.roundid);
    if (!Config)
        return new Date(CurrentMatch.deadline);
    var Deadline = new Date(CurrentMatch.deadline);
    if (CurrentMatch.status === Config_1.TournamentMatchStatus.WaitingForOpponent)
        return Deadline;
    var GameCount = Config.MaxGameCount;
    var TotalMinutes = GameCount * Config.MinGameLength;
    var AdjustedMinutes = TotalMinutes === Config.MaxLength ? TotalMinutes - 1 : TotalMinutes;
    return new Date(Deadline.getTime() - AdjustedMinutes * 60 * 1000 - 15000);
}
function GetTournamentData(User, TournamentId) {
    return User.Tournaments.get ? User.Tournaments.get(TournamentId) : (0, GetTournamentData_1.getTournamentData)(User.Tournaments, TournamentId);
}
function BuildTeams(Users, TournamentId, PartySize, MaxTeams) {
    return __awaiter(this, void 0, void 0, function () {
        var Shuffled, Teams, Processed, _i, Shuffled_1, User, TournamentData, Team, _a, _b, Member;
        return __generator(this, function (_c) {
            Shuffled = ShuffleArray(Users);
            Teams = [];
            Processed = new Set();
            for (_i = 0, Shuffled_1 = Shuffled; _i < Shuffled_1.length; _i++) {
                User = Shuffled_1[_i];
                if (Processed.has(User.UserId))
                    continue;
                TournamentData = GetTournamentData(User, TournamentId);
                if (!(TournamentData === null || TournamentData === void 0 ? void 0 : TournamentData.PartyMembers) || TournamentData.PartyMembers.length !== PartySize)
                    continue;
                Team = [];
                for (_a = 0, _b = TournamentData.PartyMembers; _a < _b.length; _a++) {
                    Member = _b[_a];
                    if (Processed.has(Member.UserId) || Team.length >= PartySize)
                        continue;
                    Team.push({
                        "@user-id": Member.UserId,
                        "@team-id": "",
                        "@checked-in": "0",
                        "@user-score": "0",
                        "@team-score": "0",
                        "@user-points": "0",
                        "@team-points": "0",
                        "@match-points": "0",
                        "@match-winner": "0",
                        "@nick": Member.Username,
                    });
                    Processed.add(Member.UserId);
                }
                if (Team.length === PartySize) {
                    Teams.push(Team);
                    if (MaxTeams && Teams.length >= MaxTeams)
                        break;
                }
            }
            return [2 /*return*/, Teams];
        });
    });
}
function InitializePositions(TournamentId_1, PhaseId_1, PartySize_1, UserIds_1) {
    return __awaiter(this, arguments, void 0, function (TournamentId, PhaseId, PartySize, UserIds, GroupId) {
        var Users, Updates, _loop_1, _i, Users_1, User;
        if (GroupId === void 0) { GroupId = 0; }
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, BackboneUser_1.BackboneUser.find({ UserId: { $in: Array.from(UserIds) } }).lean()];
                case 1:
                    Users = _a.sent();
                    Updates = [];
                    _loop_1 = function (User) {
                        var _b;
                        var TournamentData = GetTournamentData(User, TournamentId);
                        if (!TournamentData)
                            return "continue";
                        if (!TournamentData.UserPosition)
                            TournamentData.UserPosition = [];
                        var Position = TournamentData.UserPosition.find(function (P) { return P.phaseid === PhaseId && P.groupid === GroupId; });
                        if (!Position) {
                            Position = {
                                phaseid: PhaseId,
                                rankposition: 0,
                                sameposition: 0,
                                matchloses: 0,
                                totalpoints: 0,
                                totalrounds: 0,
                                groupid: GroupId,
                            };
                            TournamentData.UserPosition.push(Position);
                        }
                        else {
                            Object.assign(Position, {
                                rankposition: 0,
                                sameposition: 0,
                                matchloses: 0,
                                totalpoints: 0,
                                totalrounds: 0,
                            });
                        }
                        Updates.push({
                            updateOne: {
                                filter: { UserId: User.UserId },
                                update: { $set: (_b = {}, _b["Tournaments.".concat(TournamentId)] = TournamentData, _b) },
                            },
                        });
                        if (PartySize > 1 && TournamentData.PartyMembers) {
                            var IsLeader = TournamentData.PartyMembers.some(function (M) { return M.IsPartyLeader && M.UserId === User.UserId; });
                            if (!IsLeader)
                                return "continue";
                            var _loop_2 = function (Member) {
                                var _e;
                                if (Member.UserId === User.UserId)
                                    return "continue";
                                var MemberUser = Users.find(function (U) { return U.UserId === Member.UserId; });
                                if (!MemberUser)
                                    return "continue";
                                var MemberData = GetTournamentData(MemberUser, TournamentId);
                                if (!MemberData)
                                    return "continue";
                                if (!MemberData.UserPosition)
                                    MemberData.UserPosition = [];
                                var MemberPosition = MemberData.UserPosition.find(function (P) { return P.phaseid === PhaseId && P.groupid === GroupId; });
                                if (!MemberPosition) {
                                    MemberPosition = {
                                        phaseid: PhaseId,
                                        rankposition: 0,
                                        sameposition: 0,
                                        matchloses: 0,
                                        totalpoints: 0,
                                        totalrounds: 0,
                                        groupid: GroupId,
                                    };
                                    MemberData.UserPosition.push(MemberPosition);
                                }
                                else {
                                    Object.assign(MemberPosition, {
                                        rankposition: 0,
                                        sameposition: 0,
                                        matchloses: 0,
                                        totalpoints: 0,
                                        totalrounds: 0,
                                    });
                                }
                                Updates.push({
                                    updateOne: {
                                        filter: { UserId: Member.UserId },
                                        update: { $set: (_e = {}, _e["Tournaments.".concat(TournamentId)] = MemberData, _e) },
                                    },
                                });
                            };
                            for (var _c = 0, _d = TournamentData.PartyMembers; _c < _d.length; _c++) {
                                var Member = _d[_c];
                                _loop_2(Member);
                            }
                        }
                    };
                    for (_i = 0, Users_1 = Users; _i < Users_1.length; _i++) {
                        User = Users_1[_i];
                        _loop_1(User);
                    }
                    if (!(Updates.length > 0)) return [3 /*break*/, 3];
                    return [4 /*yield*/, BackboneUser_1.BackboneUser.bulkWrite(Updates, { ordered: false })];
                case 2:
                    _a.sent();
                    _a.label = 3;
                case 3: return [2 /*return*/];
            }
        });
    });
}
function SaveMatchesToDatabase(Matches, TournamentId) {
    return __awaiter(this, void 0, void 0, function () {
        var FirstRoundMatches, UserMatchMap, _i, FirstRoundMatches_1, MatchDoc, _a, _b, User, UserId, UserUpdates, Error_1;
        return __generator(this, function (_c) {
            switch (_c.label) {
                case 0:
                    if (Matches.length === 0)
                        return [2 /*return*/];
                    _c.label = 1;
                case 1:
                    _c.trys.push([1, 5, , 6]);
                    return [4 /*yield*/, Matches_1.Match.insertMany(Matches, { ordered: false })];
                case 2:
                    _c.sent();
                    FirstRoundMatches = Matches.filter(function (M) { return M.roundid === 1 && M.users.length > 0; });
                    if (FirstRoundMatches.length === 0)
                        return [2 /*return*/];
                    UserMatchMap = new Map();
                    for (_i = 0, FirstRoundMatches_1 = FirstRoundMatches; _i < FirstRoundMatches_1.length; _i++) {
                        MatchDoc = FirstRoundMatches_1[_i];
                        for (_a = 0, _b = MatchDoc.users; _a < _b.length; _a++) {
                            User = _b[_a];
                            UserId = User["@user-id"];
                            if (!UserMatchMap.has(UserId)) {
                                UserMatchMap.set(UserId, MatchDoc);
                            }
                        }
                    }
                    UserUpdates = Array.from(UserMatchMap.entries()).map(function (_a) {
                        var _b, _c;
                        var UserId = _a[0], MatchDoc = _a[1];
                        return ({
                            updateOne: {
                                filter: (_b = { UserId: UserId }, _b["Tournaments.".concat(TournamentId)] = { $exists: true }, _b),
                                update: {
                                    $set: (_c = {},
                                        _c["Tournaments.".concat(TournamentId, ".UserMatch")] = JSON.parse(JSON.stringify(MatchDoc.toObject())),
                                        _c),
                                },
                            },
                        });
                    });
                    if (!(UserUpdates.length > 0)) return [3 /*break*/, 4];
                    return [4 /*yield*/, BackboneUser_1.BackboneUser.bulkWrite(UserUpdates, { ordered: false })];
                case 3:
                    _c.sent();
                    _c.label = 4;
                case 4: return [3 /*break*/, 6];
                case 5:
                    Error_1 = _c.sent();
                    if (Error_1.code !== 11000)
                        throw Error_1;
                    return [3 /*break*/, 6];
                case 6: return [2 /*return*/];
            }
        });
    });
}
function GenerateSingleElimination(Tournament, Teams, PhaseId, TournamentId, RoundConfigs, PhaseStart) {
    return __awaiter(this, void 0, void 0, function () {
        var FilledTeams, EmptyTeams, AllTeams, TotalRounds, CreatedMatches, FirstRoundUsers, LastDeadline, TeamsRemaining, Round, MatchCount, Config, _loop_3, MatchNum;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    FilledTeams = Teams.filter(function (T) { return T.length === Tournament.PartySize; });
                    EmptyTeams = Teams.filter(function (T) { return T.length === 0; });
                    AllTeams = __spreadArray(__spreadArray([], FilledTeams, true), EmptyTeams, true);
                    TotalRounds = CalculateTotalRounds(AllTeams.length, Tournament.MinPlayersPerMatch, Tournament.MaxPlayersPerMatch);
                    CreatedMatches = [];
                    FirstRoundUsers = new Set();
                    TeamsRemaining = AllTeams.length;
                    for (Round = 1; Round <= TotalRounds; Round++) {
                        MatchCount = Math.ceil(TeamsRemaining / Tournament.MaxPlayersPerMatch);
                        Config = RoundConfigs.get(Round) || { MinGameLength: 8, MaxLength: 12, MaxGameCount: 1 };
                        _loop_3 = function (MatchNum) {
                            var MatchId = "".concat(TournamentId).concat(PhaseId).concat(Round, "0").concat(MatchNum);
                            var Secret = crypto.randomBytes(32).toString("hex");
                            var Users = [];
                            var Status = Config_1.TournamentMatchStatus.Created;
                            if (Round === 1) {
                                var TeamsInMatch = [];
                                for (var Slot = 0; Slot < Tournament.MaxPlayersPerMatch; Slot++) {
                                    var TeamIndex = (MatchNum - 1) * Tournament.MaxPlayersPerMatch + Slot;
                                    TeamsInMatch.push(TeamIndex < AllTeams.length ? AllTeams[TeamIndex] : []);
                                }
                                var ValidTeams = TeamsInMatch.filter(function (T) { return T.length === Tournament.PartySize; }).length;
                                var SeenUserIds_1 = new Set();
                                var _loop_4 = function (Slot) {
                                    var TeamId = (Slot + 1).toString();
                                    var TeamWithIds = TeamsInMatch[Slot].filter(function (U) {
                                        if (SeenUserIds_1.has(U["@user-id"]))
                                            return false;
                                        SeenUserIds_1.add(U["@user-id"]);
                                        return true;
                                    }).map(function (U) { return (__assign(__assign({}, U), { "@team-id": TeamId })); });
                                    Users.push.apply(Users, TeamWithIds);
                                };
                                for (var Slot = 0; Slot < TeamsInMatch.length; Slot++) {
                                    _loop_4(Slot);
                                }
                                Users.forEach(function (U) { return FirstRoundUsers.add(U["@user-id"]); });
                                if (ValidTeams === Tournament.MaxPlayersPerMatch) {
                                    Status = Config_1.TournamentMatchStatus.GameReady;
                                }
                                else if (ValidTeams >= 1) {
                                    Status = Config_1.TournamentMatchStatus.WaitingForOpponent;
                                }
                            }
                            var Deadline = void 0;
                            var GameCount = Config.MaxGameCount;
                            var TotalMinutes = GameCount * Config.MinGameLength;
                            var AdjustedMinutes = TotalMinutes === Config.MaxLength ? TotalMinutes - 1 : TotalMinutes;
                            var SubtractedTime = AdjustedMinutes * 60 * 1000 + 15000;
                            var CheckInTime = 2.5 * 60 * 1000;
                            if (Round === 1) {
                                Deadline = new Date(PhaseStart.getTime() + CheckInTime + SubtractedTime);
                            }
                            else {
                                var BaseTime = LastDeadline || PhaseStart;
                                Deadline = new Date(BaseTime.getTime() + CheckInTime + SubtractedTime);
                            }
                            CreatedMatches.push(new Matches_1.Match({
                                id: MatchId,
                                matchid: MatchNum,
                                secret: Secret,
                                deadline: Deadline,
                                phaseid: PhaseId,
                                groupid: 0,
                                roundid: Round,
                                playedgamecount: 0,
                                status: Status,
                                tournamentid: TournamentId,
                                users: Users,
                            }));
                        };
                        for (MatchNum = 1; MatchNum <= MatchCount; MatchNum++) {
                            _loop_3(MatchNum);
                        }
                        TeamsRemaining =
                            Tournament.MinPlayersPerMatch === Tournament.MaxPlayersPerMatch && Tournament.MaxPlayersPerMatch === 2
                                ? MatchCount
                                : MatchCount * Tournament.MinPlayersPerMatch;
                        if (CreatedMatches.length > 0) {
                            LastDeadline = CreatedMatches[CreatedMatches.length - 1].deadline;
                        }
                    }
                    return [4 /*yield*/, InitializePositions(TournamentId, PhaseId, Tournament.PartySize, FirstRoundUsers)];
                case 1:
                    _a.sent();
                    return [2 /*return*/, CreatedMatches];
            }
        });
    });
}
function GenerateRoundRobinGroup(Tournament, Teams, PhaseId, GroupId, TournamentId, RoundConfigs, PhaseStart) {
    return __awaiter(this, void 0, void 0, function () {
        var ValidTeams, ShuffledTeams, CreatedMatches, PhaseConfig, TotalRounds, MaxPossiblePlayers, Round, Config, MatchCount, MatchNum, GroupPart, MatchId, Secret, Users, TeamsInMatch, Slot, TeamIndex, _loop_5, Slot, ValidTeamCount, Status, Deadline, GameCount, TotalMinutes, AdjustedMinutes, SubtractedTime, CheckInTime, BaseTime;
        return __generator(this, function (_a) {
            ValidTeams = Teams.filter(function (T) { return T.length > 0; });
            if (ValidTeams.length < 2)
                return [2 /*return*/, []];
            ShuffledTeams = ShuffleArray(ValidTeams);
            CreatedMatches = [];
            PhaseConfig = Tournament.Phases[PhaseId - 1];
            TotalRounds = PhaseConfig.RoundCount || 1;
            MaxPossiblePlayers = ShuffledTeams.length;
            for (Round = 1; Round <= TotalRounds; Round++) {
                Config = RoundConfigs.get(Round) || { MinGameLength: 8, MaxLength: 12, MaxGameCount: 1 };
                MatchCount = Math.ceil(MaxPossiblePlayers / Tournament.MaxPlayersPerMatch);
                for (MatchNum = 0; MatchNum < MatchCount; MatchNum++) {
                    GroupPart = GroupId === 0 ? "0" : GroupId.toString();
                    MatchId = "".concat(TournamentId).concat(PhaseId).concat(Round).concat(GroupPart).concat(MatchNum + 1);
                    Secret = crypto.randomBytes(32).toString("hex");
                    Users = [];
                    if (Round === 1) {
                        TeamsInMatch = [];
                        for (Slot = 0; Slot < Tournament.MaxPlayersPerMatch; Slot++) {
                            TeamIndex = MatchNum * Tournament.MaxPlayersPerMatch + Slot;
                            if (TeamIndex < ShuffledTeams.length) {
                                TeamsInMatch.push(ShuffledTeams[TeamIndex]);
                            }
                        }
                        _loop_5 = function (Slot) {
                            var TeamId = (Slot + 1).toString();
                            var TeamWithIds = TeamsInMatch[Slot].map(function (U) { return (__assign(__assign({}, U), { "@team-id": TeamId })); });
                            Users.push.apply(Users, TeamWithIds);
                        };
                        for (Slot = 0; Slot < TeamsInMatch.length; Slot++) {
                            _loop_5(Slot);
                        }
                    }
                    ValidTeamCount = Round === 1 ? new Set(Users.map(function (U) { return U["@team-id"]; }).filter(function (T) { return T; })).size : 0;
                    Status = void 0;
                    if (Round === 1) {
                        if (ValidTeamCount === Tournament.MaxPlayersPerMatch) {
                            Status = Config_1.TournamentMatchStatus.GameReady;
                        }
                        else if (ValidTeamCount >= Tournament.MinPlayersPerMatch) {
                            Status = Config_1.TournamentMatchStatus.WaitingForOpponent;
                        }
                        else if (ValidTeamCount >= 1) {
                            Status = Config_1.TournamentMatchStatus.WaitingForOpponent;
                        }
                        else {
                            Status = Config_1.TournamentMatchStatus.Created;
                        }
                    }
                    else {
                        Status = Config_1.TournamentMatchStatus.Created;
                    }
                    Deadline = void 0;
                    if (Status === Config_1.TournamentMatchStatus.GameReady) {
                        GameCount = Config.MaxGameCount;
                        TotalMinutes = GameCount * Config.MinGameLength;
                        AdjustedMinutes = TotalMinutes === Config.MaxLength ? TotalMinutes - 1 : TotalMinutes;
                        SubtractedTime = AdjustedMinutes * 60 * 1000 + 15000;
                        CheckInTime = 2.5 * 60 * 1000;
                        BaseTime = Round === 1 ? PhaseStart : new Date(PhaseStart.getTime() + Config.MaxLength * 60 * 1000 * (Round - 1));
                        Deadline = new Date(BaseTime.getTime() + CheckInTime + SubtractedTime);
                    }
                    else {
                        Deadline = new Date(PhaseStart.getTime() + Config.MaxLength * 60 * 1000 * Round);
                    }
                    CreatedMatches.push(new Matches_1.Match({
                        id: MatchId,
                        matchid: MatchNum + 1,
                        secret: Secret,
                        deadline: Deadline,
                        phaseid: PhaseId,
                        groupid: GroupId,
                        roundid: Round,
                        playedgamecount: 0,
                        status: Status,
                        tournamentid: TournamentId,
                        users: Users,
                    }));
                }
            }
            return [2 /*return*/, CreatedMatches];
        });
    });
}
function GenerateRoundRobin(Tournament, Teams, PhaseId, TournamentId, RoundConfigs, PhaseStart) {
    return __awaiter(this, void 0, void 0, function () {
        var PhaseConfig, CreatedMatches, GroupCount, Groups, I, _loop_6, GroupId, Matches, UserIds_1, Matches, UserIds_2;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    PhaseConfig = Tournament.Phases[PhaseId - 1];
                    if (Teams.length < 2)
                        return [2 /*return*/, []];
                    CreatedMatches = [];
                    if (!PhaseConfig.IsPhase) return [3 /*break*/, 9];
                    GroupCount = PhaseConfig.GroupCount || 1;
                    if (!(GroupCount > 1)) return [3 /*break*/, 5];
                    Groups = Array.from({ length: GroupCount }, function () { return []; });
                    for (I = 0; I < Teams.length; I++) {
                        Groups[I % GroupCount].push(Teams[I]);
                    }
                    _loop_6 = function (GroupId) {
                        var GroupTeams, GroupMatches, GroupUserIds;
                        return __generator(this, function (_b) {
                            switch (_b.label) {
                                case 0:
                                    GroupTeams = Groups[GroupId - 1];
                                    if (GroupTeams.length < 2)
                                        return [2 /*return*/, "continue"];
                                    return [4 /*yield*/, GenerateRoundRobinGroup(Tournament, GroupTeams, PhaseId, GroupId, TournamentId, RoundConfigs, PhaseStart)];
                                case 1:
                                    GroupMatches = _b.sent();
                                    CreatedMatches.push.apply(CreatedMatches, GroupMatches);
                                    GroupUserIds = new Set();
                                    GroupTeams.forEach(function (Team) { return Team.forEach(function (User) { return GroupUserIds.add(User["@user-id"]); }); });
                                    if (!(GroupUserIds.size > 0)) return [3 /*break*/, 3];
                                    return [4 /*yield*/, InitializePositions(TournamentId, PhaseId, Tournament.PartySize, GroupUserIds, GroupId)];
                                case 2:
                                    _b.sent();
                                    _b.label = 3;
                                case 3: return [2 /*return*/];
                            }
                        });
                    };
                    GroupId = 1;
                    _a.label = 1;
                case 1:
                    if (!(GroupId <= GroupCount)) return [3 /*break*/, 4];
                    return [5 /*yield**/, _loop_6(GroupId)];
                case 2:
                    _a.sent();
                    _a.label = 3;
                case 3:
                    GroupId++;
                    return [3 /*break*/, 1];
                case 4: return [3 /*break*/, 8];
                case 5: return [4 /*yield*/, GenerateRoundRobinGroup(Tournament, Teams, PhaseId, 1, TournamentId, RoundConfigs, PhaseStart)];
                case 6:
                    Matches = _a.sent();
                    CreatedMatches.push.apply(CreatedMatches, Matches);
                    UserIds_1 = new Set();
                    Teams.forEach(function (Team) { return Team.forEach(function (User) { return UserIds_1.add(User["@user-id"]); }); });
                    return [4 /*yield*/, InitializePositions(TournamentId, PhaseId, Tournament.PartySize, UserIds_1, 1)];
                case 7:
                    _a.sent();
                    _a.label = 8;
                case 8: return [3 /*break*/, 12];
                case 9: return [4 /*yield*/, GenerateRoundRobinGroup(Tournament, Teams, PhaseId, 0, TournamentId, RoundConfigs, PhaseStart)];
                case 10:
                    Matches = _a.sent();
                    CreatedMatches.push.apply(CreatedMatches, Matches);
                    UserIds_2 = new Set();
                    Teams.forEach(function (Team) { return Team.forEach(function (User) { return UserIds_2.add(User["@user-id"]); }); });
                    return [4 /*yield*/, InitializePositions(TournamentId, PhaseId, Tournament.PartySize, UserIds_2, 0)];
                case 11:
                    _a.sent();
                    _a.label = 12;
                case 12: return [2 /*return*/, CreatedMatches];
            }
        });
    });
}
function UpdateTeamPositions(TournamentId, PhaseId, CurrentRound, SortedTeams, MinQualify) {
    return __awaiter(this, void 0, void 0, function () {
        var AllUserIds, Users, AllPartyMembers, _i, Users_2, User, TournamentData, _a, _b, Member, AllRelevantUsers, Updates, UserPlacementMap, I, Team, _c, _d, UserId, _e, AllRelevantUsers_1, User, TournamentData, Position, Placement, IsEliminated;
        var _f;
        return __generator(this, function (_g) {
            switch (_g.label) {
                case 0:
                    AllUserIds = SortedTeams.flatMap(function (T) { return T.userIds; });
                    return [4 /*yield*/, BackboneUser_1.BackboneUser.find({ UserId: { $in: AllUserIds } }).lean()];
                case 1:
                    Users = _g.sent();
                    AllPartyMembers = new Set(AllUserIds);
                    for (_i = 0, Users_2 = Users; _i < Users_2.length; _i++) {
                        User = Users_2[_i];
                        TournamentData = GetTournamentData(User, TournamentId);
                        if (TournamentData === null || TournamentData === void 0 ? void 0 : TournamentData.PartyMembers) {
                            for (_a = 0, _b = TournamentData.PartyMembers; _a < _b.length; _a++) {
                                Member = _b[_a];
                                if (Member.UserId)
                                    AllPartyMembers.add(Member.UserId);
                            }
                        }
                    }
                    return [4 /*yield*/, BackboneUser_1.BackboneUser.find({ UserId: { $in: Array.from(AllPartyMembers) } }).lean()];
                case 2:
                    AllRelevantUsers = _g.sent();
                    Updates = [];
                    UserPlacementMap = new Map();
                    for (I = 0; I < SortedTeams.length; I++) {
                        Team = SortedTeams[I];
                        for (_c = 0, _d = Team.userIds; _c < _d.length; _c++) {
                            UserId = _d[_c];
                            UserPlacementMap.set(UserId, I + 1);
                        }
                    }
                    for (_e = 0, AllRelevantUsers_1 = AllRelevantUsers; _e < AllRelevantUsers_1.length; _e++) {
                        User = AllRelevantUsers_1[_e];
                        TournamentData = GetTournamentData(User, TournamentId);
                        if (!TournamentData)
                            continue;
                        if (!TournamentData.UserPosition)
                            TournamentData.UserPosition = [];
                        Position = TournamentData.UserPosition.find(function (P) { return P.phaseid === PhaseId && P.groupid === 0; });
                        if (!Position) {
                            Position = {
                                phaseid: PhaseId,
                                rankposition: 0,
                                sameposition: 0,
                                matchloses: 0,
                                totalpoints: 0,
                                totalrounds: 0,
                                groupid: 0,
                            };
                            TournamentData.UserPosition.push(Position);
                        }
                        Placement = UserPlacementMap.get(User.UserId);
                        if (!Placement)
                            continue;
                        Position.totalrounds = CurrentRound;
                        IsEliminated = Placement > MinQualify;
                        if (IsEliminated) {
                            Position.matchloses += 1;
                            Position.totalpoints -= Placement - MinQualify;
                        }
                        else {
                            Position.totalpoints += MinQualify - Placement + 1;
                        }
                        Position.rankposition = Placement;
                        Position.sameposition = 0;
                        Updates.push({
                            updateOne: {
                                filter: { UserId: User.UserId },
                                update: { $set: (_f = {}, _f["Tournaments.".concat(TournamentId, ".UserPosition")] = TournamentData.UserPosition, _f) },
                            },
                        });
                    }
                    if (!(Updates.length > 0)) return [3 /*break*/, 4];
                    return [4 /*yield*/, BackboneUser_1.BackboneUser.bulkWrite(Updates, { ordered: false })];
                case 3:
                    _g.sent();
                    _g.label = 4;
                case 4: return [2 /*return*/];
            }
        });
    });
}
function GenerateBracketMatches(Tournament) {
    return __awaiter(this, void 0, void 0, function () {
        var PhaseId, TournamentId, ExistingGeneration, GenerationTask;
        var _this = this;
        return __generator(this, function (_a) {
            PhaseId = Tournament.CurrentPhaseId || 1;
            TournamentId = Tournament.TournamentId.toString();
            ExistingGeneration = ActiveGenerations.get(TournamentId);
            if (ExistingGeneration)
                return [2 /*return*/, ExistingGeneration];
            GenerationTask = (function () { return __awaiter(_this, void 0, void 0, function () {
                var ExistingCount, PhaseConfig, PhaseStartTime, Query, Users, RoundConfigs, Teams, CreatedMatches, PhaseType, PhaseMaxTeams, MaxTeams, Error_2;
                var _a, _b, _c;
                return __generator(this, function (_d) {
                    switch (_d.label) {
                        case 0:
                            _d.trys.push([0, 14, 15, 16]);
                            return [4 /*yield*/, Matches_1.Match.countDocuments({ tournamentid: TournamentId, phaseid: PhaseId })];
                        case 1:
                            ExistingCount = _d.sent();
                            if (ExistingCount > 0)
                                return [2 /*return*/];
                            PhaseConfig = Tournament.Phases[PhaseId - 1];
                            if (!PhaseConfig)
                                return [2 /*return*/];
                            PhaseStartTime = PhaseId === 1 ? new Date(Tournament.StartTime) : Tournament.CurrentPhaseStarted || new Date();
                            Query = (_a = {},
                                _a["Tournaments.".concat(TournamentId)] = { $exists: true },
                                _a["Tournaments.".concat(TournamentId, ".SignedUp")] = true,
                                _a);
                            if (PhaseId > 1) {
                                Object.assign(Query, {
                                    $or: [
                                        (_b = {}, _b["Tournaments.".concat(TournamentId, ".KnockedOut")] = { $exists: false }, _b),
                                        (_c = {}, _c["Tournaments.".concat(TournamentId, ".KnockedOut")] = false, _c),
                                    ],
                                });
                            }
                            return [4 /*yield*/, BackboneUser_1.BackboneUser.find(Query).lean()];
                        case 2:
                            Users = _d.sent();
                            RoundConfigs = (0, Rules_1.GetRoundConfigs)(Tournament, PhaseId);
                            Teams = [];
                            CreatedMatches = [];
                            PhaseType = Number(PhaseConfig.PhaseType);
                            PhaseMaxTeams = PhaseConfig.MaxTeams || Math.floor(Users.length / Tournament.PartySize);
                            if (!(PhaseType === Config_1.TournamentPhaseType.RoundRobin)) return [3 /*break*/, 5];
                            return [4 /*yield*/, BuildTeams(Users, TournamentId, Tournament.PartySize)];
                        case 3:
                            Teams = _d.sent();
                            return [4 /*yield*/, GenerateRoundRobin(Tournament, Teams, PhaseId, TournamentId, RoundConfigs, PhaseStartTime)];
                        case 4:
                            CreatedMatches = _d.sent();
                            return [3 /*break*/, 11];
                        case 5:
                            if (!(PhaseType === Config_1.TournamentPhaseType.Arena)) return [3 /*break*/, 8];
                            return [4 /*yield*/, BuildTeams(Users, TournamentId, Tournament.PartySize)];
                        case 6:
                            Teams = _d.sent();
                            return [4 /*yield*/, GenerateRoundRobin(Tournament, Teams, PhaseId, TournamentId, RoundConfigs, PhaseStartTime)];
                        case 7:
                            CreatedMatches = _d.sent();
                            return [3 /*break*/, 11];
                        case 8:
                            MaxTeams = Math.min(PhaseMaxTeams, 256);
                            return [4 /*yield*/, BuildTeams(Users, TournamentId, Tournament.PartySize, MaxTeams)];
                        case 9:
                            Teams = _d.sent();
                            while (Teams.length < MaxTeams)
                                Teams.push([]);
                            return [4 /*yield*/, GenerateSingleElimination(Tournament, Teams, PhaseId, TournamentId, RoundConfigs, PhaseStartTime)];
                        case 10:
                            CreatedMatches = _d.sent();
                            _d.label = 11;
                        case 11:
                            if (!(CreatedMatches.length > 0)) return [3 /*break*/, 13];
                            return [4 /*yield*/, SaveMatchesToDatabase(CreatedMatches, TournamentId)];
                        case 12:
                            _d.sent();
                            _d.label = 13;
                        case 13: return [3 /*break*/, 16];
                        case 14:
                            Error_2 = _d.sent();
                            throw Error_2;
                        case 15:
                            ActiveGenerations.delete(TournamentId);
                            return [7 /*endfinally*/];
                        case 16: return [2 /*return*/];
                    }
                });
            }); })();
            ActiveGenerations.set(TournamentId, GenerationTask);
            return [2 /*return*/, GenerationTask];
        });
    });
}
function QualifyFromBracket(User, Tournament) {
    return __awaiter(this, void 0, void 0, function () {
        var UserTournamentData, PhaseId, PhaseConfig, CurrentMatch, MatchId, DatabaseMatch, AllTeamIds, _i, _a, User_1, TeamScores, _loop_7, _b, AllTeamIds_1, TeamId, _c, _d, User_2, TeamData, MatchPoints, TeamScore, SortedTeams, NextRound, NextMatches, IsLastRound, MinQualify, QualifyingTeams, EliminatedTeams, QualifyingUserIds, EliminatedUserIds, _e, SortedTeams_1, Team, AllEliminatedPartyMembers, _f, EliminatedUserIds_1, UserId, PartyMembers, _g, PartyMembers_1, MemberId, UpdatedMatch, MatchCopy, EliminatedUsers, QualifiedUsers, PhaseTypeNum, PhaseType, EliminatedUpdates, IsLastPhase, AllQualifiedPartyMembers_2, _h, QualifiedUsers_1, UserId, PartyMembers, _j, PartyMembers_2, MemberId, Winners, _k, AllQualifiedPartyMembers_1, UserId, WinnerUser, AllQualifiedPartyMembers, _l, QualifiedUsers_2, UserId, PartyMembers, _m, PartyMembers_3, MemberId, QualifiedUpdates;
        return __generator(this, function (_o) {
            switch (_o.label) {
                case 0:
                    UserTournamentData = User.Tournaments.get(Tournament.TournamentId.toString());
                    if (!(UserTournamentData === null || UserTournamentData === void 0 ? void 0 : UserTournamentData.UserMatch))
                        return [2 /*return*/];
                    PhaseId = Tournament.CurrentPhaseId || 1;
                    PhaseConfig = Tournament.Phases[PhaseId - 1];
                    CurrentMatch = UserTournamentData.UserMatch;
                    MatchId = CurrentMatch.id;
                    if (ProcessedMatches.has(MatchId))
                        return [2 /*return*/];
                    ProcessedMatches.add(MatchId);
                    return [4 /*yield*/, Matches_1.Match.findOne({ id: CurrentMatch.id })];
                case 1:
                    DatabaseMatch = _o.sent();
                    if (!DatabaseMatch)
                        return [2 /*return*/];
                    AllTeamIds = new Set();
                    for (_i = 0, _a = DatabaseMatch.users; _i < _a.length; _i++) {
                        User_1 = _a[_i];
                        if (User_1["@team-id"])
                            AllTeamIds.add(User_1["@team-id"]);
                    }
                    TeamScores = new Map();
                    _loop_7 = function (TeamId) {
                        var TeamUsers = DatabaseMatch.users.filter(function (U) { return U["@team-id"] === TeamId; });
                        var UserIds = TeamUsers.map(function (U) { return U["@user-id"]; });
                        TeamScores.set(TeamId, { points: 0, teamScore: 0, userIds: UserIds });
                    };
                    for (_b = 0, AllTeamIds_1 = AllTeamIds; _b < AllTeamIds_1.length; _b++) {
                        TeamId = AllTeamIds_1[_b];
                        _loop_7(TeamId);
                    }
                    for (_c = 0, _d = DatabaseMatch.users; _c < _d.length; _c++) {
                        User_2 = _d[_c];
                        if (User_2["@team-id"]) {
                            TeamData = TeamScores.get(User_2["@team-id"]);
                            MatchPoints = parseInt(User_2["@match-points"] || "0");
                            TeamScore = parseInt(User_2["@team-score"] || "0");
                            TeamData.points += MatchPoints;
                            TeamData.teamScore = Math.max(TeamData.teamScore, TeamScore);
                        }
                    }
                    SortedTeams = Array.from(TeamScores.entries())
                        .sort(function (A, B) {
                        if (B[1].teamScore !== A[1].teamScore)
                            return B[1].teamScore - A[1].teamScore;
                        return B[1].points - A[1].points;
                    })
                        .map(function (_a) {
                        var TeamId = _a[0], Data = _a[1];
                        return (__assign({ teamId: TeamId }, Data));
                    });
                    if (SortedTeams.length === 0)
                        return [2 /*return*/];
                    NextRound = CurrentMatch.roundid + 1;
                    return [4 /*yield*/, Matches_1.Match.find({
                            tournamentid: Tournament.TournamentId.toString(),
                            phaseid: PhaseId,
                            roundid: NextRound,
                            groupid: 0,
                        }).lean()];
                case 2:
                    NextMatches = _o.sent();
                    IsLastRound = NextMatches.length === 0;
                    MinQualify = Math.max(1, Math.floor(Tournament.MaxPlayersPerMatch / 2));
                    if (IsLastRound) {
                        QualifyingTeams = [SortedTeams[0].teamId];
                        EliminatedTeams = SortedTeams.slice(1).map(function (T) { return T.teamId; });
                    }
                    else {
                        QualifyingTeams = SortedTeams.slice(0, MinQualify).map(function (T) { return T.teamId; });
                        EliminatedTeams = SortedTeams.slice(MinQualify).map(function (T) { return T.teamId; });
                    }
                    QualifyingUserIds = new Set();
                    EliminatedUserIds = new Set();
                    for (_e = 0, SortedTeams_1 = SortedTeams; _e < SortedTeams_1.length; _e++) {
                        Team = SortedTeams_1[_e];
                        if (QualifyingTeams.includes(Team.teamId)) {
                            Team.userIds.forEach(function (Id) { return QualifyingUserIds.add(Id); });
                        }
                        else if (EliminatedTeams.includes(Team.teamId)) {
                            Team.userIds.forEach(function (Id) { return EliminatedUserIds.add(Id); });
                        }
                    }
                    AllEliminatedPartyMembers = new Set();
                    _f = 0, EliminatedUserIds_1 = EliminatedUserIds;
                    _o.label = 3;
                case 3:
                    if (!(_f < EliminatedUserIds_1.length)) return [3 /*break*/, 6];
                    UserId = EliminatedUserIds_1[_f];
                    return [4 /*yield*/, (0, Phase_1.GetAllPartyMembers)(UserId, Tournament.TournamentId.toString())];
                case 4:
                    PartyMembers = _o.sent();
                    for (_g = 0, PartyMembers_1 = PartyMembers; _g < PartyMembers_1.length; _g++) {
                        MemberId = PartyMembers_1[_g];
                        AllEliminatedPartyMembers.add(MemberId);
                    }
                    _o.label = 5;
                case 5:
                    _f++;
                    return [3 /*break*/, 3];
                case 6: return [4 /*yield*/, Matches_1.Match.updateOne({ id: CurrentMatch.id }, { $set: { status: Config_1.TournamentMatchStatus.Closed, users: DatabaseMatch.users } })];
                case 7:
                    _o.sent();
                    return [4 /*yield*/, Matches_1.Match.findOne({ id: CurrentMatch.id }).lean()];
                case 8:
                    UpdatedMatch = _o.sent();
                    if (!UpdatedMatch)
                        return [2 /*return*/];
                    MatchCopy = {
                        id: UpdatedMatch.id,
                        secret: UpdatedMatch.secret,
                        deadline: UpdatedMatch.deadline,
                        matchid: UpdatedMatch.matchid,
                        phaseid: UpdatedMatch.phaseid,
                        groupid: UpdatedMatch.groupid,
                        roundid: UpdatedMatch.roundid,
                        playedgamecount: UpdatedMatch.playedgamecount,
                        status: UpdatedMatch.status,
                        tournamentid: UpdatedMatch.tournamentid,
                        users: UpdatedMatch.users,
                    };
                    EliminatedUsers = Array.from(AllEliminatedPartyMembers);
                    QualifiedUsers = Array.from(QualifyingUserIds);
                    PhaseTypeNum = Number(PhaseConfig.PhaseType) || Config_1.TournamentPhaseType.SingleEliminationBracket;
                    PhaseType = Config_1.TournamentPhaseType[PhaseTypeNum];
                    if (!(PhaseType !== "RoundRobin" && PhaseType !== "Arena")) return [3 /*break*/, 10];
                    return [4 /*yield*/, UpdateTeamPositions(Tournament.TournamentId.toString(), PhaseId, CurrentMatch.roundid, SortedTeams, MinQualify)];
                case 9:
                    _o.sent();
                    _o.label = 10;
                case 10:
                    EliminatedUpdates = EliminatedUsers.map(function (Id) {
                        var _a, _b, _c;
                        return ({
                            updateOne: {
                                filter: (_a = { UserId: Id }, _a["Tournaments.".concat(Tournament.TournamentId)] = { $exists: true }, _a),
                                update: {
                                    $set: (_b = {},
                                        _b["Tournaments.".concat(Tournament.TournamentId, ".KnockedOut")] = true,
                                        _b["Tournaments.".concat(Tournament.TournamentId, ".UserMatch")] = null,
                                        _b),
                                    $push: (_c = {}, _c["Tournaments.".concat(Tournament.TournamentId, ".UserMatches")] = MatchCopy, _c),
                                },
                            },
                        });
                    });
                    if (!(EliminatedUpdates.length > 0)) return [3 /*break*/, 12];
                    return [4 /*yield*/, BackboneUser_1.BackboneUser.bulkWrite(EliminatedUpdates, { ordered: false })];
                case 11:
                    _o.sent();
                    _o.label = 12;
                case 12:
                    IsLastPhase = PhaseId === Tournament.Phases.length;
                    if (!(IsLastPhase && IsLastRound)) return [3 /*break*/, 22];
                    AllQualifiedPartyMembers_2 = new Set();
                    _h = 0, QualifiedUsers_1 = QualifiedUsers;
                    _o.label = 13;
                case 13:
                    if (!(_h < QualifiedUsers_1.length)) return [3 /*break*/, 16];
                    UserId = QualifiedUsers_1[_h];
                    return [4 /*yield*/, (0, Phase_1.GetAllPartyMembers)(UserId, Tournament.TournamentId.toString())];
                case 14:
                    PartyMembers = _o.sent();
                    for (_j = 0, PartyMembers_2 = PartyMembers; _j < PartyMembers_2.length; _j++) {
                        MemberId = PartyMembers_2[_j];
                        AllQualifiedPartyMembers_2.add(MemberId);
                    }
                    _o.label = 15;
                case 15:
                    _h++;
                    return [3 /*break*/, 13];
                case 16:
                    Winners = [];
                    _k = 0, AllQualifiedPartyMembers_1 = AllQualifiedPartyMembers_2;
                    _o.label = 17;
                case 17:
                    if (!(_k < AllQualifiedPartyMembers_1.length)) return [3 /*break*/, 20];
                    UserId = AllQualifiedPartyMembers_1[_k];
                    return [4 /*yield*/, BackboneUser_1.BackboneUser.findOne({ UserId: UserId })];
                case 18:
                    WinnerUser = _o.sent();
                    if (WinnerUser)
                        Winners.push({ nick: WinnerUser.Username, userId: UserId });
                    _o.label = 19;
                case 19:
                    _k++;
                    return [3 /*break*/, 17];
                case 20:
                    if (!(Winners.length > 0)) return [3 /*break*/, 22];
                    return [4 /*yield*/, Tournament.updateOne({ TournamentId: Tournament.TournamentId }, { $addToSet: { Winners: { $each: Winners } }, $set: { Status: Config_1.TournamentStatus.Finished } })];
                case 21:
                    _o.sent();
                    _o.label = 22;
                case 22:
                    AllQualifiedPartyMembers = new Set();
                    _l = 0, QualifiedUsers_2 = QualifiedUsers;
                    _o.label = 23;
                case 23:
                    if (!(_l < QualifiedUsers_2.length)) return [3 /*break*/, 26];
                    UserId = QualifiedUsers_2[_l];
                    return [4 /*yield*/, (0, Phase_1.GetAllPartyMembers)(UserId, Tournament.TournamentId.toString())];
                case 24:
                    PartyMembers = _o.sent();
                    for (_m = 0, PartyMembers_3 = PartyMembers; _m < PartyMembers_3.length; _m++) {
                        MemberId = PartyMembers_3[_m];
                        AllQualifiedPartyMembers.add(MemberId);
                    }
                    _o.label = 25;
                case 25:
                    _l++;
                    return [3 /*break*/, 23];
                case 26:
                    QualifiedUpdates = Array.from(AllQualifiedPartyMembers).map(function (Id) {
                        var _a, _b, _c;
                        return ({
                            updateOne: {
                                filter: (_a = { UserId: Id }, _a["Tournaments.".concat(Tournament.TournamentId)] = { $exists: true }, _a),
                                update: {
                                    $set: (_b = {}, _b["Tournaments.".concat(Tournament.TournamentId, ".UserMatch")] = null, _b),
                                    $push: (_c = {}, _c["Tournaments.".concat(Tournament.TournamentId, ".UserMatches")] = MatchCopy, _c),
                                },
                            },
                        });
                    });
                    if (!(QualifiedUpdates.length > 0)) return [3 /*break*/, 28];
                    return [4 /*yield*/, BackboneUser_1.BackboneUser.bulkWrite(QualifiedUpdates, { ordered: false })];
                case 27:
                    _o.sent();
                    _o.label = 28;
                case 28:
                    ProcessedMatches.delete(MatchId);
                    return [2 /*return*/];
            }
        });
    });
}
function AssignNextMatchFromBracket(User, Tournament) {
    return __awaiter(this, void 0, void 0, function () {
        var UserTournamentData, CurrentMember, TournamentId, PhaseId, LockKey, Task;
        var _this = this;
        return __generator(this, function (_a) {
            UserTournamentData = User.Tournaments.get(Tournament.TournamentId.toString());
            if (!UserTournamentData)
                return [2 /*return*/, null];
            if (UserTournamentData.PartyMembers && UserTournamentData.PartyMembers.length > 0) {
                CurrentMember = UserTournamentData.PartyMembers.find(function (M) { return M.UserId === User.UserId; });
                if (!(CurrentMember === null || CurrentMember === void 0 ? void 0 : CurrentMember.IsPartyLeader))
                    return [2 /*return*/, null];
            }
            TournamentId = Tournament.TournamentId.toString();
            PhaseId = Tournament.CurrentPhaseId || 1;
            LockKey = "".concat(TournamentId, "-").concat(PhaseId, "-").concat(User.UserId);
            if (BracketAssignmentLocks.has(LockKey)) {
                return [2 /*return*/, BracketAssignmentLocks.get(LockKey)];
            }
            Task = (function () { return __awaiter(_this, void 0, void 0, function () {
                var PartyIds, _i, _a, Member, PartyArray_1, FreshUser, FreshData, PhaseConfig, TypeNum, PhaseType_1, CurrentPosition, LastMatch, NextRound_1, ExistingMatch, MatchData_1, DatabaseMatch, AllTeamIds, _b, _c, User_3, TeamScores, _loop_8, _d, AllTeamIds_2, TeamId, _e, _f, User_4, TeamData, MatchPoints, TeamScore, SortedTeams, MinQualify, QualifyingTeams, UserTeamId, SortedNextMatches, QualifyingTeamUsers_1, _g, _h, User_5, SortedQualifyingTeams, BaseSlotIndex, MyTeamIndex, i, TeamUsers_1, TeamUsers_2, AbsoluteSlotIndex, TargetMatchIndex, SlotInTargetMatch_1, TargetMatch_1, MatchLockKey_1, ModifyTask, FinalMatch, MyTeamInMatch, MatchData, Err_1;
                var _j, _k, _l, _m;
                var _this = this;
                var _o, _p, _q;
                return __generator(this, function (_r) {
                    switch (_r.label) {
                        case 0:
                            _r.trys.push([0, 13, 14, 15]);
                            PartyIds = new Set([User.UserId]);
                            if (UserTournamentData.PartyMembers) {
                                for (_i = 0, _a = UserTournamentData.PartyMembers; _i < _a.length; _i++) {
                                    Member = _a[_i];
                                    if (Member === null || Member === void 0 ? void 0 : Member.UserId)
                                        PartyIds.add(Member.UserId);
                                }
                            }
                            PartyArray_1 = Array.from(PartyIds);
                            return [4 /*yield*/, BackboneUser_1.BackboneUser.findOne({ UserId: User.UserId }).lean()];
                        case 1:
                            FreshUser = _r.sent();
                            if (!FreshUser)
                                return [2 /*return*/, null];
                            FreshData = (0, GetTournamentData_1.getTournamentData)(FreshUser.Tournaments, TournamentId);
                            if (!FreshData)
                                return [2 /*return*/, null];
                            if (FreshData.KnockedOut)
                                return [2 /*return*/, null];
                            PhaseConfig = Tournament.Phases[PhaseId - 1];
                            TypeNum = Number(PhaseConfig.PhaseType) || Config_1.TournamentPhaseType.SingleEliminationBracket;
                            PhaseType_1 = Config_1.TournamentPhaseType[TypeNum];
                            if (PhaseType_1 !== "RoundRobin" && PhaseType_1 !== "Arena") {
                                CurrentPosition = (_o = FreshData.UserPosition) === null || _o === void 0 ? void 0 : _o.find(function (P) { return P.phaseid === PhaseId && P.groupid === 0; });
                                if (CurrentPosition && CurrentPosition.matchloses > 0)
                                    return [2 /*return*/, null];
                            }
                            if (FreshData === null || FreshData === void 0 ? void 0 : FreshData.UserMatch) {
                                return [2 /*return*/, {
                                        id: FreshData.UserMatch.id,
                                        secret: FreshData.UserMatch.secret,
                                        deadline: FreshData.UserMatch.deadline,
                                        matchid: FreshData.UserMatch.matchid,
                                        phaseid: FreshData.UserMatch.phaseid,
                                        groupid: FreshData.UserMatch.groupid,
                                        roundid: FreshData.UserMatch.roundid,
                                        playedgamecount: FreshData.UserMatch.playedgamecount,
                                        status: FreshData.UserMatch.status,
                                        tournamentid: FreshData.UserMatch.tournamentid,
                                        users: FreshData.UserMatch.users,
                                    }];
                            }
                            LastMatch = (_p = FreshData === null || FreshData === void 0 ? void 0 : FreshData.UserMatches) === null || _p === void 0 ? void 0 : _p[FreshData.UserMatches.length - 1];
                            if (!LastMatch)
                                return [2 /*return*/, null];
                            NextRound_1 = LastMatch.roundid + 1;
                            return [4 /*yield*/, Matches_1.Match.findOne({
                                    tournamentid: TournamentId,
                                    phaseid: PhaseId,
                                    roundid: NextRound_1,
                                    groupid: 0,
                                    "users.@user-id": { $in: PartyArray_1 },
                                }).lean()];
                        case 2:
                            ExistingMatch = _r.sent();
                            if (!ExistingMatch) return [3 /*break*/, 4];
                            MatchData_1 = {
                                id: ExistingMatch.id,
                                secret: ExistingMatch.secret,
                                deadline: ExistingMatch.deadline,
                                matchid: ExistingMatch.matchid,
                                phaseid: ExistingMatch.phaseid,
                                groupid: ExistingMatch.groupid,
                                roundid: ExistingMatch.roundid,
                                playedgamecount: ExistingMatch.playedgamecount,
                                status: ExistingMatch.status,
                                tournamentid: ExistingMatch.tournamentid,
                                users: ExistingMatch.users,
                            };
                            return [4 /*yield*/, BackboneUser_1.BackboneUser.updateMany((_j = { UserId: { $in: PartyArray_1 } }, _j["Tournaments.".concat(TournamentId)] = { $exists: true }, _j), { $set: (_k = {}, _k["Tournaments.".concat(TournamentId, ".UserMatch")] = MatchData_1, _k) })];
                        case 3:
                            _r.sent();
                            return [2 /*return*/, MatchData_1];
                        case 4: return [4 /*yield*/, Matches_1.Match.findOne({ id: LastMatch.id }).lean()];
                        case 5:
                            DatabaseMatch = _r.sent();
                            if (!DatabaseMatch)
                                return [2 /*return*/, null];
                            AllTeamIds = new Set();
                            for (_b = 0, _c = DatabaseMatch.users; _b < _c.length; _b++) {
                                User_3 = _c[_b];
                                if (User_3["@team-id"])
                                    AllTeamIds.add(User_3["@team-id"]);
                            }
                            TeamScores = new Map();
                            _loop_8 = function (TeamId) {
                                var TeamUsers_3 = DatabaseMatch.users.filter(function (U) { return U["@team-id"] === TeamId; });
                                var UserIds = TeamUsers_3.map(function (U) { return U["@user-id"]; });
                                TeamScores.set(TeamId, { points: 0, teamScore: 0, userIds: UserIds });
                            };
                            for (_d = 0, AllTeamIds_2 = AllTeamIds; _d < AllTeamIds_2.length; _d++) {
                                TeamId = AllTeamIds_2[_d];
                                _loop_8(TeamId);
                            }
                            for (_e = 0, _f = DatabaseMatch.users; _e < _f.length; _e++) {
                                User_4 = _f[_e];
                                if (User_4["@team-id"]) {
                                    TeamData = TeamScores.get(User_4["@team-id"]);
                                    MatchPoints = parseInt(User_4["@match-points"] || "0");
                                    TeamScore = parseInt(User_4["@team-score"] || "0");
                                    TeamData.points += MatchPoints;
                                    TeamData.teamScore = Math.max(TeamData.teamScore, TeamScore);
                                }
                            }
                            SortedTeams = Array.from(TeamScores.entries())
                                .sort(function (A, B) {
                                if (B[1].teamScore !== A[1].teamScore)
                                    return B[1].teamScore - A[1].teamScore;
                                return B[1].points - A[1].points;
                            })
                                .map(function (_a) {
                                var TeamId = _a[0], Data = _a[1];
                                return (__assign({ teamId: TeamId }, Data));
                            });
                            MinQualify = Math.max(1, Math.floor(Tournament.MaxPlayersPerMatch / 2));
                            QualifyingTeams = SortedTeams.slice(0, MinQualify).map(function (T) { return T.teamId; });
                            UserTeamId = (_q = DatabaseMatch.users.find(function (U) { return U["@user-id"] === User.UserId; })) === null || _q === void 0 ? void 0 : _q["@team-id"];
                            if (!UserTeamId || !QualifyingTeams.includes(UserTeamId))
                                return [2 /*return*/, null];
                            return [4 /*yield*/, Matches_1.Match.find({
                                    tournamentid: TournamentId,
                                    phaseid: PhaseId,
                                    roundid: NextRound_1,
                                    groupid: 0,
                                }).sort({ matchid: 1 })];
                        case 6:
                            SortedNextMatches = _r.sent();
                            if (SortedNextMatches.length === 0)
                                return [2 /*return*/, null];
                            QualifyingTeamUsers_1 = new Map();
                            for (_g = 0, _h = DatabaseMatch.users; _g < _h.length; _g++) {
                                User_5 = _h[_g];
                                if (QualifyingTeams.includes(User_5["@team-id"])) {
                                    if (!QualifyingTeamUsers_1.has(User_5["@team-id"])) {
                                        QualifyingTeamUsers_1.set(User_5["@team-id"], []);
                                    }
                                    QualifyingTeamUsers_1.get(User_5["@team-id"]).push(User_5);
                                }
                            }
                            SortedQualifyingTeams = QualifyingTeams.map(function (TeamId) { return QualifyingTeamUsers_1.get(TeamId); });
                            BaseSlotIndex = (LastMatch.matchid - 1) * MinQualify;
                            MyTeamIndex = -1;
                            for (i = 0; i < SortedQualifyingTeams.length; i++) {
                                TeamUsers_1 = SortedQualifyingTeams[i];
                                if (TeamUsers_1.some(function (U) { return U["@user-id"] === User.UserId; })) {
                                    MyTeamIndex = i;
                                    break;
                                }
                            }
                            if (MyTeamIndex === -1)
                                return [2 /*return*/, null];
                            TeamUsers_2 = SortedQualifyingTeams[MyTeamIndex];
                            AbsoluteSlotIndex = BaseSlotIndex + MyTeamIndex;
                            TargetMatchIndex = Math.floor(AbsoluteSlotIndex / Tournament.MaxPlayersPerMatch);
                            SlotInTargetMatch_1 = AbsoluteSlotIndex % Tournament.MaxPlayersPerMatch;
                            TargetMatch_1 = SortedNextMatches[TargetMatchIndex];
                            if (!TargetMatch_1)
                                return [2 /*return*/, null];
                            MatchLockKey_1 = "match-".concat(TargetMatch_1.id);
                            _r.label = 7;
                        case 7:
                            if (!MatchModificationLocks.has(MatchLockKey_1)) return [3 /*break*/, 9];
                            return [4 /*yield*/, MatchModificationLocks.get(MatchLockKey_1)];
                        case 8:
                            _r.sent();
                            return [3 /*break*/, 7];
                        case 9:
                            ModifyTask = (function () { return __awaiter(_this, void 0, void 0, function () {
                                var CurrentMatch, AlreadyInMatch, DoubleCheckUser, DoubleCheckData, DoubleCheckPosition, NewTeamId_1, UniqueUsers, NewUsers, UpdatedMatch, UniqueTeams, OldStatus, NewStatus, ShouldUpdateDeadline, RoundConfigs, Config, GameCount, TotalMinutes, AdjustedMinutes, SubtractedTime, CheckInTime, FinalMatchData, AllMatchUserIds, MatchDataForUsers;
                                var _a, _b;
                                var _c;
                                return __generator(this, function (_d) {
                                    switch (_d.label) {
                                        case 0:
                                            _d.trys.push([0, , 9, 10]);
                                            return [4 /*yield*/, Matches_1.Match.findOne({ id: TargetMatch_1.id }).lean()];
                                        case 1:
                                            CurrentMatch = _d.sent();
                                            if (!CurrentMatch)
                                                return [2 /*return*/];
                                            AlreadyInMatch = CurrentMatch.users.some(function (U) { return PartyArray_1.includes(U["@user-id"]); });
                                            if (AlreadyInMatch)
                                                return [2 /*return*/];
                                            return [4 /*yield*/, BackboneUser_1.BackboneUser.findOne({ UserId: User.UserId }).lean()];
                                        case 2:
                                            DoubleCheckUser = _d.sent();
                                            if (!DoubleCheckUser)
                                                return [2 /*return*/];
                                            DoubleCheckData = DoubleCheckUser.Tournaments.get
                                                ? DoubleCheckUser.Tournaments.get(TournamentId)
                                                : (0, GetTournamentData_1.getTournamentData)(User.Tournaments, TournamentId);
                                            if (!DoubleCheckData)
                                                return [2 /*return*/];
                                            if (DoubleCheckData.KnockedOut)
                                                return [2 /*return*/];
                                            if (PhaseType_1 !== "RoundRobin" && PhaseType_1 !== "Arena") {
                                                DoubleCheckPosition = (_c = DoubleCheckData.UserPosition) === null || _c === void 0 ? void 0 : _c.find(function (P) { return P.phaseid === PhaseId && P.groupid === 0; });
                                                if (DoubleCheckPosition && DoubleCheckPosition.matchloses > 0)
                                                    return [2 /*return*/];
                                            }
                                            NewTeamId_1 = (SlotInTargetMatch_1 + 1).toString();
                                            UniqueUsers = Array.from(new Map(TeamUsers_2.map(function (u) { return [u["@user-id"], u]; })).values()).slice(0, Tournament.PartySize);
                                            NewUsers = UniqueUsers.map(function (U) { return ({
                                                "@user-id": U["@user-id"],
                                                "@team-id": NewTeamId_1,
                                                "@checked-in": "0",
                                                "@nick": U["@nick"],
                                                "@user-score": "0",
                                                "@team-score": "0",
                                                "@user-points": "0",
                                                "@team-points": "0",
                                                "@match-points": "0",
                                                "@match-winner": "0",
                                            }); });
                                            return [4 /*yield*/, Matches_1.Match.updateOne({
                                                    id: TargetMatch_1.id,
                                                    "users.@user-id": { $nin: PartyArray_1 },
                                                }, {
                                                    $push: { users: { $each: NewUsers } },
                                                })];
                                        case 3:
                                            _d.sent();
                                            return [4 /*yield*/, Matches_1.Match.findOne({ id: TargetMatch_1.id })];
                                        case 4:
                                            UpdatedMatch = _d.sent();
                                            if (!UpdatedMatch)
                                                return [2 /*return*/];
                                            UniqueTeams = new Set(UpdatedMatch.users.map(function (U) { return U["@team-id"]; }).filter(function (Id) { return Id !== ""; })).size;
                                            OldStatus = UpdatedMatch.status;
                                            NewStatus = OldStatus;
                                            ShouldUpdateDeadline = false;
                                            if (UniqueTeams === Tournament.MaxPlayersPerMatch) {
                                                NewStatus = Config_1.TournamentMatchStatus.GameReady;
                                                ShouldUpdateDeadline = true;
                                            }
                                            else if (UniqueTeams >= 1) {
                                                NewStatus = Config_1.TournamentMatchStatus.WaitingForOpponent;
                                            }
                                            else {
                                                NewStatus = Config_1.TournamentMatchStatus.Created;
                                            }
                                            UpdatedMatch.status = NewStatus;
                                            if (ShouldUpdateDeadline) {
                                                RoundConfigs = (0, Rules_1.GetRoundConfigs)(Tournament, PhaseId);
                                                Config = RoundConfigs.get(NextRound_1) || { MinGameLength: 8, MaxLength: 12, MaxGameCount: 1 };
                                                GameCount = Config.MaxGameCount;
                                                TotalMinutes = GameCount * Config.MinGameLength;
                                                AdjustedMinutes = TotalMinutes === Config.MaxLength ? TotalMinutes - 1 : TotalMinutes;
                                                SubtractedTime = AdjustedMinutes * 60 * 1000 + 15000;
                                                CheckInTime = 2.5 * 60 * 1000;
                                                UpdatedMatch.deadline = new Date(Date.now() + CheckInTime + SubtractedTime);
                                            }
                                            return [4 /*yield*/, UpdatedMatch.save()];
                                        case 5:
                                            _d.sent();
                                            if (!ShouldUpdateDeadline) return [3 /*break*/, 8];
                                            return [4 /*yield*/, Matches_1.Match.findOne({ id: TargetMatch_1.id }).lean()];
                                        case 6:
                                            FinalMatchData = _d.sent();
                                            if (!FinalMatchData) return [3 /*break*/, 8];
                                            AllMatchUserIds = FinalMatchData.users.map(function (U) { return U["@user-id"]; });
                                            MatchDataForUsers = {
                                                id: FinalMatchData.id,
                                                secret: FinalMatchData.secret,
                                                deadline: FinalMatchData.deadline,
                                                matchid: FinalMatchData.matchid,
                                                phaseid: FinalMatchData.phaseid,
                                                groupid: FinalMatchData.groupid,
                                                roundid: FinalMatchData.roundid,
                                                playedgamecount: FinalMatchData.playedgamecount,
                                                status: FinalMatchData.status,
                                                tournamentid: FinalMatchData.tournamentid,
                                                users: FinalMatchData.users,
                                            };
                                            return [4 /*yield*/, BackboneUser_1.BackboneUser.updateMany((_a = { UserId: { $in: AllMatchUserIds } }, _a["Tournaments.".concat(TournamentId)] = { $exists: true }, _a), { $set: (_b = {}, _b["Tournaments.".concat(TournamentId, ".UserMatch")] = MatchDataForUsers, _b) })];
                                        case 7:
                                            _d.sent();
                                            _d.label = 8;
                                        case 8: return [3 /*break*/, 10];
                                        case 9:
                                            MatchModificationLocks.delete(MatchLockKey_1);
                                            return [7 /*endfinally*/];
                                        case 10: return [2 /*return*/];
                                    }
                                });
                            }); })();
                            MatchModificationLocks.set(MatchLockKey_1, ModifyTask);
                            return [4 /*yield*/, ModifyTask];
                        case 10:
                            _r.sent();
                            return [4 /*yield*/, Matches_1.Match.findOne({ id: TargetMatch_1.id }).lean()];
                        case 11:
                            FinalMatch = _r.sent();
                            if (!FinalMatch)
                                return [2 /*return*/, null];
                            MyTeamInMatch = FinalMatch.users.some(function (U) { return PartyArray_1.includes(U["@user-id"]); });
                            if (!MyTeamInMatch)
                                return [2 /*return*/, null];
                            MatchData = {
                                id: FinalMatch.id,
                                secret: FinalMatch.secret,
                                deadline: FinalMatch.deadline,
                                matchid: FinalMatch.matchid,
                                phaseid: FinalMatch.phaseid,
                                groupid: FinalMatch.groupid,
                                roundid: FinalMatch.roundid,
                                playedgamecount: FinalMatch.playedgamecount,
                                status: FinalMatch.status,
                                tournamentid: FinalMatch.tournamentid,
                                users: FinalMatch.users,
                            };
                            return [4 /*yield*/, BackboneUser_1.BackboneUser.updateMany((_l = { UserId: { $in: PartyArray_1 } }, _l["Tournaments.".concat(TournamentId)] = { $exists: true }, _l), { $set: (_m = {}, _m["Tournaments.".concat(TournamentId, ".UserMatch")] = MatchData, _m) })];
                        case 12:
                            _r.sent();
                            return [2 /*return*/, MatchData];
                        case 13:
                            Err_1 = _r.sent();
                            throw Err_1;
                        case 14:
                            BracketAssignmentLocks.delete(LockKey);
                            return [7 /*endfinally*/];
                        case 15: return [2 /*return*/];
                    }
                });
            }); })();
            BracketAssignmentLocks.set(LockKey, Task);
            return [2 /*return*/, Task];
        });
    });
}
function Qualify(User, Tournament) {
    return __awaiter(this, void 0, void 0, function () {
        var UserTournamentData, PhaseId, PhaseConfig, PhaseType, CurrentMatch, DatabaseMatch, HasWinner, UserTeamId, _i, _a, MatchUser, FreshMatch;
        var _b;
        return __generator(this, function (_c) {
            switch (_c.label) {
                case 0:
                    UserTournamentData = User.Tournaments.get(Tournament.TournamentId.toString());
                    if (!(UserTournamentData === null || UserTournamentData === void 0 ? void 0 : UserTournamentData.UserMatch))
                        return [2 /*return*/];
                    PhaseId = Tournament.CurrentPhaseId || 1;
                    PhaseConfig = Tournament.Phases[PhaseId - 1];
                    if (!PhaseConfig)
                        return [2 /*return*/];
                    PhaseType = Number(PhaseConfig.PhaseType);
                    CurrentMatch = UserTournamentData.UserMatch;
                    return [4 /*yield*/, Matches_1.Match.findOne({ id: CurrentMatch.id })];
                case 1:
                    DatabaseMatch = _c.sent();
                    if (!DatabaseMatch)
                        return [2 /*return*/];
                    HasWinner = DatabaseMatch.users.some(function (U) { return U["@match-winner"] === "1"; });
                    if (!!HasWinner) return [3 /*break*/, 4];
                    UserTeamId = (_b = DatabaseMatch.users.find(function (U) { return U["@user-id"] === User.UserId; })) === null || _b === void 0 ? void 0 : _b["@team-id"];
                    if (!UserTeamId) return [3 /*break*/, 4];
                    for (_i = 0, _a = DatabaseMatch.users; _i < _a.length; _i++) {
                        MatchUser = _a[_i];
                        if (MatchUser["@team-id"] === UserTeamId) {
                            MatchUser["@match-winner"] = "1";
                            MatchUser["@match-points"] = "1";
                            MatchUser["@team-score"] = "1";
                        }
                        else {
                            MatchUser["@match-winner"] = "0";
                            MatchUser["@match-points"] = "0";
                            MatchUser["@team-score"] = "0";
                        }
                    }
                    return [4 /*yield*/, DatabaseMatch.save()];
                case 2:
                    _c.sent();
                    return [4 /*yield*/, Matches_1.Match.findOne({ id: CurrentMatch.id }).lean()];
                case 3:
                    FreshMatch = _c.sent();
                    if (FreshMatch) {
                        UserTournamentData.UserMatch = {
                            id: FreshMatch.id,
                            secret: FreshMatch.secret,
                            deadline: FreshMatch.deadline,
                            matchid: FreshMatch.matchid,
                            phaseid: FreshMatch.phaseid,
                            groupid: FreshMatch.groupid,
                            roundid: FreshMatch.roundid,
                            playedgamecount: FreshMatch.playedgamecount,
                            status: FreshMatch.status,
                            tournamentid: FreshMatch.tournamentid,
                            users: FreshMatch.users,
                        };
                    }
                    _c.label = 4;
                case 4:
                    if (!(PhaseType === Config_1.TournamentPhaseType.RoundRobin || PhaseType === Config_1.TournamentPhaseType.Arena)) return [3 /*break*/, 6];
                    return [4 /*yield*/, (0, Phase_1.QualifyPhase)(User, Tournament)];
                case 5:
                    _c.sent();
                    return [3 /*break*/, 8];
                case 6: return [4 /*yield*/, QualifyFromBracket(User, Tournament)];
                case 7:
                    _c.sent();
                    _c.label = 8;
                case 8: return [2 /*return*/];
            }
        });
    });
}
function GetUserMatch(User, Tournament) {
    return __awaiter(this, void 0, void 0, function () {
        var PhaseId, UserTournamentData, UserPosition, GroupId, LastClosedMatch, MinRound, FoundMatch;
        var _a;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    PhaseId = Tournament.CurrentPhaseId || 1;
                    UserTournamentData = User.Tournaments.get(Tournament.TournamentId.toString());
                    if (!UserTournamentData || UserTournamentData.KnockedOut)
                        return [2 /*return*/, null];
                    UserPosition = (_a = UserTournamentData.UserPosition) === null || _a === void 0 ? void 0 : _a.find(function (P) { return P.phaseid === PhaseId; });
                    GroupId = (UserPosition === null || UserPosition === void 0 ? void 0 : UserPosition.groupid) || 0;
                    return [4 /*yield*/, Matches_1.Match.findOne({
                            "users.@user-id": User.UserId,
                            tournamentid: Tournament.TournamentId.toString(),
                            phaseid: PhaseId,
                            groupid: GroupId,
                            status: { $in: [Config_1.TournamentMatchStatus.Closed, Config_1.TournamentMatchStatus.GameFinished] },
                        })
                            .sort({ roundid: -1 })
                            .select("roundid")
                            .lean()];
                case 1:
                    LastClosedMatch = _b.sent();
                    MinRound = LastClosedMatch ? LastClosedMatch.roundid + 1 : 1;
                    return [4 /*yield*/, Matches_1.Match.findOne({
                            "users.@user-id": User.UserId,
                            tournamentid: Tournament.TournamentId.toString(),
                            phaseid: PhaseId,
                            groupid: GroupId,
                            roundid: { $gte: MinRound },
                            status: {
                                $nin: [Config_1.TournamentMatchStatus.Closed, Config_1.TournamentMatchStatus.GameFinished, Config_1.TournamentMatchStatus.GameInProgress],
                            },
                        })
                            .sort({ roundid: 1, matchid: 1 })
                            .lean()];
                case 2:
                    FoundMatch = _b.sent();
                    if (FoundMatch) {
                        return [2 /*return*/, {
                                id: FoundMatch.id,
                                secret: FoundMatch.secret,
                                deadline: FoundMatch.deadline,
                                matchid: FoundMatch.matchid,
                                phaseid: FoundMatch.phaseid,
                                groupid: FoundMatch.groupid,
                                roundid: FoundMatch.roundid,
                                playedgamecount: FoundMatch.playedgamecount,
                                status: FoundMatch.status,
                                users: JSON.parse(JSON.stringify(FoundMatch.users)),
                                tournamentid: FoundMatch.tournamentid,
                            }];
                    }
                    return [2 /*return*/, null];
            }
        });
    });
}
function AssignNextMatchIfNeeded(User, Tournament) {
    return __awaiter(this, void 0, void 0, function () {
        var UserInfo, PhaseId, PhaseConfig, PhaseType;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    UserInfo = User.Tournaments.get(Tournament.TournamentId.toString());
                    if (!UserInfo || UserInfo.KnockedOut)
                        return [2 /*return*/, null];
                    PhaseId = Tournament.CurrentPhaseId || 1;
                    PhaseConfig = Tournament.Phases[PhaseId - 1];
                    if (!PhaseConfig)
                        return [2 /*return*/, null];
                    PhaseType = Number(PhaseConfig.PhaseType);
                    if (!(PhaseType === Config_1.TournamentPhaseType.RoundRobin || PhaseType === Config_1.TournamentPhaseType.Arena)) return [3 /*break*/, 2];
                    return [4 /*yield*/, (0, Phase_1.CreateOrAssignMatch)(User, Tournament)];
                case 1: return [2 /*return*/, _a.sent()];
                case 2: return [4 /*yield*/, AssignNextMatchFromBracket(User, Tournament)];
                case 3: return [2 /*return*/, _a.sent()];
            }
        });
    });
}
function GetTournamentMatches(TournamentId, PhaseId, GroupId, FromRound, ToRound, MaxResults, Page) {
    return __awaiter(this, void 0, void 0, function () {
        var Skip, Phase, Query, _a, Matches, Total, FormattedMatches;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    Skip = (Page - 1) * MaxResults;
                    Phase = PhaseId || 1;
                    Query = { tournamentid: TournamentId, phaseid: Phase, groupid: GroupId };
                    if (FromRound > 0 && ToRound > 0) {
                        Query.roundid = { $gte: FromRound, $lte: ToRound };
                    }
                    return [4 /*yield*/, Promise.all([
                            Matches_1.Match.find(Query).sort({ roundid: 1, matchid: 1 }).skip(Skip).limit(MaxResults).lean(),
                            Matches_1.Match.countDocuments(Query),
                        ])];
                case 1:
                    _a = _b.sent(), Matches = _a[0], Total = _a[1];
                    FormattedMatches = Matches.map(function (M) { return ({
                        id: M.id,
                        secret: null,
                        deadline: M.deadline,
                        matchid: M.matchid,
                        phaseid: M.phaseid,
                        groupid: M.groupid,
                        roundid: M.roundid,
                        playedgamecount: M.playedgamecount,
                        status: M.status,
                        users: M.users,
                        tournamentid: M.tournamentid,
                    }); });
                    return [2 /*return*/, {
                            pagination: { totalResultCount: Total, maxResults: MaxResults, currentPage: Page },
                            matches: FormattedMatches,
                        }];
            }
        });
    });
}
