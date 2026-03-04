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
var Logger_1 = require("../../Modules/Logger");
var App = (0, express_1.Router)();
var ChangeNickSchema = joi_1.default
    .object({
    backbone_app_id: joi_1.default.string().required().valid("8561191D-03B7-423E-B779-D2F6E77A3A45"),
    "x-unity-version": joi_1.default.string().required(),
})
    .unknown(true);
var ChangeNickBodySchema = joi_1.default
    .object({
    accessToken: joi_1.default.string().required(),
    nickName: joi_1.default.string().required(),
})
    .unknown(true);
App.post("/userChangeNick", (0, Middleware_1.ValidateHeaders)(ChangeNickSchema), (0, Middleware_1.ValidateBody)(ChangeNickBodySchema), function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
    var LoginProviderUser, DatabaseUser, newNickname_1, userId_1;
    var _a;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0: return [4 /*yield*/, LPUser_1.LPUser.findOne({
                    AccessToken: req.body.accessToken,
                })];
            case 1:
                LoginProviderUser = _b.sent();
                if (!LoginProviderUser) {
                    return [2 /*return*/, res.status(401).json({})];
                }
                return [4 /*yield*/, BackboneUser_1.BackboneUser.findOne({ UserId: LoginProviderUser.UserId })];
            case 2:
                DatabaseUser = _b.sent();
                if (!DatabaseUser) {
                    return [2 /*return*/, res.status(401).json({})];
                }
                if (req.body.nickName.toString().length > 32 && req.body.nickName.toString().includes("<size>")) {
                    (0, Logger_1.msg)("[Tournament SDK AC Logs]: possible username spoof detected. username: " + req.body.nickName.toString());
                    return [2 /*return*/, res.status(401).json({})];
                }
                if (!(LoginProviderUser.Nickname != req.body.nickName.toString())) return [3 /*break*/, 6];
                newNickname_1 = req.body.nickName.toString();
                userId_1 = DatabaseUser.UserId;
                LoginProviderUser.Nickname = newNickname_1;
                DatabaseUser.Username = newNickname_1;
                DatabaseUser.Tournaments.forEach(function (tournamentData) {
                    tournamentData.PartyMembers.forEach(function (member) {
                        if (member.UserId === userId_1) {
                            member.Username = newNickname_1;
                        }
                    });
                });
                return [4 /*yield*/, LoginProviderUser.save()];
            case 3:
                _b.sent();
                return [4 /*yield*/, DatabaseUser.save()];
            case 4:
                _b.sent();
                return [4 /*yield*/, BackboneUser_1.BackboneUser.updateMany((_a = {}, _a["Tournaments.$[].PartyMembers"] = { $elemMatch: { UserId: userId_1 } }, _a), { $set: { "Tournaments.$[].PartyMembers.$[member].Username": newNickname_1 } }, { arrayFilters: [{ "member.UserId": userId_1 }] })];
            case 5:
                _b.sent();
                _b.label = 6;
            case 6: return [2 /*return*/, res.status(200).json({
                    nickName: req.body.nickName,
                })];
        }
    });
}); });
exports.default = {
    App: App,
    DefaultAPI: "/api/v1",
};
