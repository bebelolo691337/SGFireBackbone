// bin/index.js (no topo)
try {
  // Railway/produção já injeta env vars; dotenv só é necessário local
  if (process.env.NODE_ENV !== "production") {
    require("dotenv").config();
  }
} catch (e) {
  // se dotenv não existir no deploy, não crasha
}
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var dotenv_1 = require("dotenv");
var path_1 = require("path");
(0, dotenv_1.config)({ path: path_1.default.join(__dirname, "../.env") });
require("./Handlers/Server");
