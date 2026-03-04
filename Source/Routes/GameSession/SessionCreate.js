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
var Service_1 = require("../../Modules/Service");
var fast_xml_parser_1 = require("fast-xml-parser");
var Matches_1 = require("../../Models/Matches");
var App = (0, express_1.Router)();
App.use((0, Service_1.ForService)(Service_1.ServiceType.Public));
// gonna add joi validation at some point
App.post("/gameSessionCreate", function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
    var gameSessionData, AccessToken, DecodedXML, Parser, ParsedXML, SessionData, MatchId, DatabaseMatch, CheckedInUsers, Team1Players, Team2Players, SessionId, Response_1, _a;
    var _b, _c;
    return __generator(this, function (_d) {
        switch (_d.label) {
            case 0:
                _d.trys.push([0, 4, , 5]);
                gameSessionData = req.body.gameSessionData;
                AccessToken = (_b = req.body) === null || _b === void 0 ? void 0 : _b.accessToken;
                if (!AccessToken || !gameSessionData) {
                    return [2 /*return*/, res.status(400).json({})];
                }
                DecodedXML = void 0;
                try {
                    DecodedXML = Buffer.from(gameSessionData, "base64").toString("utf-8");
                    if (!DecodedXML.trim().startsWith("<")) {
                        DecodedXML = decodeURIComponent(gameSessionData);
                    }
                }
                catch (_e) {
                    return [2 /*return*/, res.status(400).json({})];
                }
                Parser = new fast_xml_parser_1.XMLParser({
                    ignoreAttributes: false,
                    attributeNamePrefix: "",
                    parseAttributeValue: true,
                });
                ParsedXML = Parser.parse(DecodedXML);
                if (!((_c = ParsedXML === null || ParsedXML === void 0 ? void 0 : ParsedXML.data) === null || _c === void 0 ? void 0 : _c["game-session"])) {
                    return [2 /*return*/, res.status(400).json({})];
                }
                SessionData = ParsedXML.data["game-session"];
                MatchId = SessionData["tournament-match-id"];
                return [4 /*yield*/, Matches_1.Match.findOne({ id: MatchId })];
            case 1:
                DatabaseMatch = _d.sent();
                if (!DatabaseMatch) {
                    return [2 /*return*/, res.status(404).json({})];
                }
                CheckedInUsers = DatabaseMatch.users.filter(function (u) { return u["@checked-in"] === "1"; });
                Team1Players = CheckedInUsers.filter(function (u) { return u["@team-id"] === "1"; }).length;
                Team2Players = CheckedInUsers.filter(function (u) { return u["@team-id"] === "2"; }).length;
                if (!(Team1Players > 0 && Team2Players > 0)) return [3 /*break*/, 3];
                DatabaseMatch.status = 3;
                return [4 /*yield*/, DatabaseMatch.save()];
            case 2:
                _d.sent();
                _d.label = 3;
            case 3:
                SessionId = parseInt(MatchId).toString();
                Response_1 = { id: SessionId };
                return [2 /*return*/, res.status(200).json(Response_1)];
            case 4:
                _a = _d.sent();
                return [2 /*return*/, res.status(500).json({})];
            case 5: return [2 /*return*/];
        }
    });
}); });
exports.default = {
    App: App,
    DefaultAPI: "/api/v1",
};
