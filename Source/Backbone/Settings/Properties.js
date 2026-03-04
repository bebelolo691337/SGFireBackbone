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
exports.GetProperties = GetProperties;
exports.GetNextPhaseStarted = GetNextPhaseStarted;
var Config_1 = require("../Config");
var Rules_1 = require("./Rules");
function GetProperties(DatabaseTournament) {
    var _a;
    var DisabledEmotes = ((_a = DatabaseTournament.Properties) === null || _a === void 0 ? void 0 : _a.DisabledEmotes) || [];
    if (DisabledEmotes.includes(0)) {
        DisabledEmotes = Array.from({ length: 255 }, function (_, i) { return i + 1; });
    }
    var SpecialEmotesNames = [
        "Hug",
        "Charged Hug",
        "Kick",
        "Wet Kick",
        "Punch",
        "Fire Punch",
        "Banana",
        "Golden Banana",
        "MrBeast Case",
        "Ball",
        "Invisibility",
        "Beast Lightning",
        "Toss a Block",
        "Snowball Throw",
        "Spatula Slap",
        "Karate Chop",
        "Force Shield",
    ];
    if (DisabledEmotes.includes(-1)) {
        DisabledEmotes = DisabledEmotes.filter(function (id) { return id !== -1; });
        for (var _i = 0, SpecialEmotesNames_1 = SpecialEmotesNames; _i < SpecialEmotesNames_1.length; _i++) {
            var EmoteName = SpecialEmotesNames_1[_i];
            var EmoteId = Config_1.Emotes[EmoteName];
            if (EmoteId != null && !DisabledEmotes.includes(EmoteId)) {
                DisabledEmotes.push(EmoteId);
            }
        }
    }
    if (DisabledEmotes.includes(-2)) {
        DisabledEmotes = DisabledEmotes.filter(function (id) { return id !== -2; });
        var SpecialEmotesWithoutPunch = SpecialEmotesNames.filter(function (name) { return name !== "Punch" && name !== "Fire Punch"; });
        for (var _b = 0, SpecialEmotesWithoutPunch_1 = SpecialEmotesWithoutPunch; _b < SpecialEmotesWithoutPunch_1.length; _b++) {
            var EmoteName = SpecialEmotesWithoutPunch_1[_b];
            var EmoteId = Config_1.Emotes[EmoteName];
            if (EmoteId != null && !DisabledEmotes.includes(EmoteId)) {
                DisabledEmotes.push(EmoteId);
            }
        }
    }
    if (DisabledEmotes.includes(-3)) {
        DisabledEmotes = DisabledEmotes.filter(function (id) { return id !== -3; });
        var SpecialEmotesWithoutPunchAndKick = SpecialEmotesNames.filter(function (name) { return name !== "Punch" && name !== "Fire Punch" && name !== "Kick" && name !== "Wet Kick"; });
        for (var _c = 0, SpecialEmotesWithoutPunchAndKick_1 = SpecialEmotesWithoutPunchAndKick; _c < SpecialEmotesWithoutPunchAndKick_1.length; _c++) {
            var EmoteName = SpecialEmotesWithoutPunchAndKick_1[_c];
            var EmoteId = Config_1.Emotes[EmoteName];
            if (EmoteId != null && !DisabledEmotes.includes(EmoteId)) {
                DisabledEmotes.push(EmoteId);
            }
        }
    }
    if (DisabledEmotes.includes(-4)) {
        DisabledEmotes = DisabledEmotes.filter(function (id) { return id !== -4; });
        var SpecialEmotesWithoutPunch = SpecialEmotesNames.filter(function (name) { return name !== "Banana" && name !== "Golden Banana"; });
        for (var _d = 0, SpecialEmotesWithoutPunch_2 = SpecialEmotesWithoutPunch; _d < SpecialEmotesWithoutPunch_2.length; _d++) {
            var EmoteName = SpecialEmotesWithoutPunch_2[_d];
            var EmoteId = Config_1.Emotes[EmoteName];
            if (EmoteId != null && !DisabledEmotes.includes(EmoteId)) {
                DisabledEmotes.push(EmoteId);
            }
        }
    }
    if (DisabledEmotes.includes(-5)) {
        DisabledEmotes = DisabledEmotes.filter(function (id) { return id !== -5; });
        var SpecialEmotesWithoutPunch = SpecialEmotesNames.filter(function (name) { return name !== "Hug" && name !== "Charged Hug"; });
        for (var _e = 0, SpecialEmotesWithoutPunch_3 = SpecialEmotesWithoutPunch; _e < SpecialEmotesWithoutPunch_3.length; _e++) {
            var EmoteName = SpecialEmotesWithoutPunch_3[_e];
            var EmoteId = Config_1.Emotes[EmoteName];
            if (EmoteId != null && !DisabledEmotes.includes(EmoteId)) {
                DisabledEmotes.push(EmoteId);
            }
        }
    }
    var OverrideQualified = Math.floor(DatabaseTournament.MaxPlayersPerMatch / 2);
    var Properties = [
        { "@name": "max_wait_time", "@value": "30" },
        { "@name": "override_max_qualified", "@value": OverrideQualified.toString() },
        /*{ "@name": "minimum_version", "@value": "0.59" },
        { "@name": "required_version", "@value": "0.59" },*/
    ];
    for (var PhaseIndex = 0; PhaseIndex < DatabaseTournament.Phases.length; PhaseIndex++) {
        var PhaseConfig = DatabaseTournament.Phases[PhaseIndex];
        var MapsForPhase = PhaseConfig.Maps;
        if (MapsForPhase && MapsForPhase.length > 0) {
            if (MapsForPhase && MapsForPhase.length > 0) {
                var RoundCount = PhaseConfig.RoundCount || DatabaseTournament.RoundCount;
                if (MapsForPhase.length === 1) {
                    Properties.push({
                        "@name": "phase".concat(PhaseIndex + 1, "_override_level"),
                        "@value": MapsForPhase[0],
                    });
                }
                else {
                    for (var RoundIndex = 0; RoundIndex < RoundCount; RoundIndex++) {
                        var MapName = MapsForPhase[RoundIndex % MapsForPhase.length];
                        if (RoundIndex === 0) {
                            Properties.push({
                                "@name": "phase".concat(PhaseIndex + 1, "_override_level"),
                                "@value": MapName,
                            });
                        }
                        else {
                            Properties.push({
                                "@name": "phase".concat(PhaseIndex + 1, "_round").concat(RoundIndex + 1, "_override_level"),
                                "@value": MapName,
                            });
                        }
                    }
                }
            }
        }
    }
    if (DisabledEmotes.length > 0) {
        Properties.push({
            "@name": "disable_emotes",
            "@value": DisabledEmotes.join(","),
        });
    }
    return [
        {
            properties: [
                {
                    property: Properties,
                },
            ],
        },
    ];
}
function GetNextPhaseStarted(Tournament, Phase) {
    return __awaiter(this, void 0, void 0, function () {
        var CurrentPhase, PhaseConfig, Configs, totalMinutes, RoundCount, i, Config;
        return __generator(this, function (_a) {
            if (!Tournament || Tournament.RoundCount <= 0)
                return [2 /*return*/, 0];
            CurrentPhase = Phase || Tournament.CurrentPhaseId || 1;
            PhaseConfig = Tournament.Phases[CurrentPhase - 1];
            if (!PhaseConfig)
                return [2 /*return*/, 0];
            Configs = (0, Rules_1.GetRoundConfigs)(Tournament);
            totalMinutes = 0;
            RoundCount = PhaseConfig.RoundCount || Tournament.RoundCount;
            for (i = 1; i <= RoundCount; i++) {
                Config = Configs.get(i) || { MaxLength: 12 };
                totalMinutes += Config.MaxLength;
            }
            totalMinutes += 5;
            return [2 /*return*/, totalMinutes * 60 * 1000];
        });
    });
}
