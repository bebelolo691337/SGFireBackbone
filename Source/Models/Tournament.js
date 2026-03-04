"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Tournament = void 0;
var mongoose_1 = require("mongoose");
var TournamentSchema = new mongoose_1.Schema({
    CurrentInvites: { type: Number, required: true },
    MaxInvites: { type: Number, required: true },
    MinPlayersPerMatch: { type: Number, required: true },
    MaxPlayersPerMatch: { type: Number, required: true },
    TournamentId: { type: String, required: true, unique: true },
    TournamentName: { type: String, required: true },
    TournamentImage: { type: String },
    TournamentColor: { type: String },
    StartTime: { type: Date, required: true },
    SignupStart: { type: Date, required: true },
    EntryFee: { type: Number, required: true },
    PrizepoolId: { type: String, required: false },
    PartySize: { type: Number, required: true },
    Status: { type: Number, required: true },
    TournamentType: { type: Number, required: true },
    Phases: [
        {
            PhaseType: { type: String, required: true },
            Maps: { type: [String], required: true },
            IsPhase: { type: Boolean, required: true },
            GroupCount: { type: Number, required: false },
            MaxLoses: { type: Number, required: false },
            RoundCount: { type: Number, required: true },
            MaxTeams: { type: Number, required: false },
        },
    ],
    Region: { type: String, required: true },
    RoundCount: { type: Number, required: true },
    CurrentPhaseId: { type: Number, required: true },
    CurrentPhaseStarted: { type: Date, default: null },
    NextPhaseStarted: { type: Date, default: null },
    Properties: {
        DisabledEmotes: [{ type: Number, required: false }],
        IsInvitationOnly: { type: Boolean, required: true },
        InvitedIds: [{ type: String, required: false }],
        AdminIds: [{ type: String, required: false }],
        StreamURL: [{ type: String, required: false }],
    },
    Prizes: [
        {
            position: { type: Number, required: true },
            amount: { type: Number, required: true },
        },
    ],
    Winners: [
        {
            nick: { type: String, required: true },
            userId: { type: String, required: true },
        },
    ],
});
exports.Tournament = mongoose_1.default.model("Tournament", TournamentSchema);
