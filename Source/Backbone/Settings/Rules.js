"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GetRulesSettings = GetRulesSettings;
exports.GetRoundConfig = GetRoundConfig;
exports.GetRoundConfigs = GetRoundConfigs;
var Config_1 = require("../Config");
function GetRulesSettings(DatabaseTournament) {
    var _a, _b, _c, _d;
    var AllPhases = [];
    var TeamsPerMatch = DatabaseTournament.MaxPlayersPerMatch;
    var IsFFATournament = TeamsPerMatch > 2;
    for (var PhaseIndex = 0; PhaseIndex < DatabaseTournament.Phases.length; PhaseIndex++) {
        var PhaseDataObject = DatabaseTournament.Phases[PhaseIndex];
        var Rounds = [];
        var PhaseTypeNum = Number(PhaseDataObject.PhaseType) || Config_1.TournamentPhaseType.SingleEliminationBracket;
        var PhaseType = Config_1.TournamentPhaseType[PhaseTypeNum];
        var RoundsForPhase = PhaseDataObject.RoundCount || DatabaseTournament.RoundCount;
        var IsLastPhase = PhaseIndex === DatabaseTournament.Phases.length - 1;
        var IsPhaseFormat = PhaseType === "RoundRobin" || PhaseType === "Arena";
        if (IsLastPhase) {
            if (PhaseType === "SingleEliminationBracket" || PhaseType === "DoubleEliminationBracket") {
                RoundsForPhase = PhaseDataObject.RoundCount || DatabaseTournament.RoundCount;
                if (RoundsForPhase < 1)
                    RoundsForPhase = 1;
            }
        }
        else {
            if (PhaseType === "RoundRobin" || PhaseType === "Arena") {
                RoundsForPhase = PhaseDataObject.RoundCount || DatabaseTournament.RoundCount;
            }
        }
        var FFANonFinalDist = "";
        if (IsFFATournament) {
            var PassCount = Math.ceil(TeamsPerMatch / 2);
            var PointsArray = [];
            for (var i = 0; i < TeamsPerMatch; i++) {
                if (i < PassCount) {
                    PointsArray.push(TeamsPerMatch - i * 2);
                }
                else {
                    PointsArray.push(-(i - PassCount + 1));
                }
            }
            FFANonFinalDist = PointsArray.join(",");
        }
        for (var I = 1; I <= RoundsForPhase; I++) {
            var IsFinals = IsLastPhase && I === RoundsForPhase && !IsPhaseFormat;
            var Config = GetRoundConfig(DatabaseTournament, PhaseIndex + 1, I);
            var Round = {
                "@id": I.toString(),
                "@win-score": "1",
                "@max-game-count": Config.MaxGameCount.toString(),
                "@min-length": Config.MinGameLength.toString(),
                "@max-length": Config.MaxLength.toString(),
            };
            if (IsFinals) {
                if (IsFFATournament) {
                    var FinalPointsArray = [];
                    for (var i = 0; i < TeamsPerMatch; i++) {
                        if (i === 0) {
                            FinalPointsArray.push(TeamsPerMatch);
                        }
                        else {
                            FinalPointsArray.push(-i);
                        }
                    }
                    Round["@match-point-distribution"] = FinalPointsArray.join(",");
                }
                else {
                    Round["@match-point-distribution"] = "2,-1";
                }
            }
            else if (IsFFATournament && !IsPhaseFormat) {
                Round["@match-point-distribution"] = FFANonFinalDist;
            }
            Rounds.push(Round);
        }
        var CurrentPlayers = PhaseDataObject.MaxTeams || DatabaseTournament.MaxInvites;
        var Phase = {
            "@id": (PhaseIndex + 1).toString(),
            "@type": (_b = (_a = PhaseDataObject.PhaseType) === null || _a === void 0 ? void 0 : _a.toString()) !== null && _b !== void 0 ? _b : "2",
            "@max-players": CurrentPlayers.toString(),
            "@min-teams-per-match": DatabaseTournament.MinPlayersPerMatch.toString(),
            "@max-teams-per-match": DatabaseTournament.MaxPlayersPerMatch.toString(),
            "@min-checkins-per-team": "1",
            "@allow-skip": "0",
            "@game-point-distribution": "1",
            "@match-point-distribution": "1",
            "@allow-tiebreakers": IsFFATournament ? "1" : "0",
            round: Rounds,
        };
        if (PhaseDataObject.IsPhase) {
            Phase["@score-tiebreaker-stats"] = "1";
            Phase["@fill-groups-vertically"] = "0";
            Phase["@force-unique-matches"] = "0";
            Phase["@preferred-rematch-gap"] = "0";
            Phase["@match-point-distribution-custom"] = "1";
            Phase["@group-count"] = ((_c = PhaseDataObject.GroupCount) === null || _c === void 0 ? void 0 : _c.toString()) || "1";
            Phase["@allow-tiebreakers"] = "1";
        }
        else {
            Phase["@max-loses"] = ((_d = PhaseDataObject === null || PhaseDataObject === void 0 ? void 0 : PhaseDataObject.MaxLoses) === null || _d === void 0 ? void 0 : _d.toString()) || "1";
        }
        AllPhases.push(Phase);
    }
    return { phase: AllPhases };
}
function GetRoundConfig(DatabaseTournament, PhaseId, RoundId) {
    var TotalPhases = DatabaseTournament.Phases.length;
    var IsFinalPhase = PhaseId === TotalPhases;
    var PhaseConfig = DatabaseTournament.Phases[PhaseId - 1];
    var PhaseRoundCount = (PhaseConfig === null || PhaseConfig === void 0 ? void 0 : PhaseConfig.RoundCount) || DatabaseTournament.RoundCount;
    var IsFinalRound = RoundId === PhaseRoundCount;
    var MinLength;
    var MaxLength;
    if (IsFinalPhase && IsFinalRound) {
        MinLength = 10;
        MaxLength = 15;
    }
    else if (IsFinalPhase) {
        MinLength = 8;
        MaxLength = 12;
    }
    else {
        MinLength = 6;
        MaxLength = 7;
    }
    return {
        MinGameLength: MinLength,
        MaxLength: MaxLength,
        MaxGameCount: 1,
    };
}
function GetRoundConfigs(DatabaseTournament, PhaseId) {
    var RoundConfigs = new Map();
    var CurrentPhaseId = PhaseId || DatabaseTournament.CurrentPhaseId || 1;
    var PhaseConfig = DatabaseTournament.Phases[CurrentPhaseId - 1];
    for (var I = 1; I <= 50; I++) {
        RoundConfigs.set(I, GetRoundConfig(DatabaseTournament, CurrentPhaseId, I));
    }
    return RoundConfigs;
}
