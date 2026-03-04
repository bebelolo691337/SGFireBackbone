import { BackboneUser } from "../../Models/BackboneUser";
import { LPUser } from "../../Models/LPUser";
import { Match } from "../../Models/Matches";
import { Tournament } from "../../Models/Tournament";
import {
  TournamentStatus,
  TournamentUserStatus,
  TournamentMatchStatus,
  TournamentPhaseType,
} from "../Config";
import { GetNextPhaseStarted, GetProperties } from "../Settings/Properties";
import { GetRulesSettings, GetRoundConfigs } from "../Settings/Rules";
import {
  GenerateBracketMatches,
  GetUserMatch,
  Qualify,
  GetMatchDeadline,
  AssignNextMatchIfNeeded,
} from "./GetMatches";

type PartyMember = {
  userId: string;
  status: number;
  checkIn: boolean;
  isPartyLeader: boolean;
  nick: string;
};

export interface PropertyData {
  "@name": string;
  "@value": string | undefined;
}

export interface RoundData {
  "@id": string;
  "@win-score": string;
  "@max-game-count": string;
  "@min-length": string;
  "@max-length": string;
  "@match-point-distribution"?: string;
}

export interface PhaseData {
  "@id": string;
  "@type": string;
  "@max-players": string;
  "@min-teams-per-match": string;
  "@max-teams-per-match": string;
  "@min-checkins-per-team": string;
  "@allow-skip": string;
  "@max-loses"?: string;
  "@game-point-distribution": string;
  "@match-point-distribution": string;
  "@allow-tiebreakers": string;
  "@score-tiebreaker-stats"?: string;
  "@fill-groups-vertically"?: string;
  "@force-unique-matches"?: string;
  "@group-count"?: string;
  "@match-point-distribution-custom"?: string;
  "@preferred-rematch-gap"?: string;
  round: RoundData[];
}

interface UserMatchResponse {
  id: string;
  secret: string;
  deadline: string;
  matchid: number;
  phaseid: number;
  groupid: number;
  roundid: number;
  playedgamecount: number;
  status: number;
  users: Array<{
    "@user-id": string;
    "@team-id": string;
    "@checked-in": string;
    "@user-score": string;
    "@team-score": string;
    "@user-points": string;
    "@team-points": string;
    "@match-points": string;
    "@match-winner": string;
    "@nick": string;
  }>;
}

interface TournamentDataItem {
  id: number | string;
  type: string | number;
  status: number;
  tournamenttime: string;
  cashStatus: number;
  cashTournament: boolean;
  season: number;
  seasonpart: number;
  invitationopens: string;
  invitationcloses: string;
  maxinvites: number;
  partysize: number;
  currentinvites: number;
  phasecount: number;
  roundcount: number;
  sponsorimage: string;
  sponsorname: string;
  currentphaseid: number;
  currentphasestarted: string | null;
  nextphase: null | string;
  name: string;
  image: null;
  icon: string | undefined | null;
  "theme-color": string | undefined | null;
  data: any;
  privateCode: null;
  inviteId: string | number | null;
  inviteAceptedAt: string | null;
  inviteDeclinedAt: null;
  inviteStatus: number;
  invitePartyId: unknown;
  inviteIsPartyLeader: boolean;
  invitePartyCode: null | string;
  checkIn: boolean;
  prizeDelivered: null | boolean;
  userPlace: number;
  isAdministrator: boolean;
  openregistration?: number;
}

interface TournamentResponse {
  party: PartyMember[];
  userPosition: unknown[];
  userMatch: UserMatchResponse | null;
  userMatches: UserMatchResponse[];
  tournamentData: TournamentDataItem[];
}

function ToJSON(Obj: any): any {
  if (!Obj) return Obj;
  if (Array.isArray(Obj)) return Obj.map(ToJSON);
  if (typeof Obj !== "object") return Obj;
  if (Obj.toJSON) return Obj.toJSON();
  if (Obj._doc) return ToJSON(Obj._doc);

  const Cleaned: any = {};
  for (const Key in Obj) {
    if (Key.startsWith("$") || Key.startsWith("_") || Key === "__v") continue;
    Cleaned[Key] = ToJSON(Obj[Key]);
  }
  return Cleaned;
}

