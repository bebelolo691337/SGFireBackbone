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
var LPUser_1 = require("../../Models/LPUser");
var BackboneUser_1 = require("../../Models/BackboneUser");
var Tournament_1 = require("../../Models/Tournament");
var App = (0, express_1.Router)();
var CreateCodeSchema = joi_1.default
    .object({
    backbone_app_id: joi_1.default.string().required().valid("8561191D-03B7-423E-B779-D2F6E77A3A45"),
    "x-unity-version": joi_1.default.string().required(),
    access_token: joi_1.default.string().required(),
})
    .unknown(true);
var CreateBodySchema = joi_1.default
    .object({
    tournamentId: joi_1.default.number().required(),
    recreate: joi_1.default.number().required().valid(0, 1),
    accessToken: joi_1.default.string().required(),
})
    .unknown(true);
var GeneratePartyCode = function () { return __awaiter(void 0, void 0, void 0, function () {
    var MaxAttempts, Users, ExistingCodes, _i, Users_1, User, _a, _b, _c, _, Tournament_2, Attempt, Code;
    return __generator(this, function (_d) {
        switch (_d.label) {
            case 0:
                MaxAttempts = 10;
                return [4 /*yield*/, BackboneUser_1.BackboneUser.find({}, { Tournaments: 1 }).lean()];
            case 1:
                Users = _d.sent();
                ExistingCodes = new Set();
                for (_i = 0, Users_1 = Users; _i < Users_1.length; _i++) {
                    User = Users_1[_i];
                    if (!User.Tournaments)
                        continue;
                    for (_a = 0, _b = Object.entries(User.Tournaments); _a < _b.length; _a++) {
                        _c = _b[_a], _ = _c[0], Tournament_2 = _c[1];
                        if (Tournament_2 && Tournament_2.PartyCode) {
                            ExistingCodes.add(Tournament_2.PartyCode);
                        }
                    }
                }
                for (Attempt = 0; Attempt < MaxAttempts; Attempt++) {
                    Code = Math.random().toString(36).substr(2, 6).toUpperCase();
                    if (!ExistingCodes.has(Code)) {
                        return [2 /*return*/, Code];
                    }
                }
                throw new Error("Failed to generate a unique party code after 10 attempts.");
        }
    });
}); };
var TournamentCreatePartyCodeStatus;
(function (TournamentCreatePartyCodeStatus) {
    TournamentCreatePartyCodeStatus[TournamentCreatePartyCodeStatus["Unknown"] = -1] = "Unknown";
    TournamentCreatePartyCodeStatus[TournamentCreatePartyCodeStatus["NotAttempted"] = 0] = "NotAttempted";
    TournamentCreatePartyCodeStatus[TournamentCreatePartyCodeStatus["Ok"] = 1] = "Ok";
    TournamentCreatePartyCodeStatus[TournamentCreatePartyCodeStatus["InvalidTournamentId"] = 2] = "InvalidTournamentId";
})(TournamentCreatePartyCodeStatus || (TournamentCreatePartyCodeStatus = {}));
App.post("/tournamentPartyCreateCode", (0, Middleware_1.ValidateHeaders)(CreateCodeSchema), (0, Middleware_1.ValidateBody)(CreateBodySchema), function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
    var TournamentId, AccessToken, DatabaseTournament, LoginProviderUser, DatabaseUser, TournamentData, TournamentObject, _a, AlreadyInParty;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                TournamentId = req.body.tournamentId.toString();
                AccessToken = req.body.accessToken;
                return [4 /*yield*/, Tournament_1.Tournament.findOne({ TournamentId: TournamentId })];
            case 1:
                DatabaseTournament = _b.sent();
                return [4 /*yield*/, LPUser_1.LPUser.findOne({ AccessToken: AccessToken })];
            case 2:
                LoginProviderUser = _b.sent();
                if (!DatabaseTournament || !LoginProviderUser) {
                    return [2 /*return*/, res.status(200).json({
                            status: TournamentCreatePartyCodeStatus.InvalidTournamentId,
                            partyCode: "",
                            tournamentId: TournamentId,
                        })];
                }
                return [4 /*yield*/, BackboneUser_1.BackboneUser.findOne({ UserId: LoginProviderUser.UserId })];
            case 3:
                DatabaseUser = _b.sent();
                if (!DatabaseUser || !DatabaseUser.Tournaments) {
                    return [2 /*return*/, res.status(200).json({
                            status: TournamentCreatePartyCodeStatus.InvalidTournamentId,
                            partyCode: "",
                            tournamentId: TournamentId,
                        })];
                }
                TournamentData = DatabaseUser.Tournaments.get(TournamentId);
                if (!TournamentData) {
                    DatabaseUser.Tournaments.set(TournamentId, {
                        SignedUp: false,
                        InviteId: "",
                        Status: 0,
                        AcceptedAt: new Date(),
                        PartyCode: "",
                        PartyMembers: [],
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
                }
                TournamentObject = DatabaseUser.Tournaments.get(TournamentId);
                if (!(TournamentObject.PartyCode === "" || TournamentObject.PartyCode === undefined || req.body.recreate === 1)) return [3 /*break*/, 5];
                _a = TournamentObject;
                return [4 /*yield*/, GeneratePartyCode()];
            case 4:
                _a.PartyCode = _b.sent();
                _b.label = 5;
            case 5:
                AlreadyInParty = TournamentObject.PartyMembers.some(function (member) { return member.UserId === DatabaseUser.UserId; });
                if (!AlreadyInParty) {
                    TournamentObject.PartyMembers.push({
                        UserId: DatabaseUser.UserId,
                        Username: DatabaseUser.Username,
                        Status: 1,
                        IsPartyLeader: true,
                        IsKicked: false,
                    });
                }
                return [4 /*yield*/, DatabaseUser.save()];
            case 6:
                _b.sent();
                return [2 /*return*/, res.status(200).json({
                        status: TournamentCreatePartyCodeStatus.Ok,
                        partyCode: TournamentObject.PartyCode,
                        tournamentId: TournamentId,
                    })];
        }
    });
}); });
exports.default = {
    App: App,
    DefaultAPI: "/api/v1",
};
