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
exports.Bot = void 0;
var discord_js_1 = require("discord.js");
var Database_1 = require("./Database");
var Config_1 = require("../Backbone/Config");
var Extensions_1 = require("../Modules/Extensions");
var Tournament_1 = require("../Models/Tournament");
var Logger_1 = require("../Modules/Logger");
exports.Bot = new discord_js_1.Client({ intents: [discord_js_1.GatewayIntentBits.Guilds] });

process.on("unhandledRejection", function (r) { console.error("[unhandledRejection]", r); });
process.on("uncaughtException", function (e) { console.error("[uncaughtException]", e); });
exports.Bot.on("error", function (e) { console.error("[discord client error]", e); });
var Rest = new discord_js_1.REST({ version: "10" }).setToken(process.env.BOT_TOKEN || "");
var regionChoices = Object.keys(Config_1.Regions).map(function (name) { return ({
    name: name,
    value: Config_1.Regions[name],
}); });
var ALLOWED_ROLE_IDS = [
    "1472417032845787156"
];
function hasPermission(interaction) {
    var _a, _b, _c, _d;
    // Allow if no guild (DMs) or if user has administrator permission
    if (!interaction.guild || ((_b = (_a = interaction.member) === null || _a === void 0 ? void 0 : _a.permissions) === null || _b === void 0 ? void 0 : _b.has("Administrator"))) {
        return true;
    }
    // Check if user has any of the allowed roles
    var memberRoles = (_d = (_c = interaction.member) === null || _c === void 0 ? void 0 : _c.roles) === null || _d === void 0 ? void 0 : _d.cache;
    if (!memberRoles)
        return false;
    return ALLOWED_ROLE_IDS.some(function (roleId) { return memberRoles.has(roleId); });
}
var Commands = [
    new discord_js_1.SlashCommandBuilder()
        .setName("create")
        .setDescription("make tournament")
        .addStringOption(function (opt) { return opt.setName("name").setDescription("tournament name").setRequired(true); })
        .addIntegerOption(function (opt) { return opt.setName("players").setDescription("max players").setRequired(true); })
        .addIntegerOption(function (opt) { return opt.setName("start").setDescription("starts in minutes").setRequired(true); })
        .addStringOption(function (opt) {
        var _a;
        return (_a = opt
            .setName("region")
            .setDescription("region")
            .setRequired(true))
            .addChoices.apply(_a, regionChoices);
    })
        .addStringOption(function (opt) {
        return opt
            .setName("type")
            .setDescription("phase type")
            .setRequired(true)
            .addChoices({ name: "roundrobin", value: "roundrobin" }, { name: "bracket", value: "bracket" }, { name: "arena", value: "arena" });
    })
        .addIntegerOption(function (opt) { return opt.setName("rounds").setDescription("rounds").setRequired(true); })
        .addIntegerOption(function (opt) { return opt.setName("party").setDescription("party size").setRequired(false); })
        .addIntegerOption(function (opt) { return opt.setName("fee").setDescription("entry fee").setRequired(false); })
        .addIntegerOption(function (opt) { return opt.setName("maxteams").setDescription("max teams per phase").setRequired(false); })
        .addStringOption(function (opt) { return opt.setName("maps").setDescription("maps separated by commas").setRequired(false); })
        .addStringOption(function (opt) {
        return opt
            .setName("phases")
            .setDescription("additional phases: type,rounds,maxteams,maps|type,rounds...")
            .setRequired(false);
    })
        .addStringOption(function (opt) {
        return opt
            .setName("emotepreset")
            .setDescription("disabled emote preset")
            .setRequired(false)
            .addChoices({ name: "Punch Only", value: "-2" }, { name: "Special Emotes", value: "-1" });
    })
        .addStringOption(function (opt) {
        return opt.setName("disabledemotes").setDescription("disabled emotes (comma separated names or IDs)").setRequired(false);
    })
        .addStringOption(function (opt) { return opt.setName("image").setDescription("image url").setRequired(false); })
        .addStringOption(function (opt) { return opt.setName("color").setDescription("color hex").setRequired(false); })
        .addBooleanOption(function (opt) { return opt.setName("invite").setDescription("invite only").setRequired(false); })
        .toJSON(),
    new discord_js_1.SlashCommandBuilder()
        .setName("list")
        .setDescription("show tournaments")
        .addStringOption(function (opt) {
        var _a;
        return (_a = opt
            .setName("region")
            .setDescription("region filter")
            .setRequired(false))
            .addChoices.apply(_a, regionChoices);
    })
        .addIntegerOption(function (opt) {
        return opt
            .setName("status")
            .setDescription("status filter")
            .setRequired(false)
            .addChoices({ name: "not started", value: 0 }, { name: "open", value: 1 }, { name: "closed", value: 2 }, { name: "finished", value: 3 }, { name: "canceled", value: 4 }, { name: "running", value: 5 });
    })
        .toJSON(),
    new discord_js_1.SlashCommandBuilder()
        .setName("delete")
        .setDescription("delete tournament")
        .addStringOption(function (opt) { return opt.setName("id").setDescription("id").setRequired(true); })
        .toJSON(),
    new discord_js_1.SlashCommandBuilder()
        .setName("edit")
        .setDescription("edit tournament")
        .addStringOption(function (opt) { return opt.setName("id").setDescription("id").setRequired(true); })
        .addStringOption(function (opt) { return opt.setName("name").setDescription("name").setRequired(false); })
        .addIntegerOption(function (opt) { return opt.setName("max").setDescription("max players").setRequired(false); })
        .addIntegerOption(function (opt) { return opt.setName("fee").setDescription("entry fee").setRequired(false); })
        .addStringOption(function (opt) {
        return opt
            .setName("emotepreset")
            .setDescription("disabled emote preset")
            .setRequired(false)
            .addChoices({ name: "Punch Only", value: "-2" }, { name: "Disable Special Emotes", value: "-1" });
    })
        .addStringOption(function (opt) {
        return opt
            .setName("disabledemotes")
            .setDescription("disabled emotes (comma separated names) eg. (Punch, Kick)")
            .setRequired(false);
    })
        .toJSON(),
];
function parseEmotes(emotesInput) {
    return emotesInput
        .split(",")
        .map(function (e) {
        var trimmed = e.trim();
        var emoteId = Config_1.Emotes[trimmed];
        if (emoteId !== undefined) {
            return emoteId;
        }
        var parsed = parseInt(trimmed);
        return isNaN(parsed) ? null : parsed;
    })
        .filter(function (id) { return id !== null; });
}
function getEmoteNames(emoteIds) {
    return emoteIds
        .map(function (id) {
        var name = Object.keys(Config_1.Emotes).find(function (key) { return Config_1.Emotes[key] === id; });
        return name || "ID:".concat(id);
    })
        .join(", ");
}
function setup() {
    return __awaiter(this, void 0, void 0, function () {
        var e_1;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    return [4 /*yield*/, Rest.put(discord_js_1.Routes.applicationGuildCommands("1439759324418277459", "1439759324418277459"), {
                            body: Commands,
                        })];
                case 1:
                    _a.sent();
                    (0, Logger_1.msg)("commands ready");
                    return [3 /*break*/, 3];
                case 2:
                    e_1 = _a.sent();
                    console.error("setup failed:", e_1);
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    });
}
exports.Bot.once("clientReady", function () { return __awaiter(void 0, void 0, void 0, function () {
    var _a;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                (0, Logger_1.msg)("logged in as ".concat((_a = exports.Bot.user) === null || _a === void 0 ? void 0 : _a.tag));
                return [4 /*yield*/, setup()];
            case 1:
                _b.sent();
                return [2 /*return*/];
        }
    });
}); });
exports.Bot.on("interactionCreate", function (interaction) { return __awaiter(void 0, void 0, void 0, function () {
    var cmd, name_1, max, start, region, typeStr, rounds, party, fee, maxTeams, mapsInput, phasesInput, emotePreset, disabledEmotesInput, img, color, inviteOnly, phaseType, maps, disabledEmotes, phases, phasesList, _i, phasesList_1, phaseStr, _a, type, rds, mt, mps, pType, pRounds, pMaxTeams, pMaps, id, startTime, e, err_1, rf, sf, q, tours, e, _b, tours_1, t, ts, st, disabledEmotesText, err_2, id, res, e, err_3, id, u, name_2, max, fee, emotePreset, disabledEmotesInput, res, e, _c, _d, _e, k, v, err_4;
    var _f, _g;
    return __generator(this, function (_h) {
        switch (_h.label) {
            case 0:
                if (!interaction.isChatInputCommand()) return [3 /*break*/, 37];
                cmd = interaction.commandName;
                if (!(cmd === "create")) return [3 /*break*/, 8];
                if (!!hasPermission(interaction)) return [3 /*break*/, 2];
                return [4 /*yield*/, interaction.reply({
                        content: "❌ You don't have permission to create Classic Tournaments",
                        flags: 64
                    })];
            case 1:
                _h.sent();
                return [2 /*return*/];
            case 2:
                _h.trys.push([2, 6, , 8]);
                return [4 /*yield*/, interaction.deferReply({ flags: 64 })];
            case 3:
                _h.sent();
                name_1 = interaction.options.getString("name", true);
                max = interaction.options.getInteger("players", true);
                start = interaction.options.getInteger("start", true);
                region = interaction.options.getString("region", true);
                typeStr = interaction.options.getString("type", true);
                rounds = interaction.options.getInteger("rounds", true);
                party = interaction.options.getInteger("party") || 2;
                fee = interaction.options.getInteger("fee") || 0;
                maxTeams = interaction.options.getInteger("maxteams") || 200;
                mapsInput = interaction.options.getString("maps") || "Block Dash";
                phasesInput = interaction.options.getString("phases");
                emotePreset = interaction.options.getString("emotepreset");
                disabledEmotesInput = interaction.options.getString("disabledemotes");
                img = interaction.options.getString("image") || "https://imgur.com/vbvs0UV.png";
                color = interaction.options.getString("color") || "#ff4400";
                inviteOnly = interaction.options.getBoolean("invite") || false;
                phaseType = typeStr === "arena" ? 1 : typeStr === "bracket" ? 2 : 3;
                maps = mapsInput
                    .split(",")
                    .map(function (m) {
                    var trimmed = m.trim();
                    return Config_1.Scenes[trimmed] || trimmed;
                })
                    .filter(Boolean);
                disabledEmotes = [];
                if (emotePreset) {
                    disabledEmotes = [parseInt(emotePreset)];
                }
                else if (disabledEmotesInput) {
                    disabledEmotes = parseEmotes(disabledEmotesInput);
                }
                phases = [
                    {
                        PhaseType: phaseType,
                        IsPhase: phaseType === 3,
                        RoundCount: rounds,
                        MaxTeams: maxTeams,
                        GroupCount: 1,
                        Maps: maps,
                    },
                ];
                if (phasesInput) {
                    phasesList = phasesInput.split("|");
                    for (_i = 0, phasesList_1 = phasesList; _i < phasesList_1.length; _i++) {
                        phaseStr = phasesList_1[_i];
                        _a = phaseStr.split(","), type = _a[0], rds = _a[1], mt = _a[2], mps = _a[3];
                        if (!type || !rds)
                            continue;
                        pType = type.trim() === "arena" ? 1 : type.trim() === "bracket" ? 2 : 3;
                        pRounds = parseInt(rds.trim());
                        pMaxTeams = mt ? parseInt(mt.trim()) : 200;
                        pMaps = mps
                            ? mps
                                .split(";")
                                .map(function (m) {
                                var t = m.trim();
                                return Config_1.Scenes[t] || t;
                            })
                                .filter(Boolean)
                            : maps;
                        phases.push({
                            PhaseType: pType,
                            IsPhase: pType === 3,
                            RoundCount: pRounds,
                            MaxTeams: pMaxTeams,
                            GroupCount: 1,
                            Maps: pMaps,
                        });
                    }
                }
                id = Date.now().toString();
                startTime = new Date(Date.now() + start * 60000);
                return [4 /*yield*/, (0, Database_1.CreateTournament)({
                        CurrentInvites: 0,
                        MaxInvites: max,
                        TournamentId: id,
                        TournamentName: name_1,
                        TournamentImage: img,
                        TournamentColor: color,
                        StartTime: startTime,
                        SignupStart: new Date(),
                        EntryFee: fee,
                        PrizepoolId: (0, Extensions_1.GeneratePrizepoolId)().toString(),
                        PartySize: party,
                        Status: 1,
                        TournamentType: 1,
                        Phases: phases,
                        Region: region,
                        RoundCount: rounds,
                        CurrentPhaseId: 0,
                        MinPlayersPerMatch: 2,
                        MaxPlayersPerMatch: 2,
                        Properties: {
                            IsInvitationOnly: inviteOnly,
                            InvitedIds: [],
                            DisabledEmotes: disabledEmotes,
                            AdminIds: [],
                            StreamURL: "",
                        },
                    })];
            case 4:
                _h.sent();
                e = new discord_js_1.EmbedBuilder()
                    .setTitle("created")
                    .setColor(color)
                    .setDescription("**".concat(name_1, "**"))
                    .addFields({ name: "id", value: "`".concat(id, "`"), inline: false }, { name: "max", value: max.toString(), inline: true }, { name: "party", value: party.toString(), inline: true }, { name: "region", value: region.toUpperCase(), inline: true }, { name: "type", value: typeStr, inline: true }, { name: "rounds", value: rounds.toString(), inline: true }, { name: "fee", value: fee.toString(), inline: true }, { name: "phases", value: phases.length.toString(), inline: true }, { name: "starts", value: "<t:".concat(Math.floor(startTime.getTime() / 1000), ":R>"), inline: false })
                    .setTimestamp();
                if (disabledEmotes.length > 0) {
                    e.addFields({
                        name: "disabled emotes",
                        value: getEmoteNames(disabledEmotes),
                        inline: false,
                    });
                }
                if (img)
                    e.setThumbnail(img);
                return [4 /*yield*/, interaction.editReply({ embeds: [e] })];
            case 5:
                _h.sent();
                return [3 /*break*/, 8];
            case 6:
                err_1 = _h.sent();
                console.error("create error:", err_1);
                return [4 /*yield*/, interaction.editReply({ content: "failed: ".concat(err_1) })];
            case 7:
                _h.sent();
                return [3 /*break*/, 8];
            case 8:
                if (!(cmd === "list")) return [3 /*break*/, 17];
                if (!!hasPermission(interaction)) return [3 /*break*/, 10];
                return [4 /*yield*/, interaction.reply({
                        content: "❌ You don't have permission to use this command",
                        flags: 64
                    })];
            case 9:
                _h.sent();
                return [2 /*return*/];
            case 10:
                 _h.trys.push([10, 15, , 17]);

  
              interaction.deferReply({ flags: 64 });

               rf = interaction.options.getString("region");
               sf = interaction.options.getInteger("status");
               q = {};
                if (rf)
                    q.Region = rf;
                if (sf !== null)
                    q.Status = sf;
                return [4 /*yield*/, Tournament_1.Tournament.find(q).limit(10).sort({ StartTime: 1 })];
            case 11:
                tours = _h.sent();
                if (!!tours.length) return [3 /*break*/, 13];
                return [4 /*yield*/, interaction.editReply({ content: "no tournaments" })];
            case 12:
                _h.sent();
                return [2 /*return*/];
            case 13:
                e = new discord_js_1.EmbedBuilder()
                    .setTitle("tournaments")
                    .setDescription("showing ".concat(tours.length))
                    .setColor("#ff4400")
                    .setTimestamp();
                for (_b = 0, tours_1 = tours; _b < tours_1.length; _b++) {
                    t = tours_1[_b];
                    ts = Math.floor(new Date(t.StartTime).getTime() / 1000);
                    st = t.Status === 1 ? "open" : t.Status === 2 ? "closed" : t.Status === 5 ? "running" : "done";
                    disabledEmotesText = ((_g = (_f = t.Properties) === null || _f === void 0 ? void 0 : _f.DisabledEmotes) === null || _g === void 0 ? void 0 : _g.length) > 0
                        ? "\ndisabled emotes: ".concat(getEmoteNames(t.Properties.DisabledEmotes))
                        : "";
                    e.addFields({
                        name: "".concat(t.TournamentName, " [").concat(st, "]"),
                        value: "id: `".concat(t.TournamentId, "`\nplayers: ").concat(t.CurrentInvites, "/").concat(t.MaxInvites, "\nregion: ").concat(t.Region, " | fee: ").concat(t.EntryFee, "\nstarts: <t:").concat(ts, ":R>").concat(disabledEmotesText),
                        inline: false,
                    });
                }
                return [4 /*yield*/, interaction.editReply({ embeds: [e] })];
            case 14:
                _h.sent();
                return [3 /*break*/, 17];
            case 15:
                err_2 = _h.sent();
                console.error("list error:", err_2);
               return [4 /*yield*/, interaction.editReply({ content: "failed" })];
            case 16:
                _h.sent();
                return [3 /*break*/, 17];
            case 17:
                if (!(cmd === "delete")) return [3 /*break*/, 26];
                if (!!hasPermission(interaction)) return [3 /*break*/, 19];
                return [4 /*yield*/, interaction.reply({
                   content: "❌ You don't have permission to use this command",
                     flags: 64
                           })];
            case 18:
                _h.sent();
                return [2 /*return*/];
            case 19:
                _h.trys.push([19, 24, , 26]);
                id = interaction.options.getString("id", true);
                return [4 /*yield*/, Tournament_1.Tournament.deleteOne({ TournamentId: id })];
            case 20:
                res = _h.sent();
                if (!(res.deletedCount === 0)) return [3 /*break*/, 22];
                return [4 /*yield*/, interaction.reply({ content: "not found", flags: 64 })];
            case 21:
                _h.sent();
                return [2 /*return*/];
            case 22:
                e = new discord_js_1.EmbedBuilder()
                    .setTitle("deleted")
                    .setDescription("deleted `".concat(id, "`"))
                    .setColor("#ff4444")
                    .setTimestamp();
                return [4 /*yield*/, interaction.reply({ embeds: [e] })];
            case 23:
                _h.sent();
                return [3 /*break*/, 26];
            case 24:
                err_3 = _h.sent();
                console.error("delete error:", err_3);
                return [4 /*yield*/, interaction.reply({ content: "failed", flags: 64 })];
            case 25:
                _h.sent();
                return [3 /*break*/, 26];
            case 26:
                if (!(cmd === "edit")) return [3 /*break*/, 37];
                if (!!hasPermission(interaction)) return [3 /*break*/, 28];
                return [4 /*yield*/, interaction.reply({
                        content: "❌ You don't have permission to use this command",
                        flags: 64
                    })];
            case 27:
                _h.sent();
                return [2 /*return*/];
            case 28:
                _h.trys.push([28, 35, , 37]);
                id = interaction.options.getString("id", true);
                u = {};
                name_2 = interaction.options.getString("name");
                max = interaction.options.getInteger("max");
                fee = interaction.options.getInteger("fee");
                emotePreset = interaction.options.getString("emotepreset");
                disabledEmotesInput = interaction.options.getString("disabledemotes");
                if (name_2)
                    u.TournamentName = name_2;
                if (max)
                    u.MaxInvites = max;
                if (fee !== null)
                    u.EntryFee = fee;
                if (emotePreset) {
                    u["Properties.DisabledEmotes"] = [parseInt(emotePreset)];
                }
                else if (disabledEmotesInput) {
                    u["Properties.DisabledEmotes"] = parseEmotes(disabledEmotesInput);
                }
                if (!!Object.keys(u).length) return [3 /*break*/, 30];
                return [4 /*yield*/, interaction.reply({ content: "no changes", flags: 64 })];
            case 29:
                _h.sent();
                return [2 /*return*/];
            case 30: return [4 /*yield*/, Tournament_1.Tournament.updateOne({ TournamentId: id }, { $set: u })];
            case 31:
                res = _h.sent();
                if (!(res.matchedCount === 0)) return [3 /*break*/, 33];
                return [4 /*yield*/, interaction.reply({ content: "not found", flags: 64 })];
            case 32:
                _h.sent();
                return [2 /*return*/];
            case 33:
                e = new discord_js_1.EmbedBuilder()
                    .setTitle("updated")
                    .setDescription("updated `".concat(id, "`"))
                    .setColor("#ff6200")
                    .setTimestamp();
                for (_c = 0, _d = Object.entries(u); _c < _d.length; _c++) {
                    _e = _d[_c], k = _e[0], v = _e[1];
                    if (k === "Properties.DisabledEmotes" && Array.isArray(v)) {
                        e.addFields({ name: "disabled emotes", value: getEmoteNames(v), inline: true });
                    }
                    else {
                        e.addFields({ name: k, value: String(v), inline: true });
                    }
                }
                return [4 /*yield*/, interaction.reply({ embeds: [e] })];
            case 34:
                _h.sent();
                return [3 /*break*/, 37];
            case 35:
                err_4 = _h.sent();
                console.error("edit error:", err_4);
                return [4 /*yield*/, interaction.reply({ content: "failed", flags: 64 })];
            case 36:
                _h.sent();
                return [3 /*break*/, 37];
            case 37: return [2 /*return*/];
        }
    });
}); });
