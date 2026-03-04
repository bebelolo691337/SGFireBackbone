"use strict";
var _a, _b, _c, _d, _e, _f, _g, _h;
Object.defineProperty(exports, "__esModule", { value: true });
exports.IV = exports.KEY = exports.SERVICE_TYPE = exports.IS_DEBUG = exports.ENVIRONMENT = exports.PORT = exports.SHOW_PORT = exports.IS_HTTPS = exports.SERVER_URL = exports.BODY_SIZE_LIMIT = exports.PROJECT_NAME = void 0;
var Service_1 = require("./Service");
exports.PROJECT_NAME = (_a = process.env.PROJECT_NAME) !== null && _a !== void 0 ? _a : ""; // Default prefix for the logger module.
exports.BODY_SIZE_LIMIT = (_b = process.env.BODY_SIZE_LIMIT) !== null && _b !== void 0 ? _b : "10mb"; // Doesn't accept requests with body sizes larger than this value.
exports.SERVER_URL = (_c = process.env.SERVER_URL) !== null && _c !== void 0 ? _c : "localhost"; // The server's URL. Not used for a lot by default.
exports.IS_HTTPS = (_d = process.env.IS_HTTPS) !== null && _d !== void 0 ? _d : exports.SERVER_URL !== "localhost";
exports.SHOW_PORT = ((_e = process.env.SHOW_PORT) !== null && _e !== void 0 ? _e : "false") == "true";
exports.PORT = (_f = process.env.PORT) !== null && _f !== void 0 ? _f : 3000; // Port for the server to run on.
exports.ENVIRONMENT = (_g = process.env.ENVIRONMENT) !== null && _g !== void 0 ? _g : "develop";
exports.IS_DEBUG = exports.ENVIRONMENT.toLowerCase().includes("develop") || exports.ENVIRONMENT.toLowerCase().includes("stage"); // IS_DEBUG can be used to enable test endpoints, unsafe code and more.
exports.SERVICE_TYPE = Service_1.ServiceType[((_h = process.env.SERVICE_TYPE) !== null && _h !== void 0 ? _h : "ALL")];
exports.KEY = "K7mP9vR2nL4xW8qF6jT3yH5sB1dN0gE7";
exports.IV = "A9xM2vC8pL5kR3wQ";
