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
exports.TournamentScheduler = exports.DayOfWeek = exports.ScheduleType = void 0;
var ScheduledTournament_1 = require("../Models/ScheduledTournament");
var Database_1 = require("./Database");
var ScheduleType;
(function (ScheduleType) {
    ScheduleType["Once"] = "once";
    ScheduleType["RecurringWeekly"] = "recurring_weekly";
    ScheduleType["RecurringDaily"] = "recurring_daily";
    ScheduleType["RecurringHourly"] = "recurring_hourly";
})(ScheduleType || (exports.ScheduleType = ScheduleType = {}));
var DayOfWeek;
(function (DayOfWeek) {
    DayOfWeek[DayOfWeek["Sunday"] = 0] = "Sunday";
    DayOfWeek[DayOfWeek["Monday"] = 1] = "Monday";
    DayOfWeek[DayOfWeek["Tuesday"] = 2] = "Tuesday";
    DayOfWeek[DayOfWeek["Wednesday"] = 3] = "Wednesday";
    DayOfWeek[DayOfWeek["Thursday"] = 4] = "Thursday";
    DayOfWeek[DayOfWeek["Friday"] = 5] = "Friday";
    DayOfWeek[DayOfWeek["Saturday"] = 6] = "Saturday";
})(DayOfWeek || (exports.DayOfWeek = DayOfWeek = {}));
var TournamentScheduler = /** @class */ (function () {
    function TournamentScheduler() {
    }
    TournamentScheduler.ScheduleTournament = function (template_1, type_1, when_1) {
        return __awaiter(this, arguments, void 0, function (template, type, when, timing, day) {
            var id, scheduled;
            if (timing === void 0) { timing = { signupStartMinutes: 0, tournamentStartMinutes: 45 }; }
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        id = "".concat(Date.now(), "_").concat(Math.random().toString(36).substr(2, 9));
                        scheduled = new ScheduledTournament_1.ScheduledTournament({
                            ScheduleId: id,
                            TournamentTemplate: template,
                            ScheduleType: type,
                            NextExecutionTime: when,
                            IsActive: true,
                            CreatedAt: new Date(),
                            DayOfWeek: day,
                            TimeOfDay: { hours: when.getHours(), minutes: when.getMinutes() },
                            SignupStartMinutes: timing.signupStartMinutes,
                            TournamentStartMinutes: timing.tournamentStartMinutes,
                        });
                        return [4 /*yield*/, scheduled.save()];
                    case 1:
                        _a.sent();
                        return [2 /*return*/, id];
                }
            });
        });
    };
    TournamentScheduler.ScheduleOnce = function (template_1, when_1) {
        return __awaiter(this, arguments, void 0, function (template, when, timing) {
            if (timing === void 0) { timing = { signupStartMinutes: 0, tournamentStartMinutes: 45 }; }
            return __generator(this, function (_a) {
                return [2 /*return*/, this.ScheduleTournament(template, ScheduleType.Once, when, timing)];
            });
        });
    };
    TournamentScheduler.ScheduleWeekly = function (template_1, day_1, time_1) {
        return __awaiter(this, arguments, void 0, function (template, day, time, timing) {
            var next;
            if (timing === void 0) { timing = { signupStartMinutes: 0, tournamentStartMinutes: 45 }; }
            return __generator(this, function (_a) {
                next = this.GetNextWeekly(day, time);
                return [2 /*return*/, this.ScheduleTournament(template, ScheduleType.RecurringWeekly, next, timing, day)];
            });
        });
    };
    TournamentScheduler.ScheduleDaily = function (template_1, time_1) {
        return __awaiter(this, arguments, void 0, function (template, time, timing) {
            var next;
            if (timing === void 0) { timing = { signupStartMinutes: 0, tournamentStartMinutes: 45 }; }
            return __generator(this, function (_a) {
                next = this.GetNextDaily(time);
                return [2 /*return*/, this.ScheduleTournament(template, ScheduleType.RecurringDaily, next, timing)];
            });
        });
    };
    TournamentScheduler.ScheduleHourly = function (template_1) {
        return __awaiter(this, arguments, void 0, function (template, timing) {
            var next;
            if (timing === void 0) { timing = { signupStartMinutes: 0, tournamentStartMinutes: 45 }; }
            return __generator(this, function (_a) {
                next = this.GetNextHourly();
                return [2 /*return*/, this.ScheduleTournament(template, ScheduleType.RecurringHourly, next, timing)];
            });
        });
    };
    TournamentScheduler.GetNextWeekly = function (day, time) {
        var now = new Date();
        var target = new Date(now.getFullYear(), now.getMonth(), now.getDate(), time.hours, time.minutes, 0, 0);
        var today = now.getDay();
        var diff = day - today;
        if (diff < 0)
            diff += 7;
        else if (diff === 0 && now >= target)
            diff = 7;
        target.setDate(target.getDate() + diff);
        return target;
    };
    TournamentScheduler.GetNextDaily = function (time) {
        var now = new Date();
        var target = new Date(now.getFullYear(), now.getMonth(), now.getDate(), time.hours, time.minutes, 0, 0);
        if (now >= target)
            target.setDate(target.getDate() + 1);
        return target;
    };
    TournamentScheduler.GetNextHourly = function () {
        var now = new Date();
        var target = new Date(now);
        target.setHours(target.getHours() + 1, 0, 0, 0);
        return target;
    };
    TournamentScheduler.RunScheduled = function () {
        return __awaiter(this, void 0, void 0, function () {
            var now, pending, _i, pending_1, s, creationTime, signupStartTime, tournamentStartTime, next, next, next, err_1;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        now = new Date();
                        return [4 /*yield*/, ScheduledTournament_1.ScheduledTournament.find({
                                IsActive: true,
                                NextExecutionTime: { $lte: now },
                            })];
                    case 1:
                        pending = _a.sent();
                        _i = 0, pending_1 = pending;
                        _a.label = 2;
                    case 2:
                        if (!(_i < pending_1.length)) return [3 /*break*/, 15];
                        s = pending_1[_i];
                        _a.label = 3;
                    case 3:
                        _a.trys.push([3, 13, , 14]);
                        creationTime = s.NextExecutionTime;
                        signupStartTime = new Date(creationTime.getTime() + (s.SignupStartMinutes || 0) * 60000);
                        tournamentStartTime = new Date(creationTime.getTime() + (s.TournamentStartMinutes || 45) * 60000);
                        return [4 /*yield*/, (0, Database_1.CreateTournament)(__assign(__assign({}, s.TournamentTemplate), { TournamentId: Date.now().toString(), SignupStart: signupStartTime, StartTime: tournamentStartTime }))];
                    case 4:
                        _a.sent();
                        if (!(s.ScheduleType === ScheduleType.RecurringWeekly && s.DayOfWeek !== undefined)) return [3 /*break*/, 6];
                        next = this.GetNextWeekly(s.DayOfWeek, s.TimeOfDay);
                        return [4 /*yield*/, ScheduledTournament_1.ScheduledTournament.updateOne({ ScheduleId: s.ScheduleId }, { NextExecutionTime: next })];
                    case 5:
                        _a.sent();
                        return [3 /*break*/, 12];
                    case 6:
                        if (!(s.ScheduleType === ScheduleType.RecurringDaily)) return [3 /*break*/, 8];
                        next = this.GetNextDaily(s.TimeOfDay);
                        return [4 /*yield*/, ScheduledTournament_1.ScheduledTournament.updateOne({ ScheduleId: s.ScheduleId }, { NextExecutionTime: next })];
                    case 7:
                        _a.sent();
                        return [3 /*break*/, 12];
                    case 8:
                        if (!(s.ScheduleType === ScheduleType.RecurringHourly)) return [3 /*break*/, 10];
                        next = this.GetNextHourly();
                        return [4 /*yield*/, ScheduledTournament_1.ScheduledTournament.updateOne({ ScheduleId: s.ScheduleId }, { NextExecutionTime: next })];
                    case 9:
                        _a.sent();
                        return [3 /*break*/, 12];
                    case 10: return [4 /*yield*/, ScheduledTournament_1.ScheduledTournament.updateOne({ ScheduleId: s.ScheduleId }, { IsActive: false })];
                    case 11:
                        _a.sent();
                        _a.label = 12;
                    case 12: return [3 /*break*/, 14];
                    case 13:
                        err_1 = _a.sent();
                        console.error("scheduler error for ".concat(s.ScheduleId, ":"), err_1);
                        return [3 /*break*/, 14];
                    case 14:
                        _i++;
                        return [3 /*break*/, 2];
                    case 15: return [2 /*return*/];
                }
            });
        });
    };
    TournamentScheduler.Start = function () {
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
                        return [4 /*yield*/, this.RunScheduled()];
                    case 3:
                        _a.sent();
                        return [3 /*break*/, 5];
                    case 4:
                        err_2 = _a.sent();
                        console.error("scheduler error:", err_2);
                        return [3 /*break*/, 5];
                    case 5: return [4 /*yield*/, new Promise(function (r) { return setTimeout(r, 60000); })];
                    case 6:
                        _a.sent();
                        return [3 /*break*/, 1];
                    case 7: return [2 /*return*/];
                }
            });
        });
    };
    TournamentScheduler.Stop = function () {
        this.IsRunning = false;
    };
    TournamentScheduler.Delete = function (id) {
        return __awaiter(this, void 0, void 0, function () {
            var result, _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _b.trys.push([0, 2, , 3]);
                        return [4 /*yield*/, ScheduledTournament_1.ScheduledTournament.deleteOne({ ScheduleId: id })];
                    case 1:
                        result = _b.sent();
                        return [2 /*return*/, result.deletedCount > 0];
                    case 2:
                        _a = _b.sent();
                        return [2 /*return*/, false];
                    case 3: return [2 /*return*/];
                }
            });
        });
    };
    TournamentScheduler.Disable = function (id) {
        return __awaiter(this, void 0, void 0, function () {
            var result, _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _b.trys.push([0, 2, , 3]);
                        return [4 /*yield*/, ScheduledTournament_1.ScheduledTournament.updateOne({ ScheduleId: id }, { IsActive: false })];
                    case 1:
                        result = _b.sent();
                        return [2 /*return*/, result.modifiedCount > 0];
                    case 2:
                        _a = _b.sent();
                        return [2 /*return*/, false];
                    case 3: return [2 /*return*/];
                }
            });
        });
    };
    TournamentScheduler.Enable = function (id) {
        return __awaiter(this, void 0, void 0, function () {
            var result, _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _b.trys.push([0, 2, , 3]);
                        return [4 /*yield*/, ScheduledTournament_1.ScheduledTournament.updateOne({ ScheduleId: id }, { IsActive: true })];
                    case 1:
                        result = _b.sent();
                        return [2 /*return*/, result.modifiedCount > 0];
                    case 2:
                        _a = _b.sent();
                        return [2 /*return*/, false];
                    case 3: return [2 /*return*/];
                }
            });
        });
    };
    TournamentScheduler.GetAll = function () {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, ScheduledTournament_1.ScheduledTournament.find({}).lean()];
                    case 1: return [2 /*return*/, _a.sent()];
                }
            });
        });
    };
    TournamentScheduler.GetActive = function () {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, ScheduledTournament_1.ScheduledTournament.find({ IsActive: true }).lean()];
                    case 1: return [2 /*return*/, _a.sent()];
                }
            });
        });
    };
    TournamentScheduler.IsRunning = false;
    return TournamentScheduler;
}());
exports.TournamentScheduler = TournamentScheduler;
