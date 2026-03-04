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
exports.TournamentCleaner = void 0;
var Tournament_1 = require("../Models/Tournament");
var Matches_1 = require("../Models/Matches");
var BackboneUser_1 = require("../Models/BackboneUser");
var Config_1 = require("../Backbone/Config");
var TournamentCleaner = /** @class */ (function () {
    function TournamentCleaner() {
    }
    TournamentCleaner.Clean = function () {
        return __awaiter(this, void 0, void 0, function () {
            var FortyFiveMinsAgo, Finished, _i, Finished_1, Tour, TournamentId, LastPhaseId, LastMatch, err_1;
            var _a, _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        FortyFiveMinsAgo = new Date(Date.now() - 45 * 60 * 1000);
                        return [4 /*yield*/, Tournament_1.Tournament.find({ Status: Config_1.TournamentStatus.Finished }).lean()];
                    case 1:
                        Finished = _c.sent();
                        _i = 0, Finished_1 = Finished;
                        _c.label = 2;
                    case 2:
                        if (!(_i < Finished_1.length)) return [3 /*break*/, 11];
                        Tour = Finished_1[_i];
                        _c.label = 3;
                    case 3:
                        _c.trys.push([3, 9, , 10]);
                        TournamentId = Tour.TournamentId.toString();
                        LastPhaseId = Tour.Phases.length;
                        return [4 /*yield*/, Matches_1.Match.findOne({
                                tournamentid: TournamentId,
                                phaseid: LastPhaseId,
                            })
                                .sort({ roundid: -1 })
                                .select("deadline status")
                                .lean()];
                    case 4:
                        LastMatch = _c.sent();
                        if (!(!LastMatch || (new Date(LastMatch.deadline) < FortyFiveMinsAgo && LastMatch.status === 8))) return [3 /*break*/, 8];
                        return [4 /*yield*/, Matches_1.Match.deleteMany({ tournamentid: TournamentId })];
                    case 5:
                        _c.sent();
                        return [4 /*yield*/, BackboneUser_1.BackboneUser.updateMany((_a = {}, _a["Tournaments.".concat(TournamentId)] = { $exists: true }, _a), { $unset: (_b = {}, _b["Tournaments.".concat(TournamentId)] = "", _b) })];
                    case 6:
                        _c.sent();
                        return [4 /*yield*/, Tournament_1.Tournament.deleteOne({ TournamentId: TournamentId })];
                    case 7:
                        _c.sent();
                        _c.label = 8;
                    case 8: return [3 /*break*/, 10];
                    case 9:
                        err_1 = _c.sent();
                        console.error("cleaner error for ".concat(Tour.TournamentId, ":"), err_1);
                        return [3 /*break*/, 10];
                    case 10:
                        _i++;
                        return [3 /*break*/, 2];
                    case 11: return [2 /*return*/];
                }
            });
        });
    };
    TournamentCleaner.Start = function () {
        return __awaiter(this, void 0, void 0, function () {
            var err_2;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (this.IsRunning)
                            return [2 /*return*/];
                        this.IsRunning = true;
                        _a.label = 1;
                    case 1:
                        if (!this.IsRunning) return [3 /*break*/, 7];
                        _a.label = 2;
                    case 2:
                        _a.trys.push([2, 4, , 5]);
                        return [4 /*yield*/, this.Clean()];
                    case 3:
                        _a.sent();
                        return [3 /*break*/, 5];
                    case 4:
                        err_2 = _a.sent();
                        console.error("cleaner error:", err_2);
                        return [3 /*break*/, 5];
                    case 5: return [4 /*yield*/, new Promise(function (r) { return setTimeout(r, 45 * 60 * 1000); })];
                    case 6:
                        _a.sent();
                        return [3 /*break*/, 1];
                    case 7: return [2 /*return*/];
                }
            });
        });
    };
    TournamentCleaner.Stop = function () {
        this.IsRunning = false;
    };
    TournamentCleaner.IsRunning = false;
    return TournamentCleaner;
}());
exports.TournamentCleaner = TournamentCleaner;
