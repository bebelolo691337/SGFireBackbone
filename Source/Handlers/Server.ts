// ====== Crash / shutdown logs (ANTES DE TUDO) ======
process.on("unhandledRejection", (reason: any) => {
  console.error("[unhandledRejection]", reason);
});

process.on("uncaughtException", (err: any) => {
  console.error("[uncaughtException]", err);
});

process.on("SIGTERM", () => console.log("[SIGTERM] received, shutting down..."));
process.on("SIGINT", () => console.log("[SIGINT] received, shutting down..."));

import e, { NextFunction, Request, Response } from "express";
import fs from "fs/promises";
import path from "path";
import cors from "cors";
import mongoose from "mongoose";

import { BODY_SIZE_LIMIT, IS_DEBUG, PORT as DEFAULT_PORT, PROJECT_NAME } from "../Modules/Constants";
import { msg, warn, toGradient } from "../Modules/Logger";
import { gray, italic, magenta, red } from "colorette";
import { E_NotFound } from "../Modules/Errors";
import { GeneratePrizepoolId, Register } from "../Modules/Extensions";

import { CreateTournament } from "./Database";
import { Emotes, IS_MAINTENANCE, Scenes, TournamentPhaseType } from "../Backbone/Config";
import { StartLoop } from "../Backbone/Logic/Internal/Resolving";
import { Bot } from "./Bot";
import { TournamentScheduler } from "./Scheduler";
import { TournamentCleaner } from "./Deleter";
import { Tournament } from "../Models/Tournament"; // ✅ pra checar duplicado

// ✅ Railway usa process.env.PORT (string). Mantém number.
const LISTEN_PORT: number = Number(process.env.PORT) || Number(DEFAULT_PORT) || 3000;

// ====== Express app ======
export const App = e();
App.disable("etag");
App.disable("x-powered-by");
App.use(cors({ origin: "*" }));

// ======================================================
// ✅ PARSER ÚNICO COMPAT (Unity manda JSON OU form-urlencoded)
// - Não usa express.json() pra NÃO estourar 400 quando vier "a=b&c=d"
// - Lê como texto e tenta:
//   1) JSON
//   2) URLSearchParams (x-www-form-urlencoded)
// ======================================================
App.use(
  e.text({
    type: "*/*",
    limit: BODY_SIZE_LIMIT,
  })
);

App.use((req: any, _res: any, next: any) => {
  try {
    const raw = typeof req.body === "string" ? req.body : "";
    req.rawBody = raw;

    // se já tiver objeto body (não costuma), segue
    if (req.body && typeof req.body === "object" && !Array.isArray(req.body)) return next();

    const s = (raw || "").trim();
    if (!s) {
      req.body = {};
      return next();
    }

    // JSON?
    if (s.startsWith("{") || s.startsWith("[")) {
      try {
        req.body = JSON.parse(s);
        return next();
      } catch {
        // cai pro parser form
      }
    }

    // form-urlencoded? (sinceDate=...&untilDate=...)
    if (s.includes("=")) {
      const params = new URLSearchParams(s);
      const obj: any = {};
      for (const [k, v] of params.entries()) obj[k] = v;
      req.body = obj;
      return next();
    }

    // fallback
    req.body = {};
  } catch {
    req.body = {};
  }
  next();
});

// ✅ Request logger (ANTES DAS ROTAS)
App.use((req: any, res: any, next: any) => {
  try {
    // ✅ Reduce log spam in production (helps a LOT with lag / Railway IO)
    const unity = req.headers["unity"] ?? req.headers["x-unity-version"];
    const appid = req.headers["appid"] ?? req.headers["backbone_app_id"] ?? req.headers["backbone-app-id"];

    console.log(`[REQ] ${req.method} ${req.originalUrl}`);
    console.log("[HDR]", { unity, appid, ua: req.headers["user-agent"] });
    if (IS_DEBUG) {
      console.log("[BODY]", req.body);
      console.log("[RAW]", req.rawBody);
    }
    res.on("finish", () => console.log(`[RES] ${req.method} ${req.originalUrl} -> ${res.statusCode}`));
  } catch {}
  next();
});

// ✅ Ping
App.get("/ping", (_req, res) => res.status(200).send("pong"));
App.get("/api/v1/ping", (_req, res) => res.status(200).send("pong"));
App.get("/api/v2/ping", (_req, res) => res.status(200).send("pong"));

