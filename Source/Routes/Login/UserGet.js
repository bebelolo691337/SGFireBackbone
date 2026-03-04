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
var mongodb_1 = require("mongodb");
var App = (0, express_1.Router)();
var UserGetSchema = joi_1.default
    .object({
    backbone_app_id: joi_1.default.string().required().valid("8561191D-03B7-423E-B779-D2F6E77A3A45"),
    "x-unity-version": joi_1.default.string().required(),
    access_token: joi_1.default.string().required(),
})
    .unknown(true);
var UserBodySchema = joi_1.default
    .object({
    lastUpdate: joi_1.default.date().required(),
    lastSync: joi_1.default.date().required(),
    generateQuests: joi_1.default.number().required(),
    getQuests: joi_1.default.number().required(),
    getTiles: joi_1.default.number().required(),
    getLayouts: joi_1.default.number().required(),
    accessToken: joi_1.default.string().required(),
})
    .unknown(true);
App.post("/userGet", (0, Middleware_1.ValidateHeaders)(UserGetSchema), (0, Middleware_1.ValidateBody)(UserBodySchema), function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
    var User, DatabaseBackboneUser, NewUser, error_1, ScheduleTime, Response;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, LPUser_1.LPUser.findOne({ AccessToken: req.body.accessToken })];
            case 1:
                User = _a.sent();
                if (!User)
                    return [2 /*return*/, res.status(401).json({ message: "unauthorized." })];
                return [4 /*yield*/, BackboneUser_1.BackboneUser.findOne({ UserId: User.UserId })];
            case 2:
                DatabaseBackboneUser = _a.sent();
                if (!!DatabaseBackboneUser) return [3 /*break*/, 6];
                _a.label = 3;
            case 3:
                _a.trys.push([3, 5, , 6]);
                NewUser = new BackboneUser_1.BackboneUser({
                    Username: User.Nickname,
                    UserId: User.UserId,
                    TournamentsWon: 0,
                    Tournaments: {},
                });
                return [4 /*yield*/, NewUser.save()];
            case 4:
                _a.sent();
                return [3 /*break*/, 6];
            case 5:
                error_1 = _a.sent();
                if (!(error_1 instanceof mongodb_1.MongoServerError && error_1.code === 11000)) {
                    throw error_1;
                }
                return [3 /*break*/, 6];
            case 6:
                if (!(DatabaseBackboneUser && DatabaseBackboneUser.Username != User.Nickname)) return [3 /*break*/, 8];
                DatabaseBackboneUser.Username = User.Nickname;
                return [4 /*yield*/, DatabaseBackboneUser.save()];
            case 7:
                _a.sent();
                _a.label = 8;
            case 8:
                ScheduleTime = new Date(Date.now() + 67 * 60 * 60 * 1000).toISOString();
                Response = {
                    ban: false,
                    createdAt: User._id.getTimestamp().toISOString(),
                    csseed: "0",
                    psseed: "0",
                    currencies: [],
                    firstname: null,
                    id: User.UserId.toString(),
                    lastname: null,
                    lastsync: req.body.lastSync || new Date().toISOString(),
                    properties: [],
                    logins: [
                        {
                            platformId: User.UserId.toString(),
                            platformType: 7,
                        },
                    ],
                    nick: User.Nickname || "",
                    nickhashnumber: 1,
                    ntfupdatedat: null,
                    rank: 0,
                    remainingReports: 4,
                    reportsResetAt: ScheduleTime,
                    season: 1,
                    seasonday: 1,
                    seasonid: null,
                    seasonprogress: 0,
                    seasonseedend: ScheduleTime,
                    serverutc: new Date().toISOString(),
                    tileWallLayouts: [],
                    tiles: [],
                    urpupdatedat: null,
                    usersettingdata: {
                        "user-data": {
                            "@language": "en",
                            properties: null,
                        },
                    },
                    worldrank: 0,
                };
                return [2 /*return*/, res.status(200).json(Response)];
        }
    });
}); });
exports.default = {
    App: App,
    DefaultAPI: "/api/v1",
};
