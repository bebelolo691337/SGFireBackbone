"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getTournamentData = getTournamentData;
function getTournamentData(tournaments, tournamentId) {
    if (!tournaments)
        return undefined;
    // Map
    if (typeof tournaments.get === "function") {
        return tournaments.get(tournamentId);
    }
    // Object / Record
    return tournaments[tournamentId];
}
