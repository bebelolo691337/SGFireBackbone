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
exports.GetTournamentList = GetTournamentList;
var BackboneUser_1 = require("../../Models/BackboneUser");
var LPUser_1 = require("../../Models/LPUser");
var Tournament_1 = require("../../Models/Tournament");
var Matches_1 = require("../../Models/Matches");
var Config_1 = require("../Config");
var Properties_1 = require("../Settings/Properties");
var Rules_1 = require("../Settings/Rules");
var GetMatches_1 = require("./GetMatches");
var Phase_1 = require("./Internal/Phase");
function GetTournamentList(MaxResults, Page, AccessToken) {
    return __awaiter(this, void 0, void 0, function () {
        var LoginProviderUser, DatabaseUser, _a, TotalCount, FoundTournaments, Now, Tournaments, _loop_1, _i, FoundTournaments_1, Tour;
        var _b, _c, _d, _e, _f, _g, _h, _j, _k, _l;
        return __generator(this, function (_m) {
            switch (_m.label) {
                case 0: return [4 /*yield*/, LPUser_1.LPUser.findOne({ AccessToken: AccessToken })];
                case 1:
                    LoginProviderUser = _m.sent();
                    if (!LoginProviderUser) return [3 /*break*/, 3];
                    return [4 /*yield*/, BackboneUser_1.BackboneUser.findOne({ UserId: LoginProviderUser.UserId })];
                case 2:
                    _a = _m.sent();
                    return [3 /*break*/, 4];
                case 3:
                    _a = null;
                    _m.label = 4;
                case 4:
                    DatabaseUser = _a;
                    return [4 /*yield*/, Tournament_1.Tournament.countDocuments()];
                case 5:
                    TotalCount = _m.sent();
                    return [4 /*yield*/, Tournament_1.Tournament.find()
                            .limit(MaxResults)
                            .skip((Page - 1) * MaxResults)];
                case 6:
                    FoundTournaments = _m.sent();
                    Now = new Date();
                    Tournaments = [];
                    _loop_1 = function (Tour) {
                        var UpdatedTour, Opens, Starts, Closes, SignedCount, Status, _o, _p, _q, Phase, IsFinalPhase, AllMatches, LastRoundNumber_1, _r, AllMatches_1, MatchDoc, LastRoundMatches, AllLastRoundClosed, InvitationSetting, PrizeSetting, WinnerData, TournamentData, IsAdmin, IsInviteOnly, IsInvited, Info, CurrentUserInParty;
                        var _s;
                        return __generator(this, function (_t) {
                            switch (_t.label) {
                                case 0:
                                    if (!(Tour.Status === Config_1.TournamentStatus.Running)) return [3 /*break*/, 3];
                                    return [4 /*yield*/, (0, Phase_1.CheckPhases)(Tour)];
                                case 1:
                                    _t.sent();
                                    return [4 /*yield*/, Tournament_1.Tournament.findOne({ TournamentId: Tour.TournamentId })];
                                case 2:
                                    UpdatedTour = _t.sent();
                                    if (UpdatedTour)
                                        Tour = UpdatedTour;
                                    _t.label = 3;
                                case 3:
                                    Opens = new Date(Tour.SignupStart);
                                    Starts = new Date(Tour.StartTime);
                                    Closes = new Date(Starts.getTime() - 75 * 1000);
                                    return [4 /*yield*/, BackboneUser_1.BackboneUser.countDocuments((_s = {},
                                            _s["Tournaments.".concat(Tour.TournamentId)] = { $exists: true },
                                            _s["Tournaments.".concat(Tour.TournamentId, ".SignedUp")] = true,
                                            _s))];
                                case 4:
                                    SignedCount = _t.sent();
                                    if (Tour.CurrentInvites != SignedCount)
                                        Tour.CurrentInvites = SignedCount;
                                    Status = Config_1.TournamentStatus.NotStarted;
                                    if (!(Tour.Status !== Config_1.TournamentStatus.Canceled && Tour.Status !== Config_1.TournamentStatus.Finished)) return [3 /*break*/, 14];
                                    if (!(Now < Opens)) return [3 /*break*/, 5];
                                    Status = Config_1.TournamentStatus.NotStarted;
                                    return [3 /*break*/, 13];
                                case 5:
                                    if (!(Now <= Closes)) return [3 /*break*/, 6];
                                    Status = Config_1.TournamentStatus.InvitationOpen;
                                    return [3 /*break*/, 13];
                                case 6:
                                    if (!(Now < Starts)) return [3 /*break*/, 8];
                                    Status = Config_1.TournamentStatus.InvitationClose;
                                    return [4 /*yield*/, (0, GetMatches_1.GenerateBracketMatches)(Tour)];
                                case 7:
                                    _t.sent();
                                    return [3 /*break*/, 13];
                                case 8:
                                    if (!!Tour.CurrentPhaseStarted) return [3 /*break*/, 10];
                                    Tour.CurrentPhaseId = 1;
                                    Tour.CurrentPhaseStarted = new Date();
                                    _o = Tour;
                                    _p = Date.bind;
                                    _q = Date.now();
                                    return [4 /*yield*/, (0, Properties_1.GetNextPhaseStarted)(Tour)];
                                case 9:
                                    _o.NextPhaseStarted = new (_p.apply(Date, [void 0, _q + (_t.sent())]))();
                                    _t.label = 10;
                                case 10:
                                    Status = Config_1.TournamentStatus.Running;
                                    Phase = Tour.CurrentPhaseId || 1;
                                    IsFinalPhase = Phase === Tour.Phases.length;
                                    if (!IsFinalPhase) return [3 /*break*/, 13];
                                    return [4 /*yield*/, Matches_1.Match.find({
                                            tournamentid: Tour.TournamentId.toString(),
                                            phaseid: Phase,
                                            groupid: 0,
                                        }).lean()];
                                case 11:
                                    AllMatches = _t.sent();
                                    LastRoundNumber_1 = 0;
                                    for (_r = 0, AllMatches_1 = AllMatches; _r < AllMatches_1.length; _r++) {
                                        MatchDoc = AllMatches_1[_r];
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
                                    _t.sent();
                                    _t.label = 13;
                                case 13: return [3 /*break*/, 15];
                                case 14:
                                    Status = Tour.Status;
                                    _t.label = 15;
                                case 15:
                                    InvitationSetting = {
                                        requirements: [
                                            {
                                                "custom-requirement": [
                                                    {
                                                        "@name": "server_region",
                                                        "@value": (Tour.Region || "eu").toLowerCase(),
                                                    },
                                                ],
                                            },
                                        ],
                                    };
                                    if (Tour.EntryFee && Tour.EntryFee > 0) {
                                        InvitationSetting["entry-fee"] = [
                                            {
                                                item: [
                                                    {
                                                        "@amount": Tour.EntryFee.toString(),
                                                        "@type": "10",
                                                        "@id": ((_b = Tour.PrizepoolId) === null || _b === void 0 ? void 0 : _b.toString()) || "null",
                                                        "@external-id": "4",
                                                    },
                                                ],
                                            },
                                        ];
                                    }
                                    PrizeSetting = [
                                        {
                                            reward: [
                                                {
                                                    "@position": "1",
                                                    item: [{ "@amount": "1", "@type": "10", "@id": "1019395748292202883", "@external-id": "10" }],
                                                },
                                            ],
                                        },
                                    ];
                                    WinnerData = [];
                                    if (Array.isArray(Tour.Winners) && Tour.Winners.length > 0) {
                                        WinnerData.push({
                                            user: Tour.Winners.map(function (Winner) { return ({
                                                "@nick": Winner.nick,
                                                "@user-id": Winner.userId,
                                            }); }),
                                        });
                                    }
                                    TournamentData = {
                                        id: Tour.TournamentId,
                                        type: Tour.TournamentType,
                                        status: Status,
                                        tournamenttime: Starts.toISOString(),
                                        cashStatus: 0,
                                        cashTournament: false,
                                        season: 1,
                                        seasonpart: 1,
                                        invitationopens: Opens.toISOString(),
                                        invitationcloses: Closes.toISOString(),
                                        maxinvites: Tour.MaxInvites,
                                        partysize: Tour.PartySize,
                                        currentinvites: Tour.CurrentInvites,
                                        phasecount: Tour.Phases.length,
                                        roundcount: Tour.RoundCount,
                                        sponsorimage: "",
                                        sponsorname: "",
                                        currentphaseid: Tour.CurrentPhaseId || 0,
                                        currentphasestarted: ((_c = Tour.CurrentPhaseStarted) === null || _c === void 0 ? void 0 : _c.toISOString()) || null,
                                        nextphase: ((_d = Tour.NextPhaseStarted) === null || _d === void 0 ? void 0 : _d.toISOString()) || null,
                                        name: Tour.TournamentName,
                                        image: null,
                                        icon: Tour.TournamentImage,
                                        "theme-color": Tour.TournamentColor,
                                        data: {
                                            "tournament-data": __assign({ "invitation-setting": [InvitationSetting], "rules-setting": [(0, Rules_1.GetRulesSettings)(Tour)], "prize-setting": PrizeSetting, "property-setting": (0, Properties_1.GetProperties)(Tour), "description-data": [
                                                    {
                                                        language: [
                                                            {
                                                                "@code": "en",
                                                                name: [{ "#text": [{ value: Tour.TournamentName || "" }] }],
                                                                policy: [{ "@url": "" }],
                                                                general: [
                                                                    {
                                                                        "@main-icon": Tour.TournamentImage,
                                                                        "@theme-color": Tour.TournamentColor,
                                                                    },
                                                                ],
                                                            },
                                                        ],
                                                    },
                                                ], "sponsor-data": [{ "@name": "", "@image": "" }], "stream-data": [{ "@stream-link": (_e = Tour.Properties.StreamURL) !== null && _e !== void 0 ? _e : "" }] }, (WinnerData.length > 0 && { "winner-data": WinnerData })),
                                        },
                                        privateCode: null,
                                        inviteId: null,
                                        inviteAceptedAt: null,
                                        inviteDeclinedAt: null,
                                        inviteStatus: 0,
                                        invitePartyId: null,
                                        inviteIsPartyLeader: false,
                                        invitePartyCode: null,
                                        checkIn: false,
                                        prizeDelivered: null,
                                        userPlace: 0,
                                        isAdministrator: false,
                                        openregistration: undefined,
                                        highlightsurl: null,
                                        streamurl: "",
                                    };
                                    IsAdmin = DatabaseUser && Tour.Properties.AdminIds.includes(DatabaseUser.UserId);
                                    IsInviteOnly = (_f = Tour.Properties) === null || _f === void 0 ? void 0 : _f.IsInvitationOnly;
                                    IsInvited = DatabaseUser && IsInviteOnly && ((_h = (_g = Tour.Properties) === null || _g === void 0 ? void 0 : _g.InvitedIds) === null || _h === void 0 ? void 0 : _h.includes(DatabaseUser.UserId));
                                    if (IsAdmin) {
                                        TournamentData.isAdministrator = true;
                                    }
                                    if ((IsInviteOnly && IsInvited) || !IsInviteOnly) {
                                        TournamentData.openregistration = 0;
                                    }
                                    if (!(DatabaseUser && DatabaseUser.Tournaments.get(Tour.TournamentId.toString()))) return [3 /*break*/, 18];
                                    Info = DatabaseUser.Tournaments.get(Tour.TournamentId.toString());
                                    if (!(Info === null || Info === void 0 ? void 0 : Info.SignedUp)) return [3 /*break*/, 18];
                                    if (!(IsInviteOnly && !IsInvited)) return [3 /*break*/, 17];
                                    Info.SignedUp = false;
                                    return [4 /*yield*/, Promise.all([
                                            DatabaseUser.save(),
                                            Tournament_1.Tournament.updateOne({ TournamentId: Tour.TournamentId }, { $inc: { CurrentInvites: -1 } }),
                                        ])];
                                case 16:
                                    _t.sent();
                                    return [3 /*break*/, 18];
                                case 17:
                                    TournamentData.inviteId = ((_j = Info.InviteId) === null || _j === void 0 ? void 0 : _j.toString()) || null;
                                    TournamentData.invitePartyId = ((_k = Info.InviteId) === null || _k === void 0 ? void 0 : _k.toString()) || null;
                                    TournamentData.inviteStatus = 1;
                                    TournamentData.inviteAceptedAt = ((_l = Info.AcceptedAt) === null || _l === void 0 ? void 0 : _l.toISOString()) || null;
                                    TournamentData.checkIn = true;
                                    if (Tour.PartySize > 1) {
                                        TournamentData.invitePartyCode = Info.PartyCode || null;
                                    }
                                    if (Info.PartyMembers) {
                                        CurrentUserInParty = Info.PartyMembers.find(function (member) { return member.UserId === DatabaseUser.UserId; });
                                        if (CurrentUserInParty) {
                                            TournamentData.inviteIsPartyLeader = CurrentUserInParty.IsPartyLeader;
                                        }
                                    }
                                    if (Info.FinalPlace > 0 && Tour.Winners) {
                                        TournamentData.userPlace = Info.FinalPlace;
                                        TournamentData.prizeDelivered = true;
                                    }
                                    _t.label = 18;
                                case 18: return [4 /*yield*/, Tour.save()];
                                case 19:
                                    _t.sent();
                                    Tournaments.push(TournamentData);
                                    return [2 /*return*/];
                            }
                        });
                    };
                    _i = 0, FoundTournaments_1 = FoundTournaments;
                    _m.label = 7;
                case 7:
                    if (!(_i < FoundTournaments_1.length)) return [3 /*break*/, 10];
                    Tour = FoundTournaments_1[_i];
                    return [5 /*yield**/, _loop_1(Tour)];
                case 8:
                    _m.sent();
                    _m.label = 9;
                case 9:
                    _i++;
                    return [3 /*break*/, 7];
                case 10: return [2 /*return*/, {
                        pagination: {
                            currentPage: Page,
                            maxResults: MaxResults,
                            totalResultCount: TotalCount,
                        },
                        tournaments: Tournaments,
                    }];
            }
        });
    });
}
