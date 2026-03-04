export function getTournamentData(
  tournaments: any,
  tournamentId: string
) {
  if (!tournaments) return undefined;

  // Map
  if (typeof tournaments.get === "function") {
    return tournaments.get(tournamentId);
  }

  // Object / Record
  return tournaments[tournamentId];
}