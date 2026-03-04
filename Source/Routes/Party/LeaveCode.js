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
var LeaveCodeSchema = joi_1.default
    .object({
    backbone_app_id: joi_1.default.string().required().valid("8561191D-03B7-423E-B779-D2F6E77A3A45"),
    "x-unity-version": joi_1.default.string().required(),
    access_token: joi_1.default.string().required(),
})
    .unknown(true);
var LeaveBodySchema = joi_1.default
    .object({
    tournamentId: joi_1.default.number().required(),
    removeUserId: joi_1.default.string().required(),
    accessToken: joi_1.default.string().required(),
})
    .unknown(true);
App.post("/tournamentPartyRemoveUser", (0, Middleware_1.ValidateHeaders)(LeaveCodeSchema), (0, Middleware_1.ValidateBody)(LeaveBodySchema), function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
    var _a, accessToken, tournamentId, removeUserId_1, LoginProviderUser, DatabaseTournament, DatabaseUser, TournamentInfo, isLeader, _i, _b, Member, RefreshedUser, RefreshedTournamentInfo, _c, _d, Member, RefreshedUser, RefreshedTournamentInfo, isLeader, _e, _f, Member, RefreshedUser, RefreshedTournamentInfo, _g;
    var _h, _j, _k, _l;
    return __generator(this, function (_m) {
        switch (_m.label) {
            case 0:
                _m.trys.push([0, 26, , 27]);
                _a = req.body, accessToken = _a.accessToken, tournamentId = _a.tournamentId, removeUserId_1 = _a.removeUserId;
                return [4 /*yield*/, LPUser_1.LPUser.findOne({ AccessToken: accessToken })];
            case 1:
                LoginProviderUser = _m.sent();
                return [4 /*yield*/, Tournament_1.Tournament.findOne({ TournamentId: tournamentId })];
            case 2:
                DatabaseTournament = _m.sent();
                if (!LoginProviderUser || !DatabaseTournament) {
                    return [2 /*return*/, res.json({
                            status: Config_1.TournamentAcceptPartyStatus.InviteNotExits,
                            tournamentId: tournamentId,
                        })];
                }
                if (new Date() >= new Date(DatabaseTournament.StartTime)) {
                    return [2 /*return*/, res.json({
                            status: Config_1.TournamentCreatePartyCodeStatus.NotAttempted,
                            tournamentId: tournamentId,
                        })];
                }
                return [4 /*yield*/, BackboneUser_1.BackboneUser.findOne({ UserId: LoginProviderUser.UserId })];
            case 3:
                DatabaseUser = _m.sent();
                if (!DatabaseUser) {
                    return [2 /*return*/, res.json({
                            status: Config_1.TournamentCreatePartyCodeStatus.Unknown,
                            tournamentId: tournamentId,
                        })];
                }
                return [4 /*yield*/, DatabaseUser.Tournaments.get(DatabaseTournament.TournamentId.toString())];
            case 4:
                TournamentInfo = _m.sent();
                if (!TournamentInfo) {
                    return [2 /*return*/, res.json({
                            status: Config_1.TournamentCreatePartyCodeStatus.Unknown,
                            tournamentId: tournamentId,
                        })];
                }
                if (!(DatabaseUser.UserId == removeUserId_1.toString())) return [3 /*break*/, 18];
                isLeader = TournamentInfo.PartyMembers.length > 0 &&
                    ((_h = TournamentInfo.PartyMembers.find(function (l) { return l.IsPartyLeader === true; })) === null || _h === void 0 ? void 0 : _h.UserId) === DatabaseUser.UserId;
                if (!isLeader) return [3 /*break*/, 11];
                _i = 0, _b = TournamentInfo.PartyMembers;
                _m.label = 5;
            case 5:
                if (!(_i < _b.length)) return [3 /*break*/, 10];
                Member = _b[_i];
                return [4 /*yield*/, BackboneUser_1.BackboneUser.findOne({ UserId: Member.UserId })];
            case 6:
                RefreshedUser = _m.sent();
                if (!RefreshedUser) return [3 /*break*/, 9];
                return [4 /*yield*/, RefreshedUser.Tournaments.get(DatabaseTournament.TournamentId.toString())];
            case 7:
                RefreshedTournamentInfo = _m.sent();
                if (!RefreshedTournamentInfo) return [3 /*break*/, 9];
                RefreshedTournamentInfo.PartyCode = "";
                RefreshedTournamentInfo.PartyMembers = [
                    {
                        UserId: RefreshedUser.UserId,
                        Username: RefreshedUser.Username,
                        Status: 1,
                        IsPartyLeader: true,
                        IsKicked: false,
                    },
                ];
                return [4 /*yield*/, RefreshedUser.save()];
            case 8:
                _m.sent();
                _m.label = 9;
            case 9:
                _i++;
                return [3 /*break*/, 5];
            case 10: return [3 /*break*/, 17];
            case 11:
                _c = 0, _d = TournamentInfo.PartyMembers;
                _m.label = 12;
            case 12:
                if (!(_c < _d.length)) return [3 /*break*/, 17];
                Member = _d[_c];
                return [4 /*yield*/, BackboneUser_1.BackboneUser.findOne({ UserId: Member.UserId })];
            case 13:
                RefreshedUser = _m.sent();
                if (!RefreshedUser) return [3 /*break*/, 16];
                return [4 /*yield*/, RefreshedUser.Tournaments.get(DatabaseTournament.TournamentId.toString())];
            case 14:
                RefreshedTournamentInfo = _m.sent();
                if (!RefreshedTournamentInfo) return [3 /*break*/, 16];
                RefreshedTournamentInfo.PartyMembers = RefreshedTournamentInfo.PartyMembers.filter(function (me) { return me.UserId !== removeUserId_1; });
                if (RefreshedUser.UserId === removeUserId_1) {
                    RefreshedTournamentInfo.PartyCode = "";
                    RefreshedTournamentInfo.PartyMembers = [
                        {
                            UserId: RefreshedUser.UserId,
                            Username: RefreshedUser.Username,
                            Status: 1,
                            IsPartyLeader: true,
                            IsKicked: false,
                        },
                    ];
                }
                return [4 /*yield*/, RefreshedUser.save()];
            case 15:
                _m.sent();
                _m.label = 16;
            case 16:
                _c++;
                return [3 /*break*/, 12];
            case 17: return [2 /*return*/, res.json({
                    status: Config_1.TournamentCreatePartyCodeStatus.Ok,
                    tournamentId: tournamentId,
                })];
            case 18:
                isLeader = ((_j = TournamentInfo.PartyMembers.find(function (l) { return l.IsPartyLeader === true; })) === null || _j === void 0 ? void 0 : _j.UserId) === DatabaseUser.UserId;
                if (!isLeader) {
                    return [2 /*return*/, res.json({
                            status: Config_1.TournamentCreatePartyCodeStatus.Unknown,
                            tournamentId: tournamentId,
                        })];
                }
                _e = 0, _f = TournamentInfo.PartyMembers;
                _m.label = 19;
            case 19:
                if (!(_e < _f.length)) return [3 /*break*/, 24];
                Member = _f[_e];
                return [4 /*yield*/, BackboneUser_1.BackboneUser.findOne({ UserId: Member.UserId })];
            case 20:
                RefreshedUser = _m.sent();
                if (!RefreshedUser) return [3 /*break*/, 23];
                return [4 /*yield*/, RefreshedUser.Tournaments.get(DatabaseTournament.TournamentId.toString())];
            case 21:
                RefreshedTournamentInfo = _m.sent();
                if (!RefreshedTournamentInfo) return [3 /*break*/, 23];
                RefreshedTournamentInfo.PartyMembers = RefreshedTournamentInfo.PartyMembers.filter(function (me) { return me.UserId !== removeUserId_1; });
                if (RefreshedUser.UserId === removeUserId_1) {
                    RefreshedTournamentInfo.PartyCode = "";
                    RefreshedTournamentInfo.PartyMembers = [
                        {
                            UserId: RefreshedUser.UserId,
                            Username: RefreshedUser.Username,
                            Status: 1,
                            IsPartyLeader: true,
                            IsKicked: false,
                        },
                    ];
                }
                return [4 /*yield*/, RefreshedUser.save()];
            case 22:
                _m.sent();
                _m.label = 23;
            case 23:
                _e++;
                return [3 /*break*/, 19];
            case 24: return [2 /*return*/, res.json({
                    status: Config_1.TournamentCreatePartyCodeStatus.Ok,
                    tournamentId: tournamentId,
                })];
            case 25: return [3 /*break*/, 27];
            case 26:
                _g = _m.sent();
                return [2 /*return*/, res.json({
                        status: Config_1.TournamentCreatePartyCodeStatus.Unknown,
                        tournamentId: (_l = (_k = req.body) === null || _k === void 0 ? void 0 : _k.tournamentId) !== null && _l !== void 0 ? _l : "",
                    })];
            case 27: return [2 /*return*/];
        }
    });
}); });
exports.default = {
    App: App,
    DefaultAPI: "/api/v1",
};
