import { BackboneUser } from "../../Models/BackboneUser";
import { LPUser } from "../../Models/LPUser";
import { ITournament, Tournament } from "../../Models/Tournament";
import { Match } from "../../Models/Matches";
import { TournamentStatus, TournamentMatchStatus } from "../Config";
import { GetNextPhaseStarted, GetProperties } from "../Settings/Properties";
import { GetRulesSettings } from "../Settings/Rules";
import { GenerateBracketMatches } from "./GetMatches";
import { CheckPhases } from "./Internal/Phase";

export async function GetTournamentList(
  MaxResults: number,
  Page: number,
  AccessToken: string,
  Since?: Date,
  Until?: Date
) {
  // -------------------------
  // ✅ limit seguro
  // -------------------------
  const limit = Math.max(1, Math.min(200, Number(MaxResults) || 50));

  // -------------------------
  // ✅ O JOGO MANDA PAGE = 1,2,3...
  // Então a nossa query precisa virar 0-based:
  // page=1 => page0=0 => skip=0
  // page=2 => page0=1 => skip=limit
  // -------------------------
  const rawPage = Number(Page);
  const safePage1 = Number.isFinite(rawPage) ? Math.max(1, Math.floor(rawPage)) : 1; // 1,2,3...
  const page0 = safePage1 - 1; // 0,1,2...
  const skip = page0 * limit;

  // -------------------------
  // ✅ user pelo token
  // -------------------------
  const LoginProviderUser = await LPUser.findOne({ AccessToken: AccessToken });
  const DatabaseUser = LoginProviderUser
    ? await BackboneUser.findOne({ UserId: LoginProviderUser.UserId })
    : null;

  // -------------------------
  // ✅ janela de tempo (StartTime)
  // -------------------------
  const sinceDate = Since ?? new Date("1900-01-01T00:00:00Z");
  const untilDate = Until ?? new Date("2999-12-31T23:59:59Z");

  const filter = {
    StartTime: { $gte: sinceDate, $lte: untilDate },
  };

  // ✅ count com filtro
  const TotalCount = await Tournament.countDocuments(filter);

  // ✅ find com paginação certa
  const FoundTournaments = await Tournament.find(filter)
    .sort({ StartTime: 1 })
    .limit(limit)
    .skip(skip);

  const Now = new Date();
  const Tournaments: any[] = [];

  for (let Tour of FoundTournaments) {
    // se estiver rodando, checa fases e recarrega
    if (Tour.Status === TournamentStatus.Running) {
      await CheckPhases(Tour as unknown as ITournament);
      const UpdatedTour = await Tournament.findOne({ TournamentId: Tour.TournamentId });
      if (UpdatedTour) Tour = UpdatedTour;
    }

    const Opens = new Date(Tour.SignupStart);
    const Starts = new Date(Tour.StartTime);
    const Closes = new Date(Starts.getTime() - 75 * 1000);

    const SignedCount = await BackboneUser.countDocuments({
      [`Tournaments.${Tour.TournamentId}`]: { $exists: true },
      [`Tournaments.${Tour.TournamentId}.SignedUp`]: true,
    });

    if (Tour.CurrentInvites !== SignedCount) Tour.CurrentInvites = SignedCount;

    let Status = TournamentStatus.NotStarted;

    if (Tour.Status !== TournamentStatus.Canceled && Tour.Status !== TournamentStatus.Finished) {
      if (Now < Opens) {
        Status = TournamentStatus.NotStarted;
      } else if (Now <= Closes) {
        Status = TournamentStatus.InvitationOpen;
      } else if (Now < Starts) {
        Status = TournamentStatus.InvitationClose;
        await GenerateBracketMatches(Tour as unknown as ITournament);
      } else {
        if (!Tour.CurrentPhaseStarted) {
          Tour.CurrentPhaseId = 1;
          Tour.CurrentPhaseStarted = new Date();
          Tour.NextPhaseStarted = new Date(
            Date.now() + (await GetNextPhaseStarted(Tour as unknown as ITournament))
          );
        }

        Status = TournamentStatus.Running;

        const Phase = Tour.CurrentPhaseId || 1;
        const IsFinalPhase = Phase === Tour.Phases.length;

        if (IsFinalPhase) {
          const AllMatches = await Match.find({
            tournamentid: Tour.TournamentId.toString(),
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
              (m) =>
                m.status === TournamentMatchStatus.Closed ||
                m.status === TournamentMatchStatus.GameFinished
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

    const InvitationSetting: any = {
      requirements: [
        {
          "custom-requirement": [
            {
              "@name": "server_region",
              "@value": (Tour.Region || "eu").toLowerCase(),
            },
          ],
        },
      ],
    };

    if (Tour.EntryFee && Tour.EntryFee > 0) {
      InvitationSetting["entry-fee"] = [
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
      ];
    }

    const PrizeSetting = [
      {
        reward: [
          {
            "@position": "1",
            item: [{ "@amount": "1", "@type": "10", "@id": "1019395748292202883", "@external-id": "10" }],
          },
        ],
      },
    ];

    const WinnerData: any[] = [];
    if (Array.isArray(Tour.Winners) && Tour.Winners.length > 0) {
      WinnerData.push({
        user: Tour.Winners.map((Winner: any) => ({
          "@nick": Winner.nick,
          "@user-id": Winner.userId,
        })),
      });
    }

    const TournamentData: any = {
      id: Tour.TournamentId,
      type: Tour.TournamentType,
      status: Status,
      tournamenttime: Starts.toISOString(),
      cashStatus: 0,
      cashTournament: false,
      season: 1,
      seasonpart: 1,
      invitationopens: Opens.toISOString(),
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
          "invitation-setting": [InvitationSetting],
          "rules-setting": [GetRulesSettings(Tour as unknown as ITournament)],
          "prize-setting": PrizeSetting,
          "property-setting": GetProperties(Tour as unknown as ITournament),
          "description-data": [
            {
              language: [
                {
                  "@code": "en",
                  name: [{ "#text": [{ value: Tour.TournamentName || "" }] }],
                  policy: [{ "@url": "" }],
                  general: [
                    {
                      "@main-icon": Tour.TournamentImage,
                      "@theme-color": Tour.TournamentColor,
                    },
                  ],
                },
              ],
            },
          ],
          "sponsor-data": [{ "@name": "", "@image": "" }],
          "stream-data": [{ "@stream-link": Tour.Properties?.StreamURL ?? "" }],
          ...(WinnerData.length > 0 && { "winner-data": WinnerData }),
        },
      },
      privateCode: null,
      inviteId: null,
      inviteAceptedAt: null,
      inviteDeclinedAt: null,
      inviteStatus: 0,
      invitePartyId: null,
      inviteIsPartyLeader: false,
      invitePartyCode: null,
      checkIn: false,
      prizeDelivered: null,
      userPlace: 0,
      isAdministrator: false,
      openregistration: undefined,
      highlightsurl: null,
      streamurl: "",
    };

    const IsAdmin = !!(DatabaseUser && Tour.Properties?.AdminIds?.includes(DatabaseUser.UserId));
    const IsInviteOnly = !!Tour.Properties?.IsInvitationOnly;
    const IsInvited = !!(DatabaseUser && IsInviteOnly && Tour.Properties?.InvitedIds?.includes(DatabaseUser.UserId));

    if (IsAdmin) TournamentData.isAdministrator = true;
    if ((IsInviteOnly && IsInvited) || !IsInviteOnly) TournamentData.openregistration = 0;

    const userTourInfo = DatabaseUser?.Tournaments?.get?.(Tour.TournamentId.toString());
    if (DatabaseUser && userTourInfo) {
      const Info: any = userTourInfo;

      if (Info?.SignedUp) {
        if (IsInviteOnly && !IsInvited) {
          Info.SignedUp = false;
          await Promise.all([
            DatabaseUser.save(),
            Tournament.updateOne({ TournamentId: Tour.TournamentId }, { $inc: { CurrentInvites: -1 } }),
          ]);
        } else {
          TournamentData.inviteId = Info.InviteId?.toString() || null;
          TournamentData.invitePartyId = Info.InviteId?.toString() || null;
          TournamentData.inviteStatus = 1;
          TournamentData.inviteAceptedAt = Info.AcceptedAt?.toISOString() || null;
          TournamentData.checkIn = true;

          if (Tour.PartySize > 1) TournamentData.invitePartyCode = Info.PartyCode || null;

          if (Info.PartyMembers) {
            const CurrentUserInParty = Info.PartyMembers.find((member: any) => member.UserId === DatabaseUser.UserId);
            if (CurrentUserInParty) TournamentData.inviteIsPartyLeader = !!CurrentUserInParty.IsPartyLeader;
          }

          if (Info.FinalPlace > 0 && Tour.Winners) {
            TournamentData.userPlace = Info.FinalPlace;
            TournamentData.prizeDelivered = true;
          }
        }
      }
    }

    await Tour.save();
    Tournaments.push(TournamentData);
  }

  return {
    pagination: {
      // ✅ devolve 1-based pro client (combina com o que ele manda)
      currentPage: safePage1,
      maxResults: limit,
      totalResultCount: TotalCount,
    },
    tournaments: Tournaments,
  };
}