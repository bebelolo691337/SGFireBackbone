"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Register = Register;
exports.GenerateInviteId = GenerateInviteId;
exports.GeneratePrizepoolId = GeneratePrizepoolId;
function Register(req, res, next) {
    res.error = function (Err) {
        var Vars = [];
        for (var _i = 1; _i < arguments.length; _i++) {
            Vars[_i - 1] = arguments[_i];
        }
        if (this.statusCode === 200)
            this.status(Err._statusCode);
        this.json(Err.package.apply(Err, Vars));
    };
    next();
}
function GenerateInviteId() {
    var time = Date.now();
    var timeComponent = time % 10000000000;
    var randomComponent = Math.floor(Math.random() * 100000);
    return timeComponent * 100000 + randomComponent;
}
function GeneratePrizepoolId() {
    var min = Math.pow(10n, 18n);
    var max = Math.pow(10n, 19n) - 1n;
    var range = max - min + 1n;
    var random = BigInt(Math.floor(Math.random() * Number(range)));
    return min + random;
}
