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
exports.TournamentGetData = TournamentGetData;
var GetTournamentData_1 = require("../../Modules/GetTournamentData");
var BackboneUser_1 = require("../../Models/BackboneUser");
var LPUser_1 = require("../../Models/LPUser");
var Matches_1 = require("../../Models/Matches");
var Tournament_1 = require("../../Models/Tournament");
var Config_1 = require("../Config");
var Properties_1 = require("../Settings/Properties");
var Rules_1 = require("../Settings/Rules");
var GetMatches_1 = require("./GetMatches");
function ToJSON(Obj) {
    if (!Obj)
        return Obj;
    if (Array.isArray(Obj))
        return Obj.map(ToJSON);
    if (typeof Obj !== "object")
        return Obj;
    if (Obj.toJSON)
        return Obj.toJSON();
    if (Obj._doc)
        return ToJSON(Obj._doc);
    var Cleaned = {};
    for (var Key in Obj) {
        if (Key.startsWith("$") || Key.startsWith("_") || Key === "__v")
            continue;
        Cleaned[Key] = ToJSON(Obj[Key]);
    }
    return Cleaned;
}
function FormatMatchDeadline(MatchData) {
    if (!MatchData)
        return null;
    var Clean = ToJSON(MatchData);
    if (Clean.deadline instanceof Date) {
        Clean.deadline = Clean.deadline.toISOString();
    }
    return Clean;
}
function GetUserData(UserId, TournamentId) {
    return __awaiter(this, void 0, void 0, function () {
        var User, Data;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, BackboneUser_1.BackboneUser.findOne({ UserId: UserId }).lean()];
                case 1:
                    User = _a.sent();
                    if (!User)
                        return [2 /*return*/, null];
                    Data = (0, GetTournamentData_1.getTournamentData)(User.Tournaments, TournamentId);
                    if (!Data)
                        return [2 /*return*/, null];
                    return [2 /*return*/, __assign(__assign({}, Data), { UserPosition: Data.UserPosition || [] })];
            }
        });
    });
}
function TournamentGetData(TournamentId, GetAll, Ready, Token) {
    return __awaiter(this, void 0, void 0, function () {
        var _a, Tour, LPAccount, User, SignedCount, Opens, Starts, Closes, Now, Status, _b, _c, _d, Phase_1, IsFinalPhase, AllMatches, LastRoundNumber_1, _i, AllMatches_1, MatchDoc, LastRoundMatches, AllLastRoundClosed, Response, Info, IsAdmin, IsInviteOnly, IsInvited, TeammatesUserIds, DatabaseTeammates_1, CurrentUser, Phase, UserData, DatabaseMatch, ValidateMatch, UpdatedMatch, PhaseConfig, TypeNum, PhaseType, Pos, NewMatch, PhaseConfig, TypeNum, PhaseType, Pos, UserData_1, CurrentMatch, UserInMatch, WinnerInMatch, WinnerId, Winner, UpdatedUser, UpdatedInfo, NewMatch, Configs, Deadline, GracePeriod, IsPassed, CheckedInUsers_1, PartyIds_1, AllPartyCheckedIn, OtherTeamsCheckedIn, UpdatedUsers, UpdatedUser, UpdatedInfo, NewMatch, RefreshedMatch, FreshMatch, UniqueTeams, Configs, Config, NewDeadline, GameCount, TotalMinutes, AdjustedMinutes, SubtractedTime, CheckInTime, UpdatedFreshMatch, DatabaseMatch_1, UserData_2;
        var _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q;
        var _r, _s, _t, _u, _v, _w, _x, _y, _z, _0, _1, _2, _3, _4, _5, _6, _7, _8, _9, _10, _11, _12, _13, _14, _15;
        return __generator(this, function (_16) {
            switch (_16.label) {
                case 0: return [4 /*yield*/, Promise.all([
                        Tournament_1.Tournament.findOne({ TournamentId: TournamentId.toString() }),
                        LPUser_1.LPUser.findOne({ AccessToken: Token }).lean(),
                    ])];
                case 1:
                    _a = _16.sent(), Tour = _a[0], LPAccount = _a[1];
                    if (!Tour || !LPAccount)
                        return [2 /*return*/, { message: "" }];
                    return [4 /*yield*/, BackboneUser_1.BackboneUser.findOne({ UserId: LPAccount.UserId })];
                case 2:
                    User = _16.sent();
                    if (!User)
                        return [2 /*return*/, { message: "" }];
                    return [4 /*yield*/, BackboneUser_1.BackboneUser.countDocuments((_e = {},
                            _e["Tournaments.".concat(TournamentId)] = { $exists: true },
                            _e["Tournaments.".concat(TournamentId, ".SignedUp")] = true,
                            _e))];
                case 3:
                    SignedCount = _16.sent();
                    if (Tour.CurrentInvites != SignedCount)
                        Tour.CurrentInvites = SignedCount;
                    Opens = new Date(Tour.SignupStart);
                    Starts = new Date(Tour.StartTime);
                    Closes = new Date(Starts.getTime() - 75 * 1000);
                    Now = new Date();
                    Status = Config_1.TournamentStatus.NotStarted;
                    if (!(Tour.Status !== Config_1.TournamentStatus.Canceled && Tour.Status !== Config_1.TournamentStatus.Finished)) return [3 /*break*/, 14];
                    if (!(Now < Opens)) return [3 /*break*/, 4];
                    Status = Config_1.TournamentStatus.NotStarted;
                    return [3 /*break*/, 13];
                case 4:
                    if (!(Now <= Closes)) return [3 /*break*/, 5];
                    Status = Config_1.TournamentStatus.InvitationOpen;
                    return [3 /*break*/, 13];
                case 5:
                    if (!(Now < Starts)) return [3 /*break*/, 7];
                    Status = Config_1.TournamentStatus.InvitationClose;
                    return [4 /*yield*/, (0, GetMatches_1.GenerateBracketMatches)(Tour)];
                case 6:
                    _16.sent();
                    return [3 /*break*/, 13];
                case 7:
                    if (!!Tour.CurrentPhaseStarted) return [3 /*break*/, 10];
                    Tour.CurrentPhaseId = 1;
                    Tour.CurrentPhaseStarted = new Date();
                    _b = Tour;
                    _c = Date.bind;
                    _d = Date.now();
                    return [4 /*yield*/, (0, Properties_1.GetNextPhaseStarted)(Tour)];
                case 8:
                    _b.NextPhaseStarted = new (_c.apply(Date, [void 0, _d + (_16.sent())]))();
                    return [4 /*yield*/, Tour.save()];
                case 9:
                    _16.sent();
                    _16.label = 10;
                case 10:
                    Status = Config_1.TournamentStatus.Running;
                    Phase_1 = Tour.CurrentPhaseId || 1;
                    IsFinalPhase = Phase_1 === Tour.Phases.length;
                    if (!IsFinalPhase) return [3 /*break*/, 13];
                    return [4 /*yield*/, Matches_1.Match.find({
                            tournamentid: TournamentId.toString(),
                            phaseid: Phase_1,
                            groupid: 0,
                        }).lean()];
                case 11:
                    AllMatches = _16.sent();
                    LastRoundNumber_1 = 0;
                    for (_i = 0, AllMatches_1 = AllMatches; _i < AllMatches_1.length; _i++) {
                        MatchDoc = AllMatches_1[_i];
                        if (MatchDoc.roundid > LastRoundNumber_1) {
                            LastRoundNumber_1 = MatchDoc.roundid;
                        }
                    }
                    LastRoundMatches = AllMatches.filter(function (m) { return m.roundid === LastRoundNumber_1; });
                    AllLastRoundClosed = LastRoundMatches.length > 0 &&
                        LastRoundMatches.every(function (m) { return m.status === Config_1.TournamentMatchStatus.Closed || m.status === Config_1.TournamentMatchStatus.GameFinished; });
                    if (!AllLastRoundClosed) return [3 /*break*/, 13];
                    Tour.Status = Config_1.TournamentStatus.Finished;
                    Status = Config_1.TournamentStatus.Finished;
                    return [4 /*yield*/, Tour.save()];
                case 12:
                    _16.sent();
                    _16.label = 13;
                case 13: return [3 /*break*/, 15];
                case 14:
                    Status = Tour.Status;
                    _16.label = 15;
                case 15:
                    Response = {
                        party: [{}],
                        userPosition: [],
                        userMatch: null,
                        userMatches: [],
                        tournamentData: [
                            {
                                id: Tour.TournamentId,
                                type: Tour.TournamentType,
                                status: Status,
                                tournamenttime: Tour.StartTime.toISOString(),
                                cashStatus: 0,
                                cashTournament: false,
                                season: 1,
                                seasonpart: 1,
                                invitationopens: Tour.SignupStart.toISOString(),
                                invitationcloses: Closes.toISOString(),
                                maxinvites: Tour.MaxInvites,
                                partysize: Tour.PartySize,
                                currentinvites: Tour.CurrentInvites,
                                phasecount: Tour.Phases.length,
                                roundcount: Tour.RoundCount,
                                sponsorimage: "",
                                sponsorname: "",
                                currentphaseid: Tour.CurrentPhaseId || 0,
                                currentphasestarted: ((_r = Tour.CurrentPhaseStarted) === null || _r === void 0 ? void 0 : _r.toISOString()) || null,
                                nextphase: ((_s = Tour.NextPhaseStarted) === null || _s === void 0 ? void 0 : _s.toISOString()) || null,
                                name: Tour.TournamentName,
                                image: null,
                                icon: Tour.TournamentImage,
                                "theme-color": Tour.TournamentColor,
                                data: {
                                    "tournament-data": {
                                        "invitation-setting": [
                                            {
                                                requirements: [
                                                    { "custom-requirement": [{ "@name": "server_region", "@value": Tour.Region.toLowerCase() }] },
                                                ],
                                            },
                                        ],
                                        "rules-setting": [(0, Rules_1.GetRulesSettings)(Tour)],
                                        "prize-setting": [
                                            {
                                                reward: [
                                                    {
                                                        "@position": "1",
                                                        item: [{ "@amount": "1", "@type": "10", "@id": "1019395748292202883", "@external-id": "10" }],
                                                    },
                                                ],
                                            },
                                        ],
                                        "property-setting": (0, Properties_1.GetProperties)(Tour),
                                        "description-data": [
                                            {
                                                language: [
                                                    {
                                                        "@code": "en",
                                                        name: [{ "#text": [{ value: Tour.TournamentName }] }],
                                                        policy: [{ "@url": "" }],
                                                        general: [{ "@main-icon": Tour.TournamentImage, "@theme-color": Tour.TournamentColor }],
                                                    },
                                                ],
                                            },
                                        ],
                                        "sponsor-data": [{ "@name": "", "@image": "" }],
                                        "stream-data": [{ "@stream-link": (_t = Tour.Properties.StreamURL) !== null && _t !== void 0 ? _t : "" }],
                                        "winner-data": ((_v = (_u = Tour.Winners) === null || _u === void 0 ? void 0 : _u.length) !== null && _v !== void 0 ? _v : 0) > 0
                                            ? [{ user: ((_w = Tour.Winners) !== null && _w !== void 0 ? _w : []).map(function (W) { return ({ "@user-id": W.userId, "@nick": W.nick }); }) }]
                                            : undefined,
                                    },
                                },
                                privateCode: null,
                                inviteId: null,
                                inviteAceptedAt: null,
                                inviteDeclinedAt: null,
                                inviteStatus: Config_1.TournamentUserStatus.Confirmed,
                                invitePartyId: null,
                                inviteIsPartyLeader: false,
                                invitePartyCode: null,
                                checkIn: true,
                                prizeDelivered: null,
                                userPlace: 0,
                                isAdministrator: false,
                            },
                        ],
                    };
                    Info = (_x = User.Tournaments) === null || _x === void 0 ? void 0 : _x.get(TournamentId.toString());
                    IsAdmin = Tour.Properties.AdminIds.includes(User.UserId);
                    IsInviteOnly = (_y = Tour.Properties) === null || _y === void 0 ? void 0 : _y.IsInvitationOnly;
                    IsInvited = IsInviteOnly && ((_0 = (_z = Tour.Properties) === null || _z === void 0 ? void 0 : _z.InvitedIds) === null || _0 === void 0 ? void 0 : _0.includes(User.UserId));
                    if (IsAdmin)
                        Response.tournamentData[0].isAdministrator = true;
                    if ((IsInviteOnly && IsInvited) || !IsInviteOnly)
                        Response.tournamentData[0].openregistration = 0;
                    if (Tour.EntryFee && Tour.EntryFee > 0) {
                        Response.tournamentData[0].data["tournament-data"]["invitation-setting"].push({
                            "entry-fee": [
                                {
                                    item: [
                                        {
                                            "@amount": Tour.EntryFee.toString(),
                                            "@type": "10",
                                            "@id": ((_1 = Tour.PrizepoolId) === null || _1 === void 0 ? void 0 : _1.toString()) || "null",
                                            "@external-id": "4",
                                        },
                                    ],
                                },
                            ],
                        });
                    }
                    if (!(Info === null || Info === void 0 ? void 0 : Info.SignedUp))
                        return [2 /*return*/, Response];
                    if (!(IsInviteOnly && !IsInvited)) return [3 /*break*/, 17];
                    Info.SignedUp = false;
                    return [4 /*yield*/, Promise.all([
                            User.save(),
                            Tournament_1.Tournament.updateOne({ TournamentId: Tour.TournamentId }, { $inc: { CurrentInvites: -1 } }),
                        ])];
                case 16:
                    _16.sent();
                    return [2 /*return*/, Response];
                case 17:
                    Response.tournamentData[0].inviteId = ((_2 = Info.InviteId) === null || _2 === void 0 ? void 0 : _2.toString()) || null;
                    Response.tournamentData[0].invitePartyId = ((_3 = Info.InviteId) === null || _3 === void 0 ? void 0 : _3.toString()) || null;
                    if (Tour.PartySize > 1)
                        Response.tournamentData[0].invitePartyCode = Info.PartyCode || null;
                    Response.tournamentData[0].inviteStatus = Config_1.TournamentUserStatus.Confirmed;
                    Response.tournamentData[0].inviteAceptedAt = Info.AcceptedAt.toISOString();
                    Response.tournamentData[0].checkIn = true;
                    if (!Info.PartyMembers) return [3 /*break*/, 21];
                    Response.party = Info.PartyMembers.map(function (PartyUser) { return ({
                        userId: PartyUser.UserId.toString(),
                        status: PartyUser.Status,
                        checkIn: true,
                        isPartyLeader: PartyUser.IsPartyLeader,
                        nick: PartyUser.Username,
                    }); });
                    if (!(User.Username !== ((_4 = Response.party.find(function (p) { return p.userId === User.UserId; })) === null || _4 === void 0 ? void 0 : _4.nick))) return [3 /*break*/, 20];
                    TeammatesUserIds = Info.PartyMembers.map(function (pm) { return pm.UserId; });
                    return [4 /*yield*/, BackboneUser_1.BackboneUser.find({ UserId: { $in: TeammatesUserIds } }).lean()];
                case 18:
                    DatabaseTeammates_1 = _16.sent();
                    Info.PartyMembers = Info.PartyMembers.map(function (pm) {
                        var fresh = DatabaseTeammates_1.find(function (u) { return u.UserId === pm.UserId; });
                        return fresh ? __assign(__assign({}, pm), { Username: fresh.Username }) : pm;
                    });
                    Response.party = Info.PartyMembers.map(function (PartyUser) { return ({
                        userId: PartyUser.UserId.toString(),
                        status: PartyUser.Status,
                        checkIn: true,
                        isPartyLeader: PartyUser.IsPartyLeader,
                        nick: PartyUser.Username,
                    }); });
                    return [4 /*yield*/, User.save()];
                case 19:
                    _16.sent();
                    _16.label = 20;
                case 20:
                    CurrentUser = Info.PartyMembers.find(function (PartyUser) { return PartyUser.UserId === User.UserId; });
                    if (CurrentUser) {
                        Response.tournamentData[0].inviteIsPartyLeader = CurrentUser.IsPartyLeader;
                        if (Info.PartyMembers.some(function (any) { return any.IsKicked; }))
                            Response.tournamentData[0].inviteStatus = Config_1.TournamentUserStatus.KickedOutByAdmin;
                    }
                    _16.label = 21;
                case 21:
                    if (!(Now < Starts)) return [3 /*break*/, 23];
                    return [4 /*yield*/, Promise.all([Tour.save(), User.save()])];
                case 22:
                    _16.sent();
                    return [2 /*return*/, Response];
                case 23:
                    if (((_7 = (_6 = (_5 = User.Tournaments) === null || _5 === void 0 ? void 0 : _5.get(Tour.TournamentId.toString())) === null || _6 === void 0 ? void 0 : _6.PartyMembers) === null || _7 === void 0 ? void 0 : _7.length) !== Tour.PartySize &&
                        Info.PartyMembers) {
                        Info.PartyMembers.forEach(function (PartyUser) { return (PartyUser.Status = Config_1.TournamentUserStatus.PartyNotFull); });
                        Response.tournamentData[0].inviteStatus = Config_1.TournamentUserStatus.PartyNotFull;
                    }
                    Phase = Tour.CurrentPhaseId || 1;
                    return [4 /*yield*/, GetUserData(User.UserId, TournamentId.toString())];
                case 24:
                    UserData = _16.sent();
                    Response.userPosition = UserData ? UserData.UserPosition : [];
                    if (GetAll === 0) {
                        Response.party = [];
                        Response.tournamentData = [];
                    }
                    return [4 /*yield*/, (0, GetMatches_1.GetUserMatch)(User, Tour)];
                case 25:
                    DatabaseMatch = _16.sent();
                    Response.userMatch = FormatMatchDeadline(DatabaseMatch);
                    if (!(Info.UserMatch && Info.UserMatch.id)) return [3 /*break*/, 28];
                    return [4 /*yield*/, Matches_1.Match.findOne({
                            id: Info.UserMatch.id,
                            status: { $in: [Config_1.TournamentMatchStatus.Closed, Config_1.TournamentMatchStatus.GameFinished] },
                        }).lean()];
                case 26:
                    ValidateMatch = _16.sent();
                    if (!ValidateMatch) return [3 /*break*/, 28];
                    Info.UserMatch = null;
                    return [4 /*yield*/, BackboneUser_1.BackboneUser.updateOne({ UserId: User.UserId }, { $set: (_f = {}, _f["Tournaments.".concat(Tour.TournamentId, ".UserMatch")] = null, _f) })];
                case 27:
                    _16.sent();
                    Response.userMatch = null;
                    _16.label = 28;
                case 28:
                    if (((_8 = Info.UserMatches) === null || _8 === void 0 ? void 0 : _8.length) > 0) {
                        Response.userMatches = Info.UserMatches.map(function (OldMatches) { return FormatMatchDeadline(OldMatches); });
                    }
                    if (!(Ready === 0 && Response.userMatch)) return [3 /*break*/, 31];
                    return [4 /*yield*/, Matches_1.Match.findOne({ id: Response.userMatch.id }).lean()];
                case 29:
                    UpdatedMatch = _16.sent();
                    if (!UpdatedMatch) return [3 /*break*/, 31];
                    Response.userMatch = FormatMatchDeadline(UpdatedMatch);
                    return [4 /*yield*/, BackboneUser_1.BackboneUser.findOneAndUpdate({ UserId: User.UserId }, { $set: (_g = {}, _g["Tournaments.".concat(Tour.TournamentId, ".UserMatch")] = Response.userMatch, _g) })];
                case 30:
                    _16.sent();
                    _16.label = 31;
                case 31:
                    if (!(Ready === 1 && GetAll === 1)) return [3 /*break*/, 34];
                    PhaseConfig = Tour.Phases[Phase - 1];
                    TypeNum = Number(PhaseConfig.PhaseType) || Config_1.TournamentPhaseType.SingleEliminationBracket;
                    PhaseType = Config_1.TournamentPhaseType[TypeNum];
                    if (PhaseType !== "RoundRobin" && PhaseType !== "Arena") {
                        Pos = (_9 = Info.UserPosition) === null || _9 === void 0 ? void 0 : _9.find(function (Pos) { return Pos.phaseid === Phase; });
                        if (Pos && Pos.matchloses > 0) {
                            Info.KnockedOut = true;
                        }
                    }
                    if (!(!Response.userMatch && !Info.KnockedOut)) return [3 /*break*/, 34];
                    return [4 /*yield*/, (0, GetMatches_1.AssignNextMatchIfNeeded)(User, Tour)];
                case 32:
                    _16.sent();
                    return [4 /*yield*/, (0, GetMatches_1.GetUserMatch)(User, Tour)];
                case 33:
                    NewMatch = _16.sent();
                    if (NewMatch)
                        Response.userMatch = FormatMatchDeadline(NewMatch);
                    _16.label = 34;
                case 34:
                    if (!(Ready === 1 && GetAll === 0 && Response.userMatch)) return [3 /*break*/, 76];
                    PhaseConfig = Tour.Phases[Phase - 1];
                    TypeNum = Number(PhaseConfig.PhaseType) || Config_1.TournamentPhaseType.SingleEliminationBracket;
                    PhaseType = Config_1.TournamentPhaseType[TypeNum];
                    if (PhaseType !== "RoundRobin" && PhaseType !== "Arena") {
                        Pos = (_10 = Info.UserPosition) === null || _10 === void 0 ? void 0 : _10.find(function (Pos) { return Pos.phaseid === Phase; });
                        if (Pos && Pos.matchloses > 0) {
                            Info.KnockedOut = true;
                        }
                    }
                    if (!Info.KnockedOut) return [3 /*break*/, 37];
                    Response.userMatch = null;
                    if (((_11 = Info.UserMatches) === null || _11 === void 0 ? void 0 : _11.length) > 0) {
                        Response.userMatches = Info.UserMatches.map(function (HistoryMatch) { return FormatMatchDeadline(HistoryMatch); });
                    }
                    return [4 /*yield*/, GetUserData(User.UserId, TournamentId.toString())];
                case 35:
                    UserData_1 = _16.sent();
                    Response.userPosition = UserData_1 ? UserData_1.UserPosition : [];
                    return [4 /*yield*/, Promise.all([Tour.save(), User.save()])];
                case 36:
                    _16.sent();
                    return [2 /*return*/, ToJSON(Response)];
                case 37: return [4 /*yield*/, Matches_1.Match.findOne({ id: Response.userMatch.id }).lean()];
                case 38:
                    CurrentMatch = _16.sent();
                    if (!!CurrentMatch) return [3 /*break*/, 41];
                    Response.userMatch = null;
                    return [4 /*yield*/, BackboneUser_1.BackboneUser.findOneAndUpdate({ UserId: User.UserId }, { $set: (_h = {}, _h["Tournaments.".concat(Tour.TournamentId, ".UserMatch")] = null, _h) })];
                case 39:
                    _16.sent();
                    return [4 /*yield*/, Promise.all([Tour.save(), User.save()])];
                case 40:
                    _16.sent();
                    return [2 /*return*/, ToJSON(Response)];
                case 41:
                    if (!(CurrentMatch.status === Config_1.TournamentMatchStatus.Closed ||
                        CurrentMatch.status === Config_1.TournamentMatchStatus.GameFinished)) return [3 /*break*/, 44];
                    Response.userMatch = null;
                    return [4 /*yield*/, BackboneUser_1.BackboneUser.findOneAndUpdate({ UserId: User.UserId }, { $set: (_j = {}, _j["Tournaments.".concat(Tour.TournamentId, ".UserMatch")] = null, _j) })];
                case 42:
                    _16.sent();
                    return [4 /*yield*/, Promise.all([Tour.save(), User.save()])];
                case 43:
                    _16.sent();
                    return [2 /*return*/, ToJSON(Response)];
                case 44:
                    UserInMatch = CurrentMatch.users.find(function (MatchUser) { return MatchUser["@user-id"] === User.UserId; });
                    if (!!UserInMatch) return [3 /*break*/, 47];
                    Response.userMatch = null;
                    return [4 /*yield*/, BackboneUser_1.BackboneUser.findOneAndUpdate({ UserId: User.UserId }, { $set: (_k = {}, _k["Tournaments.".concat(Tour.TournamentId, ".UserMatch")] = null, _k) })];
                case 45:
                    _16.sent();
                    return [4 /*yield*/, Promise.all([Tour.save(), User.save()])];
                case 46:
                    _16.sent();
                    return [2 /*return*/, ToJSON(Response)];
                case 47:
                    WinnerInMatch = CurrentMatch.users.find(function (MatchUser) { return MatchUser["@match-winner"] === "1"; });
                    if (!WinnerInMatch) return [3 /*break*/, 56];
                    WinnerId = WinnerInMatch["@user-id"];
                    return [4 /*yield*/, BackboneUser_1.BackboneUser.findOne({ UserId: WinnerId })];
                case 48:
                    Winner = _16.sent();
                    if (!Winner) return [3 /*break*/, 54];
                    return [4 /*yield*/, (0, GetMatches_1.Qualify)(Winner, Tour)];
                case 49:
                    _16.sent();
                    if (!(WinnerId === User.UserId)) return [3 /*break*/, 54];
                    return [4 /*yield*/, BackboneUser_1.BackboneUser.findOne({ UserId: User.UserId })];
                case 50:
                    UpdatedUser = _16.sent();
                    UpdatedInfo = UpdatedUser === null || UpdatedUser === void 0 ? void 0 : UpdatedUser.Tournaments.get(Tour.TournamentId.toString());
                    if (!UpdatedInfo) return [3 /*break*/, 54];
                    return [4 /*yield*/, (0, GetMatches_1.GetUserMatch)(UpdatedUser, Tour)];
                case 51:
                    NewMatch = _16.sent();
                    Response.userMatch = FormatMatchDeadline(NewMatch);
                    if (!NewMatch) return [3 /*break*/, 53];
                    return [4 /*yield*/, BackboneUser_1.BackboneUser.findOneAndUpdate({ UserId: UpdatedUser.UserId }, { $set: (_l = {}, _l["Tournaments.".concat(Tour.TournamentId, ".UserMatch")] = FormatMatchDeadline(NewMatch), _l) })];
                case 52:
                    _16.sent();
                    _16.label = 53;
                case 53:
                    if (((_12 = UpdatedInfo.UserMatches) === null || _12 === void 0 ? void 0 : _12.length) > 0) {
                        Response.userMatches = UpdatedInfo.UserMatches.map(function (HistoryMatch) {
                            return FormatMatchDeadline(HistoryMatch);
                        });
                    }
                    _16.label = 54;
                case 54: return [4 /*yield*/, Promise.all([Tour.save(), User.save()])];
                case 55:
                    _16.sent();
                    return [2 /*return*/, ToJSON(Response)];
                case 56:
                    if (!(UserInMatch["@checked-in"] === "1")) return [3 /*break*/, 68];
                    Configs = (0, Rules_1.GetRoundConfigs)(Tour);
                    Deadline = (0, GetMatches_1.GetMatchDeadline)(CurrentMatch, Tour, Configs);
                    GracePeriod = new Date(Deadline.getTime() + 5000);
                    IsPassed = Now >= GracePeriod;
                    if (!IsPassed) return [3 /*break*/, 65];
                    CheckedInUsers_1 = CurrentMatch.users.filter(function (MatchUser) { return MatchUser["@checked-in"] === "1"; });
                    PartyIds_1 = ((_13 = Info.PartyMembers) === null || _13 === void 0 ? void 0 : _13.map(function (PartyUser) { return PartyUser.UserId.toString(); })) || [User.UserId];
                    AllPartyCheckedIn = PartyIds_1.every(function (PartyId) {
                        return CheckedInUsers_1.some(function (CheckedUser) { return CheckedUser["@user-id"] === PartyId; });
                    });
                    OtherTeamsCheckedIn = CurrentMatch.users.some(function (MatchUser) { return !PartyIds_1.includes(MatchUser["@user-id"]) && MatchUser["@checked-in"] === "1"; });
                    if (!(AllPartyCheckedIn && !OtherTeamsCheckedIn)) return [3 /*break*/, 65];
                    UpdatedUsers = CurrentMatch.users.map(function (MatchUser) {
                        if (PartyIds_1.includes(MatchUser["@user-id"])) {
                            return __assign(__assign({}, MatchUser), { "@match-winner": "1", "@match-points": "1", "@team-score": "1" });
                        }
                        return __assign(__assign({}, MatchUser), { "@match-winner": "0", "@match-points": "0", "@team-score": "0" });
                    });
                    return [4 /*yield*/, Matches_1.Match.updateOne({
                            id: Response.userMatch.id,
                            status: { $nin: [Config_1.TournamentMatchStatus.Closed, Config_1.TournamentMatchStatus.GameFinished] },
                        }, { $set: { users: UpdatedUsers, status: Config_1.TournamentMatchStatus.Closed } })];
                case 57:
                    _16.sent();
                    return [4 /*yield*/, (0, GetMatches_1.Qualify)(User, Tour)];
                case 58:
                    _16.sent();
                    return [4 /*yield*/, BackboneUser_1.BackboneUser.findOne({ UserId: User.UserId })];
                case 59:
                    UpdatedUser = _16.sent();
                    UpdatedInfo = UpdatedUser === null || UpdatedUser === void 0 ? void 0 : UpdatedUser.Tournaments.get(Tour.TournamentId.toString());
                    if (!UpdatedInfo) return [3 /*break*/, 63];
                    return [4 /*yield*/, (0, GetMatches_1.GetUserMatch)(UpdatedUser, Tour)];
                case 60:
                    NewMatch = _16.sent();
                    Response.userMatch = FormatMatchDeadline(NewMatch);
                    if (!NewMatch) return [3 /*break*/, 62];
                    return [4 /*yield*/, BackboneUser_1.BackboneUser.findOneAndUpdate({ UserId: UpdatedUser.UserId }, { $set: (_m = {}, _m["Tournaments.".concat(Tour.TournamentId, ".UserMatch")] = FormatMatchDeadline(NewMatch), _m) })];
                case 61:
                    _16.sent();
                    _16.label = 62;
                case 62:
                    if (((_14 = UpdatedInfo.UserMatches) === null || _14 === void 0 ? void 0 : _14.length) > 0) {
                        Response.userMatches = UpdatedInfo.UserMatches.map(function (HistoryMatch) {
                            return FormatMatchDeadline(HistoryMatch);
                        });
                    }
                    _16.label = 63;
                case 63: return [4 /*yield*/, Promise.all([Tour.save(), User.save()])];
                case 64:
                    _16.sent();
                    return [2 /*return*/, ToJSON(Response)];
                case 65: return [4 /*yield*/, Matches_1.Match.findOne({ id: Response.userMatch.id }).lean()];
                case 66:
                    RefreshedMatch = _16.sent();
                    Response.userMatch = FormatMatchDeadline(RefreshedMatch);
                    return [4 /*yield*/, Promise.all([Tour.save(), User.save()])];
                case 67:
                    _16.sent();
                    return [2 /*return*/, ToJSON(Response)];
                case 68: return [4 /*yield*/, Matches_1.Match.updateOne({
                        id: Response.userMatch.id,
                        status: { $nin: [Config_1.TournamentMatchStatus.Closed, Config_1.TournamentMatchStatus.GameFinished] },
                    }, { $set: { "users.$[elem].@checked-in": "1" } }, { arrayFilters: [{ "elem.@user-id": User.UserId.toString() }] })];
                case 69:
                    _16.sent();
                    return [4 /*yield*/, Matches_1.Match.findOne({ id: Response.userMatch.id }).lean()];
                case 70:
                    FreshMatch = _16.sent();
                    if (!FreshMatch) return [3 /*break*/, 75];
                    Response.userMatch = FormatMatchDeadline(FreshMatch);
                    return [4 /*yield*/, BackboneUser_1.BackboneUser.findOneAndUpdate({ UserId: User.UserId }, { $set: (_o = {}, _o["Tournaments.".concat(Tour.TournamentId, ".UserMatch")] = FormatMatchDeadline(FreshMatch), _o) })];
                case 71:
                    _16.sent();
                    if (!(FreshMatch.status === Config_1.TournamentMatchStatus.WaitingForOpponent)) return [3 /*break*/, 75];
                    UniqueTeams = new Set(FreshMatch.users.map(function (U) { return U["@team-id"]; }).filter(function (T) { return T; }));
                    if (!(UniqueTeams.size === Tour.MaxPlayersPerMatch)) return [3 /*break*/, 75];
                    Configs = (0, Rules_1.GetRoundConfigs)(Tour);
                    Config = Configs.get(FreshMatch.roundid);
                    NewDeadline = void 0;
                    if (Config) {
                        GameCount = Config.MaxGameCount;
                        TotalMinutes = GameCount * Config.MinGameLength;
                        AdjustedMinutes = TotalMinutes === Config.MaxLength ? TotalMinutes - 1 : TotalMinutes;
                        SubtractedTime = AdjustedMinutes * 60 * 1000 + 15000;
                        CheckInTime = 2.5 * 60 * 1000;
                        NewDeadline = new Date(Date.now() + CheckInTime + SubtractedTime);
                    }
                    else {
                        NewDeadline = new Date(Date.now() + 2.5 * 60 * 1000);
                    }
                    return [4 /*yield*/, Matches_1.Match.updateOne({ id: FreshMatch.id, status: Config_1.TournamentMatchStatus.WaitingForOpponent }, {
                            $set: {
                                status: Config_1.TournamentMatchStatus.GameReady,
                                deadline: NewDeadline,
                            },
                        })];
                case 72:
                    _16.sent();
                    return [4 /*yield*/, Matches_1.Match.findOne({ id: FreshMatch.id }).lean()];
                case 73:
                    UpdatedFreshMatch = _16.sent();
                    if (!UpdatedFreshMatch) return [3 /*break*/, 75];
                    Response.userMatch = FormatMatchDeadline(UpdatedFreshMatch);
                    return [4 /*yield*/, BackboneUser_1.BackboneUser.findOneAndUpdate({ UserId: User.UserId }, { $set: (_p = {}, _p["Tournaments.".concat(Tour.TournamentId, ".UserMatch")] = FormatMatchDeadline(UpdatedFreshMatch), _p) })];
                case 74:
                    _16.sent();
                    _16.label = 75;
                case 75: return [3 /*break*/, 79];
                case 76:
                    if (!(Info.UserMatch && !Info.UserMatch.id)) return [3 /*break*/, 79];
                    return [4 /*yield*/, (0, GetMatches_1.GetUserMatch)(User, Tour)];
                case 77:
                    DatabaseMatch_1 = _16.sent();
                    if (!DatabaseMatch_1) return [3 /*break*/, 79];
                    return [4 /*yield*/, BackboneUser_1.BackboneUser.findOneAndUpdate({ UserId: User.UserId }, { $set: (_q = {}, _q["Tournaments.".concat(Tour.TournamentId, ".UserMatch")] = FormatMatchDeadline(DatabaseMatch_1), _q) })];
                case 78:
                    _16.sent();
                    _16.label = 79;
                case 79:
                    if (!(Info.KnockedOut || Info.PartyMembers.some(function (me) { return me.UserId == User.UserId && me.IsKicked; }))) return [3 /*break*/, 81];
                    Response.userMatch = null;
                    if (((_15 = Info.UserMatches) === null || _15 === void 0 ? void 0 : _15.length) > 0) {
                        Response.userMatches = Info.UserMatches.map(function (Match) { return FormatMatchDeadline(Match); });
                    }
                    return [4 /*yield*/, GetUserData(User.UserId, TournamentId.toString())];
                case 80:
                    UserData_2 = _16.sent();
                    Response.userPosition = UserData_2 ? UserData_2.UserPosition : [];
                    _16.label = 81;
                case 81:
                    if (Info.FinalPlace > 0 && Tour.Winners) {
                        Response.tournamentData[0].userPlace = Info.FinalPlace;
                        Response.tournamentData[0].prizeDelivered = true;
                    }
                    return [4 /*yield*/, Promise.all([Tour.save(), User.save()])];
                case 82:
                    _16.sent();
                    return [2 /*return*/, ToJSON(Response)];
            }
        });
    });
}