function FormatMatchDeadline(MatchData: any) {
  if (!MatchData) return null;
  const Clean = ToJSON(MatchData);
  if (Clean.deadline instanceof Date) Clean.deadline = Clean.deadline.toISOString();
  return Clean;
}

export function getTournamentData(tournaments: any, tournamentId: string) {
  if (!tournaments) return undefined;

  // Map
  if (typeof tournaments.get === "function") {
    return tournaments.get(tournamentId);
  }

  // Object / Record
  return tournaments[tournamentId];
}

async function GetUserData(UserId: string, TournamentId: string): Promise<any> {
  const User = await BackboneUser.findOne({ UserId }).lean();
  if (!User) return null;

  const Data = getTournamentData(User.Tournaments, TournamentId);
  if (!Data) return null;

  return { ...Data, UserPosition: Data.UserPosition || [] };
}

export async function TournamentGetData(
  TournamentId: number,
  GetAll: number,
  Ready: number,
  Token: string
): Promise<TournamentResponse | { message: string }> {
  const [Tour, LPAccount] = await Promise.all([
    Tournament.findOne({ TournamentId: TournamentId.toString() }),
    LPUser.findOne({ AccessToken: Token }).lean(),
  ]);

  // ✅ não devolve "" vazio
  if (!Tour) return { message: "tournament_not_found" };
  if (!LPAccount) return { message: "invalid_accessToken" };

  const User = await BackboneUser.findOne({ UserId: LPAccount.UserId });
  if (!User) return { message: "user_not_found" };

  const SignedCount = await BackboneUser.countDocuments({
    [`Tournaments.${TournamentId}`]: { $exists: true },
    [`Tournaments.${TournamentId}.SignedUp`]: true,
  });
  if (Tour.CurrentInvites != SignedCount) Tour.CurrentInvites = SignedCount;

  const Opens = new Date(Tour.SignupStart);
  const Starts = new Date(Tour.StartTime);
  const Closes = new Date(Starts.getTime() - 75 * 1000);
  const Now = new Date();

  let Status = TournamentStatus.NotStarted;
  if (Tour.Status !== TournamentStatus.Canceled && Tour.Status !== TournamentStatus.Finished) {
    if (Now < Opens) {
      Status = TournamentStatus.NotStarted;
    } else if (Now <= Closes) {
      Status = TournamentStatus.InvitationOpen;
    } else if (Now < Starts) {
      Status = TournamentStatus.InvitationClose;
      await GenerateBracketMatches(Tour);
    } else {
      if (!Tour.CurrentPhaseStarted) {
        Tour.CurrentPhaseId = 1;
        Tour.CurrentPhaseStarted = new Date();
        Tour.NextPhaseStarted = new Date(Date.now() + (await GetNextPhaseStarted(Tour)));
        await Tour.save();
      }
      Status = TournamentStatus.Running;

      const Phase = Tour.CurrentPhaseId || 1;
      const IsFinalPhase = Phase === Tour.Phases.length;

      if (IsFinalPhase) {
        const AllMatches = await Match.find({
          tournamentid: TournamentId.toString(),
          phaseid: Phase,
          groupid: 0,
        }).lean();

        let LastRoundNumber = 0;
        for (const MatchDoc of AllMatches) {
          if (MatchDoc.roundid > LastRoundNumber) LastRoundNumber = MatchDoc.roundid;
        }

        const LastRoundMatches = AllMatches.filter((m) => m.roundid === LastRoundNumber);
        const AllLastRoundClosed =
          LastRoundMatches.length > 0 &&
          LastRoundMatches.every(
            (m) => m.status === TournamentMatchStatus.Closed || m.status === TournamentMatchStatus.GameFinished
          );

        if (AllLastRoundClosed) {
          Tour.Status = TournamentStatus.Finished;
          Status = TournamentStatus.Finished;
          await Tour.save();
        }
      }
    }
  } else {
    Status = Tour.Status;
  }

  const Response: TournamentResponse = {
    party: [], // ✅ era [{}]
    userPosition: [],
    userMatch: null,
    userMatches: [],
    tournamentData: [
      {
        id: Tour.TournamentId,
        type: Tour.TournamentType,
        status: Status,
        tournamenttime: Tour.StartTime.toISOString(),
        cashStatus: 0,
        cashTournament: false,
        season: 1,
        seasonpart: 1,
        invitationopens: Tour.SignupStart.toISOString(),
        invitationcloses: Closes.toISOString(),
        maxinvites: Tour.MaxInvites,
        partysize: Tour.PartySize,
        currentinvites: Tour.CurrentInvites,
        phasecount: Tour.Phases.length,
        roundcount: Tour.RoundCount,
        sponsorimage: "",
        sponsorname: "",
        currentphaseid: Tour.CurrentPhaseId || 0,
        currentphasestarted: Tour.CurrentPhaseStarted?.toISOString() || null,
        nextphase: Tour.NextPhaseStarted?.toISOString() || null,
        name: Tour.TournamentName,
        image: null,
        icon: Tour.TournamentImage,
        "theme-color": Tour.TournamentColor,
        data: {
          "tournament-data": {
            "invitation-setting": [
              {
                requirements: [
                  {
                    "custom-requirement": [
                      {
                        "@name": "server_region",
                        "@value": (Tour.Region || "eu").toLowerCase(), // ✅ safe
                      },
                    ],
                  },
                ],
              },
            ],
            "rules-setting": [GetRulesSettings(Tour)],
            "prize-setting": [
              {
                reward: [
                  {
                    "@position": "1",
                    item: [{ "@amount": "1", "@type": "10", "@id": "1019395748292202883", "@external-id": "10" }],
                  },
                ],
              },
            ],
            "property-setting": GetProperties(Tour),
            "description-data": [
              {
                language: [
                  {
                    "@code": "en",
                    name: [{ "#text": [{ value: Tour.TournamentName }] }],
                    policy: [{ "@url": "" }],
                    general: [{ "@main-icon": Tour.TournamentImage, "@theme-color": Tour.TournamentColor }],
                  },
                ],
              },
            ],
            "sponsor-data": [{ "@name": "", "@image": "" }],
            "stream-data": [{ "@stream-link": Tour.Properties.StreamURL ?? "" }],
            "winner-data":
              (Tour.Winners?.length ?? 0) > 0
                ? [{ user: (Tour.Winners ?? []).map((W: any) => ({ "@user-id": W.userId, "@nick": W.nick })) }]
                : undefined,
          },
        },
        privateCode: null,
        inviteId: null,
        inviteAceptedAt: null,
        inviteDeclinedAt: null,
        inviteStatus: TournamentUserStatus.Confirmed,
        invitePartyId: null,
        inviteIsPartyLeader: false,
        invitePartyCode: null,
        checkIn: true,
        prizeDelivered: null,
        userPlace: 0,
        isAdministrator: false,
      },
    ],
  };

  const Info = User.Tournaments?.get(TournamentId.toString());
  const IsAdmin = Tour.Properties.AdminIds.includes(User.UserId);
  const IsInviteOnly = Tour.Properties?.IsInvitationOnly;
  const IsInvited = IsInviteOnly && Tour.Properties?.InvitedIds?.includes(User.UserId);

  if (IsAdmin) Response.tournamentData[0].isAdministrator = true;
  if ((IsInviteOnly && IsInvited) || !IsInviteOnly) Response.tournamentData[0].openregistration = 0;

  if (Tour.EntryFee && Tour.EntryFee > 0) {
    Response.tournamentData[0].data["tournament-data"]["invitation-setting"].push({
      "entry-fee": [
        {
          item: [
            {
              "@amount": Tour.EntryFee.toString(),
              "@type": "10",
              "@id": Tour.PrizepoolId?.toString() || "null",
              "@external-id": "4",
            },
          ],
        },
      ],
    });
  }

  // ✅ se não tá inscrito, devolve o básico
  if (!Info?.SignedUp) return ToJSON(Response);

  // bloqueia inscrito se torneio for invite-only e não convidado
  if (IsInviteOnly && !IsInvited) {
    Info.SignedUp = false;
    await Promise.all([
      User.save(),
      Tournament.updateOne({ TournamentId: Tour.TournamentId }, { $inc: { CurrentInvites: -1 } }),
    ]);
    return ToJSON(Response);
  }

  Response.tournamentData[0].inviteId = Info.InviteId?.toString() || null;
  Response.tournamentData[0].invitePartyId = Info.InviteId?.toString() || null;
  if (Tour.PartySize > 1) Response.tournamentData[0].invitePartyCode = Info.PartyCode || null;

  Response.tournamentData[0].inviteStatus = TournamentUserStatus.Confirmed;
  Response.tournamentData[0].inviteAceptedAt = Info.AcceptedAt?.toISOString?.() || null;
  Response.tournamentData[0].checkIn = true;

  if (Info.PartyMembers) {
    Response.party = Info.PartyMembers.map((PartyUser: any) => ({
      userId: PartyUser.UserId.toString(),
      status: PartyUser.Status,
      checkIn: true,
      isPartyLeader: PartyUser.IsPartyLeader,
      nick: PartyUser.Username,
    }));

    const CurrentUser = Info.PartyMembers.find((p: any) => p.UserId === User.UserId);
    if (CurrentUser) {
      Response.tournamentData[0].inviteIsPartyLeader = CurrentUser.IsPartyLeader;
      if (Info.PartyMembers.some((p: any) => p.IsKicked)) {
        Response.tournamentData[0].inviteStatus = TournamentUserStatus.KickedOutByAdmin;
      }
    }
  }

  if (Now < Starts) {
    await Promise.all([Tour.save(), User.save()]);
    return ToJSON(Response);
  }

  // ✅ se party não tá full
  if (Info.PartyMembers && Info.PartyMembers.length !== Tour.PartySize) {
    Info.PartyMembers.forEach((p: any) => (p.Status = TournamentUserStatus.PartyNotFull));
    Response.tournamentData[0].inviteStatus = TournamentUserStatus.PartyNotFull;
  }

  const Phase = Tour.CurrentPhaseId || 1;
  const UserData = await GetUserData(User.UserId, TournamentId.toString());
  Response.userPosition = UserData ? UserData.UserPosition : [];

  // ✅ GetAll 0: remove blocos grandes
  if (GetAll === 0) {
    Response.party = [];
    Response.tournamentData = [];
  }

  const DatabaseMatch = await GetUserMatch(User, Tour);
  Response.userMatch = FormatMatchDeadline(DatabaseMatch);

// ✅ FORCE_CHECKIN (doesn't rely on getAll/ready flags)
// Unity 0.56 can get stuck if we only check-in on ready=1.
// IMPORTANT: Do NOT rely on positional $ updates with keys like "@user-id" (mongoose path quirks). We edit+save the doc.
if (Response.userMatch && (Response.userMatch as any).id && Now >= Starts) {
  try {
    const matchId = (Response.userMatch as any).id;
    const partyIds: string[] = (Info?.PartyMembers?.length)
      ? Info.PartyMembers.map((p: any) => String(p.UserId))
      : [String(User.UserId)];

    const m: any = await Match.findOne({
      id: matchId,
      status: { $nin: [TournamentMatchStatus.Closed, TournamentMatchStatus.GameFinished] },
    });

    if (m && Array.isArray(m.users)) {
      let changed = false;
      const partySet = new Set(partyIds.map(String));

      for (const u of m.users) {
        const uid = u && u["@user-id"] !== undefined && u["@user-id"] !== null ? String(u["@user-id"]) : "";
        if (uid && partySet.has(uid) && u["@checked-in"] !== "1") {
          u["@checked-in"] = "1";
          changed = true;
        }
      }

      // Promote WaitingForOpponent -> GameReady when we already have 2 teams (1v1)
      if (m.status === TournamentMatchStatus.WaitingForOpponent) {
        const teams = new Set(
          (m.users || [])
            .map((u: any) => (u ? u["@team-id"] : undefined))
            .filter((t: any) => t !== undefined && t !== null && t !== "")
            .map((t: any) => String(t))
        );

        if (teams.size >= 2) {
          m.status = TournamentMatchStatus.GameReady;
          if (!m.deadline) m.deadline = new Date(Date.now() + 2.5 * 60 * 1000);
          changed = true;
        }
      }

      if (changed) {
        await Match.updateOne({ id: matchId }, { $set: { users: m.users, status: m.status, deadline: m.deadline } });
        const refreshed = await Match.findOne({ id: matchId }).lean();
        if (refreshed) Response.userMatch = FormatMatchDeadline(refreshed);
      }
    }
  } catch (e) {
    console.error("[FORCE_CHECKIN_V3] failed", e);
  }
}


  if (Info.UserMatch && Info.UserMatch.id) {
    const ValidateMatch = await Match.findOne({
      id: Info.UserMatch.id,
      status: { $in: [TournamentMatchStatus.Closed, TournamentMatchStatus.GameFinished] },
    }).lean();

    if (ValidateMatch) {
      Info.UserMatch = null;
      await BackboneUser.updateOne(
        { UserId: User.UserId },
        { $set: { [`Tournaments.${Tour.TournamentId}.UserMatch`]: null } }
      );
      Response.userMatch = null;
    }
  }

  if (Info.UserMatches?.length > 0) {
    Response.userMatches = Info.UserMatches.map((m: any) => FormatMatchDeadline(m));
  }

  if (Ready === 0 && Response.userMatch) {
    const UpdatedMatch = await Match.findOne({ id: Response.userMatch.id }).lean();
    if (UpdatedMatch) {
      Response.userMatch = FormatMatchDeadline(UpdatedMatch);
      await BackboneUser.findOneAndUpdate(
        { UserId: User.UserId },
        { $set: { [`Tournaments.${Tour.TournamentId}.UserMatch`]: Response.userMatch } }
      );
    }
  }

  if (Ready === 1 && GetAll === 1) {
    const PhaseConfig = Tour.Phases[Phase - 1];
    const TypeNum = Number(PhaseConfig.PhaseType) || TournamentPhaseType.SingleEliminationBracket;
    const PhaseType = TournamentPhaseType[TypeNum] as keyof typeof TournamentPhaseType;

    if (PhaseType !== "RoundRobin" && PhaseType !== "Arena") {
      const Pos = Info.UserPosition?.find((p: any) => p.phaseid === Phase);
      if (Pos && Pos.matchloses > 0) Info.KnockedOut = true;
    }

    if (!Response.userMatch && !Info.KnockedOut) {
      await AssignNextMatchIfNeeded(User, Tour);
      const NewMatch = await GetUserMatch(User, Tour);
      if (NewMatch) Response.userMatch = FormatMatchDeadline(NewMatch);
    }
  }

  // ✅ guarda: PartyMembers pode não existir
  const partyMembers = Info.PartyMembers || [];

  if (Info.KnockedOut || partyMembers.some((me: any) => me.UserId == User.UserId && me.IsKicked)) {
    Response.userMatch = null;
    if (Info.UserMatches?.length > 0) {
      Response.userMatches = Info.UserMatches.map((m: any) => FormatMatchDeadline(m));
    }
    const fresh = await GetUserData(User.UserId, TournamentId.toString());
    Response.userPosition = fresh ? fresh.UserPosition : [];
  }

  if (Info.FinalPlace > 0 && Tour.Winners) {
    Response.tournamentData[0].userPlace = Info.FinalPlace;
    Response.tournamentData[0].prizeDelivered = true;
  }

  await Promise.all([Tour.save(), User.save()]);
  return ToJSON(Response);
}