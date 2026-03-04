"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.E_MissingHeaders = exports.E_ValidationGeneric = exports.E_Lockdown = exports.E_ServerError = exports.E_NotFound = exports.ApiError = void 0;
var ApiError = /** @class */ (function () {
    function ApiError(status, details) {
        this._statusCode = status;
        this.details = details;
    }
    ApiError.prototype.package = function () {
        var Vars = [];
        for (var _i = 0; _i < arguments.length; _i++) {
            Vars[_i] = arguments[_i];
        }
        return {
            errorCode: this.details,
            vars: Vars,
        };
    };
    return ApiError;
}());
exports.ApiError = ApiError;
exports.E_NotFound = new ApiError(404, "Oops, this route wasn't found!");
exports.E_ServerError = new ApiError(500, "An internal server error occurred.");
exports.E_Lockdown = new ApiError(403, "This resource is locked. Come back later.");
exports.E_ValidationGeneric = new ApiError(400, "Validation failed.");
exports.E_MissingHeaders = new ApiError(400, "A required header is missing.");
