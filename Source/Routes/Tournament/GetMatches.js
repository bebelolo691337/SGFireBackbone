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
var GetMatches_1 = require("../../Backbone/Logic/GetMatches");
var Tournament_1 = require("../../Models/Tournament");
var App = (0, express_1.Router)();
var GetMatchesListSchema = joi_1.default
    .object({
    backbone_app_id: joi_1.default.string().required().valid("8561191D-03B7-423E-B779-D2F6E77A3A45"),
    "x-unity-version": joi_1.default.string().required(),
    access_token: joi_1.default.string().required(),
})
    .unknown(true);
var GetMatchesBodySchema = joi_1.default
    .object({
    tournamentId: joi_1.default.number().required(),
    phaseId: joi_1.default.number().required(),
    groupId: joi_1.default.number().required(),
    fromRoundId: joi_1.default.number().required(),
    toRoundId: joi_1.default.number().required(),
    maxResults: joi_1.default.number().required(),
    page: joi_1.default.number().required(),
    onlyInProgress: joi_1.default.number().required().valid(0, 1),
    accessToken: joi_1.default.string().required(),
})
    .unknown(true);
App.post("/tournamentGetMatches", (0, Middleware_1.ValidateHeaders)(GetMatchesListSchema), (0, Middleware_1.ValidateBody)(GetMatchesBodySchema), function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
    var _a, tournamentId, groupId, fromRoundId, toRoundId, maxResults, page, DatabaseTournament, Data, error_1;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                _a = req.body, tournamentId = _a.tournamentId, groupId = _a.groupId, fromRoundId = _a.fromRoundId, toRoundId = _a.toRoundId, maxResults = _a.maxResults, page = _a.page;
                _b.label = 1;
            case 1:
                _b.trys.push([1, 5, , 6]);
                return [4 /*yield*/, Tournament_1.Tournament.findOne({ TournamentId: tournamentId })];
            case 2:
                DatabaseTournament = _b.sent();
                if (!DatabaseTournament)
                    return [2 /*return*/, res.status(404).json({ message: "" })];
                return [4 /*yield*/, (0, GetMatches_1.GenerateBracketMatches)(DatabaseTournament)];
            case 3:
                _b.sent();
                return [4 /*yield*/, (0, GetMatches_1.GetTournamentMatches)(DatabaseTournament.TournamentId.toString(), DatabaseTournament.CurrentPhaseId, groupId, fromRoundId, toRoundId, maxResults, page)];
            case 4:
                Data = _b.sent();
                res.status(200).json(Data);
                return [3 /*break*/, 6];
            case 5:
                error_1 = _b.sent();
                console.error("Error fetching matches :( || ", error_1);
                res.status(500).json({ message: "" });
                return [3 /*break*/, 6];
            case 6: return [2 /*return*/];
        }
    });
}); });
exports.default = {
    App: App,
    DefaultAPI: "/api/v1",
};