function MakeGradient(): [string, string] {
  const BaseHue = Math.floor(Math.random() * 360);
  const BaseSaturation = 70 + Math.random() * 20;
  const BaseLightness = 50 + Math.random() * 15;

  const EndHue = (BaseHue + 15 + Math.random() * 30) % 360;
  const EndSaturation = BaseSaturation + (Math.random() * 10 - 5);
  const EndLightness = BaseLightness + (Math.random() * 20 - 10);

  return [ConvertToHex(BaseHue, BaseSaturation, BaseLightness), ConvertToHex(EndHue, EndSaturation, EndLightness)];
}

function ConvertToHex(H: number, S: number, L: number): string {
  const Saturation = S / 100;
  const Lightness = L / 100;

  const C = (1 - Math.abs(2 * Lightness - 1)) * Saturation;
  const X = C * (1 - Math.abs(((H / 60) % 2) - 1));
  const M = Lightness - C / 2;

  let R = 0,
    G = 0,
    B = 0;

  if (H >= 0 && H < 60) {
    R = C;
    G = X;
    B = 0;
  } else if (H >= 60 && H < 120) {
    R = X;
    G = C;
    B = 0;
  } else if (H >= 120 && H < 180) {
    R = 0;
    G = C;
    B = X;
  } else if (H >= 180 && H < 240) {
    R = 0;
    G = X;
    B = C;
  } else if (H >= 240 && H < 300) {
    R = X;
    G = 0;
    B = C;
  } else {
    R = C;
    G = 0;
    B = X;
  }

  const ToHex = (V: number) => Math.round((V + M) * 255).toString(16).padStart(2, "0");
  return `#${ToHex(R)}${ToHex(G)}${ToHex(B)}`;
}

async function LoadRoutes(
  Dir: string,
  Routes: Array<{ Path: string; Module: any }> = []
): Promise<Array<{ Path: string; Module: any }>> {
  const Entries = await fs.readdir(Dir, { withFileTypes: true });

  await Promise.all(
    Entries.map(async (Entry) => {
      const FullPath = path.join(Dir, Entry.name);

      if (Entry.isDirectory()) {
        await LoadRoutes(FullPath, Routes);
      } else if (Entry.isFile() && (Entry.name.endsWith(".ts") || Entry.name.endsWith(".js"))) {
        try {
          const Module = await import(path.resolve(FullPath));
          if (Module.default?.App) Routes.push({ Path: Entry.name, Module: Module.default });
        } catch (Err: any) {
          warn(`Failed loading ${italic(Entry.name)}: ${Err?.message || Err}`);
        }
      }
    })
  );

  return Routes;
}

function PrintRoutes(app: any) {
  try {
    const stack = app?._router?.stack || [];
    console.log("==== ROUTES (express) ====");
    for (const layer of stack) {
      if (layer.name === "router" && layer.handle?.stack) {
        const mount = layer.regexp?.toString?.() || "";
        for (const r of layer.handle.stack) {
          if (r.route?.path && r.route?.methods) {
            const methods = Object.keys(r.route.methods)
              .filter((m) => r.route.methods[m])
              .join(",")
              .toUpperCase();
            console.log(`${methods} ${r.route.path}   (mount=${mount})`);
          }
        }
      }
      if (layer.route?.path && layer.route?.methods) {
        const methods = Object.keys(layer.route.methods)
          .filter((m) => layer.route.methods[m])
          .join(",")
          .toUpperCase();
        console.log(`${methods} ${layer.route.path} (direct)`);
      }
    }
    console.log("==== /ROUTES ====");
  } catch (e2) {
    console.error("[PrintRoutes] failed:", e2);
  }
}

// ✅ Seed do torneio (não duplica)
async function SeedTestTournament() {
  // se DB não conectou, sai
  if (mongoose.connection.readyState !== 1) {
    console.log("[Seed] DB not ready, skip seed");
    return;
  }

  const exists = await Tournament.findOne({ TournamentName: "StumbleFire 1v1 (test)" }).lean();
  if (exists) {
    console.log("[Seed] tournament já existe:", exists.TournamentId);
    return;
  }

  console.log("[Seed] criando tournament...");

  const StartTime = new Date(Date.now() + 4 * 60 * 1000);
  const TourId = Date.now().toString();

  await CreateTournament({
    CurrentInvites: 0,
    MaxInvites: 2,
    TournamentId: TourId,
    TournamentName: "StumbleFire 1v1 (test)",
    TournamentImage: "https://imgur.com/vbvs0UV.png",
    TournamentColor: "#910000",
    StartTime,
    SignupStart: new Date(Date.now() + 2 * 60 * 1000),
    EntryFee: 0,
    PrizepoolId: GeneratePrizepoolId().toString(),
    PartySize: 1,
    Status: 1,
    TournamentType: 1,
    Phases: [
      {
        PhaseType: TournamentPhaseType.SingleEliminationBracket,
        IsPhase: false,
        RoundCount: 4,
        MaxTeams: 16,
        Maps: [Scenes["Block Dash"]],
      },
    ],
    Region: "sa",
    RoundCount: 4,
    CurrentPhaseId: 0,
    Properties: {
      IsInvitationOnly: false,
      InvitedIds: ["804967", "100775"],
      DisabledEmotes: [Emotes["Punch Only"]],
      AdminIds: ["1"],
      StreamURL: "https://discord.gg/A9G3CFBFjr",
    },
    MinPlayersPerMatch: 1,
    MaxPlayersPerMatch: 2,
  });

  console.log("[Seed] tournament criado:", TourId);

  const created = await Tournament.findOne({ TournamentId: TourId }).lean();
  console.log("[Seed] StartTime salvo:", created?.StartTime);
}

