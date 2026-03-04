"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var express_1 = require("express");
var Service_1 = require("../Modules/Service");
var App = (0, express_1.Router)();
App.use((0, Service_1.ForService)(Service_1.ServiceType.Public));
App.get("/", function (_, res) { return res.send("Tournament-SDK | Made by synexmz7"); });
App.post("/", function (_, res) { return res.send("Tournament-SDK | Made by synexmz7"); });
exports.default = {
    App: App,
    DefaultAPI: "/",
};
