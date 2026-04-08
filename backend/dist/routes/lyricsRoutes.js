"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const lyricsController_1 = require("../controllers/lyricsController");
const router = (0, express_1.Router)();
router.get('/get', lyricsController_1.getLyrics);
exports.default = router;
//# sourceMappingURL=lyricsRoutes.js.map