async function Start() {
  // ✅ Quick fingerprint to ensure Railway is running the latest build
  console.log("[BUILD] Tournament-SDK bundle: CHECKIN_V3 + FASTLOG");
  console.log("[ENV PORT]", process.env.PORT, "-> listening:", LISTEN_PORT);

  // ✅ Start server cedo (Railway)
  App.listen(LISTEN_PORT, "0.0.0.0", () => {
    const [s, e2] = MakeGradient();
    StartLoop();
    msg(
      `${toGradient(PROJECT_NAME, s, e2)} running on port ${magenta(String(LISTEN_PORT))} ${
        IS_DEBUG ? red("(debug)") : ""
      }`
    );
  });

  // ✅ Maintenance
  App.use((Req: Request, Res: Response, Next: NextFunction) => {
    if (IS_MAINTENANCE) {
      return Res.status(503).json({ message: "Servers are currently on maintenance. Please try again later." });
    }
    Next();
  });

  // ✅ Extensions
  App.use(Register);

  // ✅ DB connect
  try {
    await mongoose.connect(process.env.DATABASE_URI || "", { retryWrites: true, w: "majority" });
    msg(`Connected to ${gray(PROJECT_NAME)} database`);
    console.log("[DB] readyState:", mongoose.connection.readyState); // 1 = OK
  } catch (dbErr) {
    console.error("[DB] connection failed:", dbErr);
  }

  // ✅ Load & mount routes
  const RoutesDir = path.join(__dirname, "..", "Routes");
  const RoutesList = await LoadRoutes(RoutesDir);

  console.log("[ROUTES FOUND]", RoutesList.map((r) => r.Path));

  for (const { Path: FileName, Module } of RoutesList) {
    const MountPath = Module.DefaultAPI || "/";

    // mount normal
    App.use(MountPath, Module.App);

    // ✅ mirror para compat: /api/v1, /api/v2 e root
    if (MountPath === "/api/v1") {
      App.use("/api/v2", Module.App);
      App.use("/", Module.App);
      console.log("[MOUNT MIRROR]", FileName, "=> /api/v1 AND /api/v2 AND /");
    } else {
      console.log("[MOUNT]", FileName, "=>", MountPath);
    }

    const [s, e2] = MakeGradient();
    msg(`Loaded ${italic(toGradient(FileName, s, e2))} -> mount ${MountPath}`);
  }

  PrintRoutes(App);

  // ✅ Bot (não derruba server)
  if (process.env.BOT_TOKEN) {
    Bot.login(process.env.BOT_TOKEN)
      .then(() => msg("[Bot] login ok"))
      .catch((e3) => console.error("[Bot] login failed:", e3));
  } else {
    msg("[Bot] BOT_TOKEN not set, skipping bot login");
  }

  // ✅ Cria torneio + start schedulers (só se DB ok)
  try {
    await SeedTestTournament();
    TournamentScheduler.Start();
    TournamentCleaner.Start();
  } catch (e4) {
    console.error("[Seed/CreateTournament] failed:", e4);
  }

  // ✅ NotFound (antes do Error handler)
  App.use((Req: any, Res: any) => Res.error(E_NotFound, Req.path));

  // ✅ Error handler
  App.use((Err: any, Req: Request, Res: any, _Next: NextFunction) => {
    console.error("[ERR]", Req.method, Req.originalUrl, Err);
    return Res.status(500).json({
      error: "internal",
      message: Err?.message || String(Err),
      name: Err?.name,
      stack: IS_DEBUG ? String(Err?.stack || "") : undefined,
    });
  });
}

Start().catch((Err) => {
  console.error("Tournament-SDK initialization failed :( --> (cause):", Err);
});

export { mongoose };