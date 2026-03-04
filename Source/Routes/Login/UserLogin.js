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
var Config_1 = require("../../Backbone/Config");
var jsonwebtoken_1 = require("jsonwebtoken");
var App = (0, express_1.Router)();
var LoginSchema = joi_1.default
    .object({
    backbone_app_id: joi_1.default.string().required().valid("8561191D-03B7-423E-B779-D2F6E77A3A45"),
    "x-unity-version": joi_1.default.string().required(),
})
    .unknown(true);
var LoginBodySchema = joi_1.default
    .object({
    createNewUser: joi_1.default.number().required(),
    userId: joi_1.default.number().required(),
    deviceId: joi_1.default.string().required(),
    deviceName: joi_1.default.string().required(),
    devicePlatform: joi_1.default.number().required(),
    nickName: joi_1.default.string().required(),
    clientToken: joi_1.default.string().required(),
})
    .unknown(true);
App.post("/userLoginExternal", (0, Middleware_1.ValidateHeaders)(LoginSchema), (0, Middleware_1.ValidateBody)(LoginBodySchema), function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
    var Payload, RefreshPayload, ExpireAt, AccessToken, RefreshToken, ExistingUserByUserId, ExistingUserByDeviceId, DatabaseUser, NewUser, err_1;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                _a.trys.push([0, 14, , 15]);
                Payload = {
                    userid: req.body.userId,
                    iat: Math.floor(Date.now() / 1000),
                    exp: Math.floor(Date.now() / 1000) + 7 * 24 * 60 * 60,
                };
                RefreshPayload = {
                    userid: req.body.userId,
                    iat: Math.floor(Date.now() / 1000) + 7 * 24 * 60 * 60,
                    exp: Math.floor(Date.now() / 1000) + 14 * 24 * 60 * 60,
                };
                ExpireAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
                AccessToken = jsonwebtoken_1.default.sign(Payload, Config_1.JWT_SECRET);
                RefreshToken = jsonwebtoken_1.default.sign(RefreshPayload, Config_1.JWT_SECRET);
                return [4 /*yield*/, LPUser_1.LPUser.findOne({ UserId: req.body.userId })];
            case 1:
                ExistingUserByUserId = _a.sent();
                return [4 /*yield*/, LPUser_1.LPUser.findOne({ DeviceIdentifier: req.body.deviceId })];
            case 2:
                ExistingUserByDeviceId = _a.sent();
                if (!ExistingUserByUserId) return [3 /*break*/, 9];
                if (!(ExistingUserByUserId.DeviceIdentifier !== req.body.deviceId)) return [3 /*break*/, 4];
                if (!(ExistingUserByDeviceId && ExistingUserByDeviceId.UserId !== req.body.userId)) return [3 /*break*/, 4];
                return [4 /*yield*/, LPUser_1.LPUser.deleteOne({ DeviceIdentifier: req.body.deviceId })];
            case 3:
                _a.sent();
                _a.label = 4;
            case 4:
                ExistingUserByUserId.Nickname = req.body.nickName;
                ExistingUserByUserId.DeviceIdentifier = req.body.deviceId;
                ExistingUserByUserId.DeviceName = req.body.deviceName;
                ExistingUserByUserId.DevicePlatform = req.body.devicePlatform;
                ExistingUserByUserId.ClientToken = req.body.clientToken;
                ExistingUserByUserId.AccessToken = AccessToken;
                ExistingUserByUserId.ExpireAt = ExpireAt;
                ExistingUserByUserId.RefreshToken = RefreshToken;
                return [4 /*yield*/, ExistingUserByUserId.save()];
            case 5:
                _a.sent();
                return [4 /*yield*/, BackboneUser_1.BackboneUser.findOne({ UserId: ExistingUserByUserId.UserId })];
            case 6:
                DatabaseUser = _a.sent();
                if (!DatabaseUser) return [3 /*break*/, 8];
                DatabaseUser.Username = req.body.nickName;
                return [4 /*yield*/, DatabaseUser.save()];
            case 7:
                _a.sent();
                _a.label = 8;
            case 8: return [2 /*return*/, res.status(200).json({
                    accessToken: AccessToken,
                    expireAt: ExpireAt,
                    refreshToken: RefreshToken,
                })];
            case 9:
                if (!ExistingUserByDeviceId) return [3 /*break*/, 11];
                ExistingUserByDeviceId.UserId = req.body.userId.toString();
                ExistingUserByDeviceId.Nickname = req.body.nickName;
                ExistingUserByDeviceId.DeviceName = req.body.deviceName;
                ExistingUserByDeviceId.DevicePlatform = req.body.devicePlatform;
                ExistingUserByDeviceId.ClientToken = req.body.clientToken;
                ExistingUserByDeviceId.AccessToken = AccessToken;
                ExistingUserByDeviceId.ExpireAt = ExpireAt;
                ExistingUserByDeviceId.RefreshToken = RefreshToken;
                return [4 /*yield*/, ExistingUserByDeviceId.save()];
            case 10:
                _a.sent();
                return [2 /*return*/, res.status(200).json({
                        accessToken: AccessToken,
                        expireAt: ExpireAt,
                        refreshToken: RefreshToken,
                    })];
            case 11:
                if (!req.body.createNewUser) return [3 /*break*/, 13];
                NewUser = new LPUser_1.LPUser({
                    Nickname: req.body.nickName,
                    UserId: req.body.userId.toString(),
                    DeviceIdentifier: req.body.deviceId,
                    DeviceName: req.body.deviceName,
                    DevicePlatform: req.body.devicePlatform,
                    ClientToken: req.body.clientToken,
                    AccessToken: AccessToken,
                    ExpireAt: ExpireAt,
                    RefreshToken: RefreshToken,
                });
                return [4 /*yield*/, NewUser.save()];
            case 12:
                _a.sent();
                return [2 /*return*/, res.status(200).json({
                        accessToken: AccessToken,
                        expireAt: ExpireAt,
                        refreshToken: RefreshToken,
                    })];
            case 13: return [2 /*return*/, res.status(401).json({})];
            case 14:
                err_1 = _a.sent();
                return [2 /*return*/, res.status(500).json({})];
            case 15: return [2 /*return*/];
        }
    });
}); });
exports.default = {
    App: App,
    DefaultAPI: "/api/v1",
};
