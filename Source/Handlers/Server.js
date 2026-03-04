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
exports.mongoose = exports.App = void 0;
var express_1 = require("express");
var promises_1 = require("fs/promises");
var path_1 = require("path");
var cors_1 = require("cors");
var Constants_1 = require("../Modules/Constants");
var Logger_1 = require("../Modules/Logger");
var colorette_1 = require("colorette");
var Errors_1 = require("../Modules/Errors");
var Extensions_1 = require("../Modules/Extensions");
var mongoose_1 = require("mongoose");
exports.mongoose = mongoose_1.default;
var Database_1 = require("./Database");
var Config_1 = require("../Backbone/Config");
var Resolving_1 = require("../Backbone/Logic/Internal/Resolving");
var Bot_1 = require("./Bot");
var Scheduler_1 = require("./Scheduler");
var Deleter_1 = require("./Deleter");
exports.App = (0, express_1.default)()
    .disable("etag")
    .disable("x-powered-by")
    .use(express_1.default.json({
        limit: Constants_1.BODY_SIZE_LIMIT,
        verify: function (req, res, buf) {

            req.rawBody = buf.toString();
        },
    }))
    .use(express_1.default.urlencoded({ limit: Constants_1.BODY_SIZE_LIMIT, extended: false }))
    .use((0, cors_1.default)({ origin: "*" }));
    exports.App.set("trust proxy", 1);
