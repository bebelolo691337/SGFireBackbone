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
var Config_1 = require("../../Backbone/Config");
var joi_1 = require("joi");
var Middleware_1 = require("../../Modules/Middleware");
var LPUser_1 = require("../../Models/LPUser");
var BackboneUser_1 = require("../../Models/BackboneUser");
var Tournament_1 = require("../../Models/Tournament");
var App = (0, express_1.Router)();
var JoinCodeSchema = joi_1.default
    .object({
    backbone_app_id: joi_1.default.string().required().valid("8561191D-03B7-423E-B779-D2F6E77A3A45"),
    "x-unity-version": joi_1.default.string().required(),
    access_token: joi_1.default.string().required(),
})
    .unknown(true);
var JoinBodySchema = joi_1.default
    .object({
    tournamentId: joi_1.default.number().required(),
    partyCode: joi_1.default.string().required(),
    accessToken: joi_1.default.string().required(),
})
    .unknown(true);
App.post("/tournamentPartyJoinByCode", (0, Middleware_1.ValidateHeaders)(JoinCodeSchema), (0, Middleware_1.ValidateBody)(JoinBodySchema), function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
    var TournamentId, PartyCode, AccessToken, _a, DatabaseTournament, LoginProviderUser, _b, DatabaseUser, PartyLeader, UserTournamentData, PartyLeaderTournamentData, HasPartyLeader, IsAlreadyInParty, CurrentPartySize, NewMember, UpdatedPartyMembers, AllPartyMemberIds;
    var _c, _d, _e;
    return __generator(this, function (_f) {
        switch (_f.label) {
            case 0:
                TournamentId = req.body.tournamentId.toString();
                PartyCode = req.body.partyCode.toString().toUpperCase();
                AccessToken = req.body.accessToken;
                return [4 /*yield*/, Promise.all([
                        Tournament_1.Tournament.findOne({ TournamentId: TournamentId }),
                        LPUser_1.LPUser.findOne({ AccessToken: AccessToken }),
                    ])];
            case 1:
                _a = _f.sent(), DatabaseTournament = _a[0], LoginProviderUser = _a[1];
                if (!DatabaseTournament || !LoginProviderUser) {
                    return [2 /*return*/, res.status(200).json({
                            status: Config_1.TournamentAcceptPartyStatus.UserIsNotSignedUp,
                            tournamentId: TournamentId,
                        })];
                }
                return [4 /*yield*/, Promise.all([
                        BackboneUser_1.BackboneUser.findOne({ UserId: LoginProviderUser.UserId }),
                        BackboneUser_1.BackboneUser.findOne((_c = {
                                UserId: { $ne: LoginProviderUser.UserId }
                            },
                            _c["Tournaments.".concat(TournamentId, ".PartyCode")] = PartyCode,
                            _c["Tournaments.".concat(TournamentId, ".SignedUp")] = true,
                            _c)),
                    ])];
            case 2:
                _b = _f.sent(), DatabaseUser = _b[0], PartyLeader = _b[1];
                if (!DatabaseUser || !DatabaseUser.Tournaments) {
                    return [2 /*return*/, res.status(200).json({
                            status: Config_1.TournamentAcceptPartyStatus.UserIsNotSignedUp,
                            tournamentId: TournamentId,
                        })];
                }
                UserTournamentData = DatabaseUser.Tournaments.get(TournamentId);
                if (!UserTournamentData || !UserTournamentData.SignedUp) {
                    return [2 /*return*/, res.status(200).json({
                            status: Config_1.TournamentAcceptPartyStatus.UserIsNotSignedUp,
                            tournamentId: TournamentId,
                        })];
                }
                if (UserTournamentData.PartyCode && UserTournamentData.PartyCode !== "") {
                    return [2 /*return*/, res.status(200).json({
                            status: Config_1.TournamentAcceptPartyStatus.NotAttempted,
                            tournamentId: TournamentId,
                        })];
                }
                if (!PartyLeader) {
                    return [2 /*return*/, res.status(200).json({
                            status: Config_1.TournamentAcceptPartyStatus.InviteNotExits,
                            tournamentId: TournamentId,
                        })];
                }
                PartyLeaderTournamentData = PartyLeader.Tournaments.get(TournamentId);
                if (!PartyLeaderTournamentData) {
                    return [2 /*return*/, res.status(200).json({
                            status: Config_1.TournamentAcceptPartyStatus.InviteNotExits,
                            tournamentId: TournamentId,
                        })];
                }
                HasPartyLeader = PartyLeaderTournamentData.PartyMembers.some(function (member) { return member.IsPartyLeader; });
                if (!HasPartyLeader) {
                    return [2 /*return*/, res.status(200).json({
                            status: Config_1.TournamentAcceptPartyStatus.PartyNoLongerExits,
                            tournamentId: TournamentId,
                        })];
                }
                IsAlreadyInParty = PartyLeaderTournamentData.PartyMembers.length > 1 &&
                    PartyLeaderTournamentData.PartyMembers.some(function (member) { return member.UserId.toString() === DatabaseUser.UserId.toString(); });
                if (IsAlreadyInParty) {
                    return [2 /*return*/, res.status(200).json({
                            status: Config_1.TournamentAcceptPartyStatus.Unknown,
                            tournamentId: TournamentId,
                        })];
                }
                CurrentPartySize = PartyLeaderTournamentData.PartyMembers.length;
                if (CurrentPartySize >= DatabaseTournament.PartySize) {
                    return [2 /*return*/, res.status(200).json({
                            status: Config_1.TournamentAcceptPartyStatus.PartyIsFull,
                            tournamentId: TournamentId,
                        })];
                }
                NewMember = {
                    UserId: DatabaseUser.UserId,
                    Username: DatabaseUser.Username,
                    Status: Config_1.TournamentUserStatus.Confirmed,
                    IsPartyLeader: false,
                    IsKicked: false,
                };
                PartyLeaderTournamentData.PartyMembers.push(NewMember);
                PartyLeader.markModified("Tournaments.".concat(TournamentId, ".PartyMembers"));
                UserTournamentData.PartyCode = PartyCode;
                UserTournamentData.PartyMembers = JSON.parse(JSON.stringify(PartyLeaderTournamentData.PartyMembers));
                DatabaseUser.markModified("Tournaments.".concat(TournamentId, ".PartyMembers"));
                UpdatedPartyMembers = JSON.parse(JSON.stringify(PartyLeaderTournamentData.PartyMembers));
                AllPartyMemberIds = UpdatedPartyMembers.map(function (m) { return m.UserId; });
                return [4 /*yield*/, Promise.all([
                        PartyLeader.save(),
                        DatabaseUser.save(),
                        BackboneUser_1.BackboneUser.updateMany((_d = {
                                UserId: { $in: AllPartyMemberIds, $nin: [PartyLeader.UserId, DatabaseUser.UserId] }
                            },
                            _d["Tournaments.".concat(TournamentId)] = { $exists: true },
                            _d), {
                            $set: (_e = {},
                                _e["Tournaments.".concat(TournamentId, ".PartyMembers")] = UpdatedPartyMembers,
                                _e),
                        }),
                    ])];
            case 3:
                _f.sent();
                return [2 /*return*/, res.status(200).json({
                        status: Config_1.TournamentAcceptPartyStatus.Ok,
                        tournamentId: TournamentId,
                    })];
        }
    });
}); });
exports.default = {
    App: App,
    DefaultAPI: "/api/v1",
};
