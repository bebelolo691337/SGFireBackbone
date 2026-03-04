"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.toGradient = toGradient;
exports.msg = msg;
exports.err = err;
exports.warn = warn;
exports.dbg = dbg;
var colorette_1 = require("colorette");
var Constants_1 = require("./Constants");
var ANSI_RESET = "\x1b[0m";
var SUPERSCRIPT_MAP = {
    a: "ᵃ",
    b: "ᵇ",
    c: "ᶜ",
    d: "ᵈ",
    e: "ᵉ",
    f: "ᶠ",
    g: "ᵍ",
    h: "ʰ",
    i: "ⁱ",
    j: "ʲ",
    k: "ᵏ",
    l: "ˡ",
    m: "ᵐ",
    n: "ⁿ",
    o: "ᵒ",
    p: "ᵖ",
    q: "ᑫ",
    r: "ʳ",
    s: "ˢ",
    t: "ᵗ",
    u: "ᵘ",
    v: "ᵛ",
    w: "ʷ",
    x: "ˣ",
    y: "ʸ",
    z: "ᶻ",
    A: "ᴬ",
    B: "ᴮ",
    C: "ᶜ",
    D: "ᴰ",
    E: "ᴱ",
    F: "ᶠ",
    G: "ᴳ",
    H: "ᴴ",
    I: "ᴵ",
    J: "ᴶ",
    K: "ᴷ",
    L: "ᴸ",
    M: "ᴹ",
    N: "ᴺ",
    O: "ᴼ",
    P: "ᴾ",
    Q: "Q",
    R: "ᴿ",
    S: "ˢ",
    T: "ᵀ",
    U: "ᵁ",
    V: "ⱽ",
    W: "ᵂ",
    X: "ˣ",
    Y: "ʸ",
    Z: "ᶻ",
    0: "⁰",
    1: "¹",
    2: "²",
    3: "³",
    4: "⁴",
    5: "⁵",
    6: "⁶",
    7: "⁷",
    8: "⁸",
    9: "⁹",
};
function hexToAnsi(Hex) {
    var R = parseInt(Hex.substring(0, 2), 16);
    var G = parseInt(Hex.substring(2, 4), 16);
    var B = parseInt(Hex.substring(4, 6), 16);
    return "\u001B[38;2;".concat(R, ";").concat(G, ";").concat(B, "m");
}
function hexToRgb(Hex) {
    var Int = parseInt(Hex.replace(/^#/, ""), 16);
    return {
        R: (Int >> 16) & 255,
        G: (Int >> 8) & 255,
        B: Int & 255,
    };
}
function toSuperscript(Input) {
    return Input.split("")
        .map(function (Char) { var _a; return (_a = SUPERSCRIPT_MAP[Char]) !== null && _a !== void 0 ? _a : Char; })
        .join("");
}
function parseColorTags(Input) {
    Input = Input.replace(/<sup><#([a-fA-F0-9]{6})>(.*?)<\/sup><\/color>/g, function (_, Hex, Text) {
        var Ansi = hexToAnsi(Hex);
        var Superscript = toSuperscript(Text);
        return "".concat(Ansi).concat(Superscript).concat(ANSI_RESET);
    });
    Input = Input.replace(/<#([a-fA-F0-9]{6})>(.*?)<\/color>/g, function (_, Hex, Text) {
        var Ansi = hexToAnsi(Hex);
        return "".concat(Ansi).concat(Text).concat(ANSI_RESET);
    });
    return Input;
}
function getTimestamp() {
    return (0, colorette_1.gray)(new Date().toISOString());
}
function formatPrefix(Label, ColorFn) {
    return "[".concat(ColorFn(Label), "]");
}
function toGradient(Text, From, To) {
    var StartRgb = hexToRgb(From);
    var EndRgb = hexToRgb(To);
    return (Text.split("")
        .map(function (Char, Index) {
        var Ratio = Index / Math.max(Text.length - 1, 1);
        var R = Math.round(StartRgb.R + Ratio * (EndRgb.R - StartRgb.R));
        var G = Math.round(StartRgb.G + Ratio * (EndRgb.G - StartRgb.G));
        var B = Math.round(StartRgb.B + Ratio * (EndRgb.B - StartRgb.B));
        return "\u001B[38;2;".concat(R, ";").concat(G, ";").concat(B, "m").concat(Char);
    })
        .join("") + ANSI_RESET);
}
function log(Content, Prefix, ColorFn) {
    var Parsed = parseColorTags(Content);
    console.log("".concat(getTimestamp(), " ").concat(formatPrefix(Prefix, ColorFn), " ").concat(Parsed));
}
function msg(Content, Prefix) {
    if (Prefix === void 0) { Prefix = Constants_1.PROJECT_NAME; }
    log(Content, Prefix, colorette_1.green);
}
function err(Content, Prefix) {
    if (Prefix === void 0) { Prefix = Constants_1.PROJECT_NAME; }
    log(Content, "ERROR | ".concat(Prefix), colorette_1.red);
}
function warn(Content, Prefix) {
    if (Prefix === void 0) { Prefix = Constants_1.PROJECT_NAME; }
    log(Content, "WARNING | ".concat(Prefix), colorette_1.yellow);
}
function dbg(Content, Prefix) {
    if (Prefix === void 0) { Prefix = Constants_1.PROJECT_NAME; }
    if (!Constants_1.IS_DEBUG)
        return;
    log(Content, "DEBUG | ".concat(Prefix), colorette_1.magenta);
}
