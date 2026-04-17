const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authmiddleware");
const { createMatch, getMatchById, Start_Innings } = require("../Controllers/matchcontroller");
const {singleball} = require("../Controllers/matchcontroller");

router.post("/create", authMiddleware, createMatch);
router.get("/:id", getMatchById);

//start innings route 
router.post("/start-innings", authMiddleware, Start_Innings);
//save ball 
router.post("/ball",singleball);
module.exports = router;