// .use(EncryptResponse);
function createDate(year, month, day, hours, minutes) {
    if (minutes === void 0) { minutes = 0; }
    return new Date(year, month - 1, day, hours, minutes, 0, 0);
}
function MakeGradient() {
    var BaseHue = Math.floor(Math.random() * 360);
    var BaseSaturation = 70 + Math.random() * 20;
    var BaseLightness = 50 + Math.random() * 15;
    var EndHue = (BaseHue + 15 + Math.random() * 30) % 360;
    var EndSaturation = BaseSaturation + (Math.random() * 10 - 5);
    var EndLightness = BaseLightness + (Math.random() * 20 - 10);
    return [ConvertToHex(BaseHue, BaseSaturation, BaseLightness), ConvertToHex(EndHue, EndSaturation, EndLightness)];
}
function ConvertToHex(H, S, L) {
    var Saturation = S / 100;
    var Lightness = L / 100;
    var C = (1 - Math.abs(2 * Lightness - 1)) * Saturation;
    var X = C * (1 - Math.abs(((H / 60) % 2) - 1));
    var M = Lightness - C / 2;
    var R = 0, G = 0, B = 0;
    if (H >= 0 && H < 60) {
        R = C;
        G = X;
        B = 0;
    }
    else if (H >= 60 && H < 120) {
        R = X;
        G = C;
        B = 0;
    }
    else if (H >= 120 && H < 180) {
        R = 0;
        G = C;
        B = X;
    }
    else if (H >= 180 && H < 240) {
        R = 0;
        G = X;
        B = C;
    }
    else if (H >= 240 && H < 300) {
        R = X;
        G = 0;
        B = C;
    }
    else {
        R = C;
        G = 0;
        B = X;
    }
    var ToHex = function (V) {
        return Math.round((V + M) * 255)
            .toString(16)
            .padStart(2, "0");
    };
    return "#".concat(ToHex(R)).concat(ToHex(G)).concat(ToHex(B));
}
function LoadRoutes(Dir_1) {
    return __awaiter(this, arguments, void 0, function (Dir, Routes) {
        var Entries;
        var _this = this;
        if (Routes === void 0) { Routes = []; }
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, promises_1.default.readdir(Dir, { withFileTypes: true })];
                case 1:
                    Entries = _a.sent();
                    return [4 /*yield*/, Promise.all(Entries.map(function (Entry) { return __awaiter(_this, void 0, void 0, function () {
                            var FullPath, Module, Err_1;
                            var _a;
                            return __generator(this, function (_b) {
                                switch (_b.label) {
                                    case 0:
                                        FullPath = path_1.default.join(Dir, Entry.name);
                                        if (!Entry.isDirectory()) return [3 /*break*/, 2];
                                        return [4 /*yield*/, LoadRoutes(FullPath, Routes)];
                                    case 1:
                                        _b.sent();
                                        return [3 /*break*/, 6];
                                    case 2:
                                        if (!(Entry.isFile() && (Entry.name.endsWith(".ts") || Entry.name.endsWith(".js")))) return [3 /*break*/, 6];
                                        _b.label = 3;
                                    case 3:
                                        _b.trys.push([3, 5, , 6]);
                                        return [4 /*yield*/, Promise.resolve("".concat(path_1.default.resolve(FullPath))).then(function (s) { return require(s); })];
                                    case 4:
                                        Module = _b.sent();
                                        if ((_a = Module.default) === null || _a === void 0 ? void 0 : _a.App) {
                                            Routes.push({ Path: Entry.name, Module: Module.default });
                                        }
                                        return [3 /*break*/, 6];
                                    case 5:
                                        Err_1 = _b.sent();
                                        (0, Logger_1.warn)("Failed loading ".concat((0, colorette_1.italic)(Entry.name), ": ").concat(Err_1.message));
                                        return [3 /*break*/, 6];
                                    case 6: return [2 /*return*/];
                                }
                            });
                        }); }))];
                case 2:
                    _a.sent();
                    return [2 /*return*/, Routes];
            }
        });
    });
}
function Start() {
    return __awaiter(this, void 0, void 0, function () {
        var RoutesDir, _a, DbConnection, RoutesList, _i, RoutesList_1, _b, Path, Module, MountPath, _c, Start_1, End, StartTime, TourId;
        return __generator(this, function (_d) {
            switch (_d.label) {
                case 0:
                    RoutesDir = path_1.default.join(__dirname, "..", "Routes");
                    return [4 /*yield*/, Promise.all([
                            mongoose_1.default.connect(process.env.DATABASE_URI || "", {
                                retryWrites: true,
                                w: 'majority'
                            }),
                            LoadRoutes(RoutesDir),
                        ])];
                case 1:
                    _a = _d.sent(), DbConnection = _a[0], RoutesList = _a[1];
                    exports.App.use(function (Req, Res, Next) {
                        if (Config_1.IS_MAINTENANCE) {
                            return Res.status(503).json({
                                message: "Servers are currently on maintenance. Please try again later.",
                            });
                        }
                        Next();
                    });
                    exports.App.use(Extensions_1.Register);
                    for (_i = 0, RoutesList_1 = RoutesList; _i < RoutesList_1.length; _i++) {
                        _b = RoutesList_1[_i], Path = _b.Path, Module = _b.Module;
                        MountPath = Module.DefaultAPI || "/";
                        exports.App.use(MountPath, Module.App);
                        _c = MakeGradient(), Start_1 = _c[0], End = _c[1];
                        (0, Logger_1.msg)("Loaded ".concat((0, colorette_1.italic)((0, Logger_1.toGradient)(Path, Start_1, End))));
                    }
                    
                      
                       exports.App.use(function (req, res) {
                       return res.status(404).json({
                       errorCode: "Oops, this route wasn't found!",
                       vars: [req.path],
        });
       });


exports.App.use(function (err, req, res, _next) {
  
  if (err && err.type === "entity.parse.failed") {
    return res.status(400).json({
      errorCode: "Invalid JSON body",
      vars: [err.message],
      raw: (req.rawBody || "").slice(0, 200),
      path: req.path,
    });
  }


  console.error("[server error]", err);
  return res.status(500).json({
    errorCode: "Internal Server Error",
    vars: [String(err && err.message ? err.message : err)],
  });
});
                    (0, Logger_1.msg)("Connected to ".concat((0, colorette_1.gray)(Constants_1.PROJECT_NAME), " database"));
                    return [4 /*yield*/, Bot_1.Bot.login(process.env.BOT_TOKEN)];
                case 2:
                    _d.sent();
                    exports.App.listen(Constants_1.PORT, function () {
                        var _a = MakeGradient(), Start = _a[0], End = _a[1];
                        (0, Resolving_1.StartLoop)();
                        (0, Logger_1.msg)("".concat((0, Logger_1.toGradient)(Constants_1.PROJECT_NAME, Start, End), " running on port ").concat((0, colorette_1.magenta)(Constants_1.PORT.toString()), " ").concat(Constants_1.IS_DEBUG ? (0, colorette_1.red)("(debug)") : ""));
                    });
                    StartTime = new Date(new Date().getTime() + 4 * 60 * 1000);
                    TourId = new Date().getTime().toString();
                    return [4 /*yield*/, (0, Database_1.CreateTournament)({
                            CurrentInvites: 0,
                            MaxInvites: 2,
                            TournamentId: TourId,
                            TournamentName: "StumbleFire 1v1 (test)",
                            TournamentImage: "https://imgur.com/vbvs0UV.png",
                            TournamentColor: "#ff4d00",
                            StartTime: StartTime,
                            SignupStart: new Date(new Date().getTime() + 2 * 60 * 1000),
                            EntryFee: 0,
                            PrizepoolId: (0, Extensions_1.GeneratePrizepoolId)().toString(),
                            PartySize: 1,
                            Status: 1,
                            TournamentType: 1,
                            Phases: [
                                {
                                    PhaseType: Config_1.TournamentPhaseType.SingleEliminationBracket,
                                    IsPhase: false,
                                    RoundCount: 4,
                                    MaxTeams: 16,
                                    Maps: [Config_1.Scenes["Block Dash"]],
                                },
                            ],
                            Region: "eu",
                            RoundCount: 4,
                            CurrentPhaseId: 0,
                            Properties: {
                                IsInvitationOnly: false,
                                InvitedIds: ["1"],
                                DisabledEmotes: [Config_1.Emotes["Punch Only"]],
                                AdminIds: ["1"],
                                StreamURL: "https://discord.gg/jVVFUvWsMw",
                            },
                            MinPlayersPerMatch: 1,
                            MaxPlayersPerMatch: 2,
                        })];
                case 3:
                    _d.sent();
                    Scheduler_1.TournamentScheduler.Start();
                    Deleter_1.TournamentCleaner.Start();
                    return [2 /*return*/];
            }
        });
    });
}
Start().catch(function (Err) {
    console.error("Tournament-SDK initialization failed :( --> (cause):", Err);
    process.exit(1);
});
