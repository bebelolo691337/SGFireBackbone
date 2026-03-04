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
exports.CreateTournament = CreateTournament;
exports.CreateSignedUpUser = CreateSignedUpUser;
var BackboneUser_1 = require("../Models/BackboneUser");
var Tournament_1 = require("../Models/Tournament");
var uuid_1 = require("uuid");
var Logger_1 = require("../Modules/Logger");
var Extensions_1 = require("../Modules/Extensions");
var Config_1 = require("../Backbone/Config");
var WEBHOOK_URI = process.env.WEBHOOK_URI || "";
function getMapFriendlyName(sceneId) {
    var mapName = Object.keys(Config_1.Scenes).find(function (key) { return Config_1.Scenes[key] === sceneId; });
    return mapName || sceneId;
}
function getEmoteFriendlyName(emoteId) {
    var emoteName = Object.keys(Config_1.Emotes).find(function (key) { return Config_1.Emotes[key] === emoteId; });
    return emoteName || "".concat(emoteId);
}
function SendWebhook(tournament) {
    return __awaiter(this, void 0, void 0, function () {
        var hexColor, decimalColor, isFFA, modeText, getPhaseTypeName_1, disabledEmotes, emotesText, signupTimestamp, startTimestamp, components_1, payload, webhookUrl, response, errorText, err_1;
        var _a, _b, _c;
        return __generator(this, function (_d) {
            switch (_d.label) {
                case 0:
                    if (!WEBHOOK_URI) {
                        return [2 /*return*/];
                    }
                    _d.label = 1;
                case 1:
                    _d.trys.push([1, 5, , 6]);
                    hexColor = ((_a = tournament.TournamentColor) === null || _a === void 0 ? void 0 : _a.replace("#", "")) || "daef20";
                    decimalColor = parseInt(hexColor.substring(0, 6), 16);
                    isFFA = tournament.PartySize === 1 && tournament.MaxPlayersPerMatch > 2;
                    modeText = isFFA
                        ? Array(tournament.MaxPlayersPerMatch).fill("1").join("v")
                        : "".concat(tournament.PartySize, "v").concat(tournament.PartySize);
                    getPhaseTypeName_1 = function (phaseType) {
                        switch (phaseType) {
                            case Config_1.TournamentPhaseType.RoundRobin:
                                return "Normal Phase (Round Robin)";
                            case Config_1.TournamentPhaseType.Arena:
                                return "Arena";
                            case Config_1.TournamentPhaseType.SingleEliminationBracket:
                                return "Bracket (Single Elimination)";
                            default:
                                return "Phase";
                        }
                    };
                    disabledEmotes = ((_b = tournament.Properties) === null || _b === void 0 ? void 0 : _b.DisabledEmotes) || [];
                    emotesText = disabledEmotes.length > 0
                        ? disabledEmotes.map(function (emoteId) { return getEmoteFriendlyName(emoteId); }).join(", ")
                        : "All Enabled";
                    signupTimestamp = Math.floor(new Date(tournament.SignupStart).getTime() / 1000);
                    startTimestamp = Math.floor(new Date(tournament.StartTime).getTime() / 1000);
                    components_1 = [
                        {
                            type: 9,
                            components: [
                                {
                                    type: 10,
                                    content: "@everyone\n\n<:Tournaments:1476235811988176907> - A new **Classic Tournament** has been created on ***Stumble Fire***",
                                },
                            ],
                            accessory: {
                                type: 11,
                                media: {
                                    url: tournament.TournamentImage ||
                                        "https://i.postimg.cc/nrvYcdcS/Gemini-Generated-Image-vtd858vtd858vtd8.webp",
                                },
                            },
                        },
                        {
                            type: 14,
                        },
                        {
                            type: 10,
                            content: "Tournament Name: **".concat(tournament.TournamentName, "**\nRegion: **").concat(tournament.Region.toUpperCase(), "**\nEmotes: **").concat(emotesText, "**\nTournament Mode: **").concat(modeText, "**\nTournament Max Invites: **").concat(tournament.MaxInvites, "**\nTournament Phases: **").concat(((_c = tournament.Phases) === null || _c === void 0 ? void 0 : _c.length) || 0, "**\nSignup Opens: <t:").concat(signupTimestamp, ":R>\nTournament Starts: <t:").concat(startTimestamp, ":R>\n\n"),
                        },
                        {
                            type: 14,
                            divider: true,
                        },
                    ];
                    if (tournament.Phases && tournament.Phases.length > 0) {
                        tournament.Phases.forEach(function (phase, index) {
                            var phaseTypeName = getPhaseTypeName_1(Number(phase.PhaseType));
                            var mapNames = phase.Maps && phase.Maps.length > 0
                                ? phase.Maps.map(function (sceneId) { return getMapFriendlyName(sceneId); }).join(", ")
                                : "NA";
                            var phaseContent = "<:SG_FireBG:1477735675490205806> - Phase ".concat(index + 1, ": **").concat(phaseTypeName, "**\n");
                            if (phase.MaxTeams) {
                                phaseContent += "Max Teams: **".concat(phase.MaxTeams, "**\n");
                            }
                            phaseContent += "Maps: **".concat(mapNames, "**\n");
                            if (phase.RoundCount) {
                                phaseContent += "Rounds: **".concat(phase.RoundCount, "**\n");
                            }
                            if (phase.GroupCount && phase.GroupCount > 1) {
                                phaseContent += "Passing Teams: **".concat(phase.GroupCount, "**\n");
                            }
                            components_1.push({
                                type: 10,
                                content: phaseContent,
                            });
                            if (index < tournament.Phases.length - 1) {
                                components_1.push({
                                    type: 14,
                                });
                            }
                        });
                    }
                    payload = {
                        type: 0,
                        flags: 32768,
                        components: [
                            {
                                type: 17,
                                components: components_1,
                                accent_color: decimalColor,
                            },
                        ],
                    };
                    webhookUrl = WEBHOOK_URI.replace("https://discord.com/api/webhooks/", "https://discord.com/api/v10/webhooks/") +
                        "?wait=true&with_components=true";
                    return [4 /*yield*/, fetch(webhookUrl, {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify(payload),
                        })];
                case 2:
                    response = _d.sent();
                    if (!!response.ok) return [3 /*break*/, 4];
                    return [4 /*yield*/, response.text()];
                case 3:
                    errorText = _d.sent();
                    throw new Error("Webhook failed: ".concat(response.status, " - ").concat(errorText));
                case 4: return [3 /*break*/, 6];
                case 5:
                    err_1 = _d.sent();
                    throw err_1;
                case 6: return [2 /*return*/];
            }
        });
    });
}
function CreateTournament(tournamentData) {
    return __awaiter(this, void 0, void 0, function () {
        var signupStart, tournament, saved;
        var _a;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    signupStart = (_a = tournamentData.SignupStart) !== null && _a !== void 0 ? _a : new Date(tournamentData.StartTime.getTime() - 60 * 60 * 1000);
                    tournament = new Tournament_1.Tournament(__assign(__assign({}, tournamentData), { SignupStart: signupStart }));
                    return [4 /*yield*/, tournament.save()];
                case 1:
                    saved = _b.sent();
                    // Send webhook asynchronously to not block tournament creation
                    SendWebhook(saved).catch(function (err) {
                        console.error("Webhook failed:", err);
                    });
                    return [2 /*return*/, saved];
            }
        });
    });
}
function GenerateUserId() {
    return __awaiter(this, void 0, void 0, function () {
        var UsersCollection, unique, userId, exists;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    UsersCollection = BackboneUser_1.BackboneUser.collection;
                    unique = false;
                    userId = "";
                    _a.label = 1;
                case 1:
                    if (!!unique) return [3 /*break*/, 3];
                    userId = Math.floor(10000 + Math.random() * 90000).toString();
                    return [4 /*yield*/, UsersCollection.findOne({ UserId: userId })];
                case 2:
                    exists = _a.sent();
                    if (!exists)
                        unique = true;
                    return [3 /*break*/, 1];
                case 3: return [2 /*return*/, userId];
            }
        });
    });
}
function CreateSignedUpUser(Times, TournamentId) {
    return __awaiter(this, void 0, void 0, function () {
        var users, DBTour, partySize, i, partyCode, partyMembers, AcceptedAt, j, UserId, Username, IsPartyLeader, _i, partyMembers_1, member, user;
        var _a;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    users = [];
                    return [4 /*yield*/, Tournament_1.Tournament.findOne({ TournamentId: TournamentId })];
                case 1:
                    DBTour = _b.sent();
                    if (!DBTour) {
                        (0, Logger_1.msg)("Please provide a valid tournamentid :)");
                        return [2 /*return*/];
                    }
                    partySize = DBTour.PartySize;
                    i = 0;
                    _b.label = 2;
                case 2:
                    if (!(i < Times / partySize)) return [3 /*break*/, 8];
                    partyCode = (0, uuid_1.v4)();
                    partyMembers = [];
                    AcceptedAt = new Date();
                    j = 0;
                    _b.label = 3;
                case 3:
                    if (!(j < partySize)) return [3 /*break*/, 6];
                    return [4 /*yield*/, GenerateUserId()];
                case 4:
                    UserId = _b.sent();
                    Username = "Tournament-SDK #".concat(Math.random().toString(36).substring(2, 8));
                    IsPartyLeader = j === 0;
                    partyMembers.push({
                        UserId: UserId,
                        Username: Username,
                        Status: 1,
                        IsPartyLeader: IsPartyLeader,
                    });
                    _b.label = 5;
                case 5:
                    j++;
                    return [3 /*break*/, 3];
                case 6:
                    for (_i = 0, partyMembers_1 = partyMembers; _i < partyMembers_1.length; _i++) {
                        member = partyMembers_1[_i];
                        user = new BackboneUser_1.BackboneUser({
                            Username: member.Username,
                            UserId: member.UserId,
                            Tournaments: (_a = {},
                                _a[TournamentId] = {
                                    SignedUp: true,
                                    InviteId: (0, Extensions_1.GenerateInviteId)(),
                                    Status: 1,
                                    AcceptedAt: AcceptedAt,
                                    PartyCode: partyCode,
                                    KnockedOut: false,
                                    PartyMembers: partyMembers,
                                    UserMatch: null,
                                    UserMatches: [],
                                    UserPosition: [],
                                    FinalPlace: 0,
                                },
                                _a),
                        });
                        users.push(user.save());
                    }
                    _b.label = 7;
                case 7:
                    i++;
                    return [3 /*break*/, 2];
                case 8: return [4 /*yield*/, Promise.all(users)];
                case 9: return [2 /*return*/, _b.sent()];
            }
        });
    });
}
