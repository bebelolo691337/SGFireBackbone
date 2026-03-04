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
var joi_1 = require("joi");
var Middleware_1 = require("../../Modules/Middleware");
var Extensions_1 = require("../../Modules/Extensions");
var Tournament_1 = require("../../Models/Tournament");
var LPUser_1 = require("../../Models/LPUser");
var BackboneUser_1 = require("../../Models/BackboneUser");
var App = (0, express_1.Router)();
var TournamentSignupSchema = joi_1.default
    .object({
    backbone_app_id: joi_1.default.string().required().valid("8561191D-03B7-423E-B779-D2F6E77A3A45"),
    "x-unity-version": joi_1.default.string().required(),
    access_token: joi_1.default.string().required(),
})
    .unknown(true);
var SignupBodySchema = joi_1.default
    .object({
    tournamentId: joi_1.default.number().required(),
    accessToken: joi_1.default.string().required(),
})
    .unknown(true);
var TournamentUserStatus;
(function (TournamentUserStatus) {
    TournamentUserStatus[TournamentUserStatus["Unkown"] = -1] = "Unkown";
    TournamentUserStatus[TournamentUserStatus["Invited"] = 0] = "Invited";
    TournamentUserStatus[TournamentUserStatus["Confirmed"] = 1] = "Confirmed";
    TournamentUserStatus[TournamentUserStatus["Declined"] = 2] = "Declined";
    TournamentUserStatus[TournamentUserStatus["PartyNotFull"] = 3] = "PartyNotFull";
    TournamentUserStatus[TournamentUserStatus["ProcessingSignup"] = 4] = "ProcessingSignup";
    TournamentUserStatus[TournamentUserStatus["ProcessingSignupFail"] = 5] = "ProcessingSignupFail";
    TournamentUserStatus[TournamentUserStatus["ProcessingSignout"] = 6] = "ProcessingSignout";
    TournamentUserStatus[TournamentUserStatus["ProcessingSignoutFail"] = 7] = "ProcessingSignoutFail";
    TournamentUserStatus[TournamentUserStatus["KickedOutByAdmin"] = 8] = "KickedOutByAdmin";
})(TournamentUserStatus || (TournamentUserStatus = {}));
var TournamentSignUpStatus;
(function (TournamentSignUpStatus) {
    TournamentSignUpStatus[TournamentSignUpStatus["NotSigned"] = 0] = "NotSigned";
    TournamentSignUpStatus[TournamentSignUpStatus["Ok"] = 1] = "Ok";
    TournamentSignUpStatus[TournamentSignUpStatus["InvalidTournamentIdOrData"] = 2] = "InvalidTournamentIdOrData";
    TournamentSignUpStatus[TournamentSignUpStatus["RequirementsNotMet"] = 3] = "RequirementsNotMet";
    TournamentSignUpStatus[TournamentSignUpStatus["NotEnoughtForEntry"] = 4] = "NotEnoughtForEntry";
    TournamentSignUpStatus[TournamentSignUpStatus["NotOpenedForSignUp"] = 5] = "NotOpenedForSignUp";
    TournamentSignUpStatus[TournamentSignUpStatus["TournamentIsFull"] = 6] = "TournamentIsFull";
    TournamentSignUpStatus[TournamentSignUpStatus["DatabaseError"] = 7] = "DatabaseError";
})(TournamentSignUpStatus || (TournamentSignUpStatus = {}));
App.post("/tournamentSignup", (0, Middleware_1.ValidateHeaders)(TournamentSignupSchema), (0, Middleware_1.ValidateBody)(SignupBodySchema), function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
    var TournamentId, AccessToken, _a, LoginProviderUser, CheckTournament, Now, DatabaseUser, ExistingTournamentInfo, MaxRetries, DatabaseTournament, Retry, InviteId, Error_1;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                TournamentId = req.body.tournamentId.toString();
                AccessToken = req.body.accessToken.toString();
                return [4 /*yield*/, Promise.all([
                        LPUser_1.LPUser.findOne({ AccessToken: AccessToken }).lean(),
                        Tournament_1.Tournament.findOne({ TournamentId: req.body.tournamentId }).lean(),
                    ])];
            case 1:
                _a = _b.sent(), LoginProviderUser = _a[0], CheckTournament = _a[1];
                if (!LoginProviderUser)
                    return [2 /*return*/, res.status(401).json({ message: "Unauthorized" })];
                if (!CheckTournament) {
                    return [2 /*return*/, res.status(200).json({
                            status: TournamentSignUpStatus.InvalidTournamentIdOrData,
                            inviteId: null,
                            inviteStatus: TournamentUserStatus.Invited,
                            tournamentId: TournamentId,
                        })];
                }
                Now = new Date();
                if (Now < CheckTournament.SignupStart) {
                    return [2 /*return*/, res.status(200).json({
                            status: TournamentSignUpStatus.NotOpenedForSignUp,
                            inviteId: null,
                            inviteStatus: TournamentUserStatus.Invited,
                            tournamentId: TournamentId,
                        })];
                }
                if (Now > CheckTournament.StartTime) {
                    return [2 /*return*/, res.status(200).json({
                            status: TournamentSignUpStatus.InvalidTournamentIdOrData,
                            inviteId: null,
                            inviteStatus: TournamentUserStatus.Invited,
                            tournamentId: TournamentId,
                        })];
                }
                if (CheckTournament.CurrentInvites >= CheckTournament.MaxInvites) {
                    return [2 /*return*/, res.status(200).json({
                            status: TournamentSignUpStatus.TournamentIsFull,
                            inviteId: null,
                            inviteStatus: TournamentUserStatus.Invited,
                            tournamentId: TournamentId,
                        })];
                }
                return [4 /*yield*/, BackboneUser_1.BackboneUser.findOne({ UserId: LoginProviderUser.UserId })];
            case 2:
                DatabaseUser = _b.sent();
                if (!DatabaseUser) {
                    return [2 /*return*/, res.status(200).json({
                            status: TournamentSignUpStatus.DatabaseError,
                            inviteId: null,
                            inviteStatus: TournamentUserStatus.Invited,
                            tournamentId: TournamentId,
                        })];
                }
                ExistingTournamentInfo = DatabaseUser.Tournaments.get(TournamentId);
                if (ExistingTournamentInfo === null || ExistingTournamentInfo === void 0 ? void 0 : ExistingTournamentInfo.SignedUp) {
                    return [2 /*return*/, res.status(200).json({
                            status: TournamentSignUpStatus.Ok,
                            inviteId: ExistingTournamentInfo.InviteId.toString(),
                            inviteStatus: TournamentUserStatus.Confirmed,
                            tournamentId: TournamentId,
                        })];
                }
                MaxRetries = 5;
                DatabaseTournament = null;
                Retry = 0;
                _b.label = 3;
            case 3:
                if (!(Retry < MaxRetries)) return [3 /*break*/, 7];
                return [4 /*yield*/, Tournament_1.Tournament.findOneAndUpdate({
                        TournamentId: req.body.tournamentId,
                        $expr: { $lt: ["$CurrentInvites", "$MaxInvites"] },
                    }, {
                        $inc: { CurrentInvites: 1 },
                    }, {
                        new: true,
                    })];
            case 4:
                DatabaseTournament = _b.sent();
                if (DatabaseTournament)
                    return [3 /*break*/, 7];
                if (!(Retry < MaxRetries - 1)) return [3 /*break*/, 6];
                return [4 /*yield*/, new Promise(function (Resolve) { return setTimeout(Resolve, 50 + Math.random() * 50); })];
            case 5:
                _b.sent();
                _b.label = 6;
            case 6:
                Retry++;
                return [3 /*break*/, 3];
            case 7:
                if (!DatabaseTournament) {
                    return [2 /*return*/, res.status(200).json({
                            status: TournamentSignUpStatus.TournamentIsFull,
                            inviteId: null,
                            inviteStatus: TournamentUserStatus.Invited,
                            tournamentId: TournamentId,
                        })];
                }
                InviteId = (0, Extensions_1.GenerateInviteId)();
                DatabaseUser.Tournaments.set(TournamentId, {
                    SignedUp: true,
                    InviteId: InviteId.toString(),
                    Status: TournamentUserStatus.Confirmed,
                    AcceptedAt: Now,
                    PartyMembers: [
                        {
                            UserId: DatabaseUser.UserId,
                            Username: DatabaseUser.Username,
                            Status: 1,
                            IsPartyLeader: true,
                            IsKicked: false,
                        },
                    ],
                    PartyCode: "",
                    UserMatch: null,
                    UserMatches: [],
                    UserPosition: [
                        {
                            groupid: 0,
                            matchloses: 0,
                            phaseid: DatabaseTournament.CurrentPhaseId,
                            rankposition: 0,
                            sameposition: 0,
                            totalpoints: 0,
                            totalrounds: 0,
                        },
                    ],
                    FinalPlace: 0,
                });
                _b.label = 8;
            case 8:
                _b.trys.push([8, 10, , 12]);
                return [4 /*yield*/, DatabaseUser.save()];
            case 9:
                _b.sent();
                return [3 /*break*/, 12];
            case 10:
                Error_1 = _b.sent();
                return [4 /*yield*/, Tournament_1.Tournament.updateOne({ TournamentId: req.body.tournamentId }, { $inc: { CurrentInvites: -1 } })];
            case 11:
                _b.sent();
                return [2 /*return*/, res.status(200).json({
                        status: TournamentSignUpStatus.DatabaseError,
                        inviteId: null,
                        inviteStatus: TournamentUserStatus.Invited,
                        tournamentId: TournamentId,
                    })];
            case 12: return [2 /*return*/, res.status(200).json({
                    status: TournamentSignUpStatus.Ok,
                    inviteId: InviteId.toString(),
                    inviteStatus: TournamentUserStatus.Confirmed,
                    tournamentId: TournamentId,
                })];
        }
    });
}); });
exports.default = {
    App: App,
    DefaultAPI: "/api/v1",
};
