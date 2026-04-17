const mongoose = require("mongoose");
const Match = require("../Models/match");
const Innings=require("../Models/innings");
const Ball = require("../Models/singleball");
const {getIo} = require("../socket");

// Create Match
const createMatch = async (req, res) => {
  try {
    const { teamAName, teamBName, overs } = req.body;

    if (!teamAName || !teamBName || !overs) {
      return res.status(400).json({ message: "All fields are required" });
    }

    if (teamAName === teamBName) {
      return res.status(400).json({ message: "Teams cannot be the same" });
    }

    if (overs <= 0 || overs > 50) {
      return res.status(400).json({ message: "Overs must be between 1 and 50" });
    }

    const match = await Match.create({
      hostId: req.user.id,
      teamAName,
      teamBName,
      overs
    });

    res.status(201).json({
      message: "Match created successfully",
      matchId: match._id
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};


// Get Match by ID
const getMatchById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid match ID format" });
    }

    const match = await Match.findById(id);

    if (!match) {
      return res.status(404).json({ message: "Match not found" });
    }

    res.status(200).json(match);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};  

//START INNINGSS
const Start_Innings = async(req,res)=> {
  try{
    const {matchId,striker,nonStriker,bowler} = req.body;

    if (!matchId || !striker || !nonStriker || !bowler) { 
      return res.status(400).json(
        { message: "All fields are required" }); 
      }


         if (striker === nonStriker) { 
          return res.status(400).json({ message: "Striker and non-striker cannot be same" }); 
        }


           if (!mongoose.Types.ObjectId.isValid(matchId)) {
             return res.status(400).json({ message: "Invalid matchId format" });
             }

    

    const match = await Match.findById(matchId);

    if(!match){
      return res.status(401).json({message:"Match not found"})
    }

    if(match.status != "live"){
      return res.status(400).json({message:"Match is already finished"})
    }

    const existing = await Innings.find({matchId});
    
    if(existing.length >=2){
      return res.status(400).json({
        message:"Match has already 2 innings"
      })
    }

    let innings = existing.length === 0 ? 1 : 2;


    const newInnings = await Innings.create({
     matchId,
    innings,
    striker,
    nonStriker,
    bowler,
    totalRuns : 0,
    totalWickets : 0,
    currentOver : 0,
    ballInOver : 0,
    status:"live"
    });

    return res.status(201).json({
      message:`Innings ${innings} has started`,
      data:newInnings
    })

  }
  catch(error){
    console.log(error);
    res.status(500).json({
      message:"Sever error"
    })

  }
}

//ALL THE BALL AND RUN LOGIC
const singleball = async(req,res)=>{
  try{

    const {matchid} = req.body;

    if(!mongoose.Types.ObjectId.isValid(matchid)){
      return res.status(401).json({
        message: "Id format is not matching"
      })
    }

    const match = await Match.findById(matchid)

    if(!match){
      return res.status(401).json({
        message:"Match not found"
      })
    }

    if(match.status != "live"){
      return res.status(400).json({
        message: "Match is already ended"
      })
    }

    const curr_Inning = await Innings.findOne({
      matchId:matchid,
      status: "live"
    });

    if(!curr_Inning){
      return res.status(400).json({
        message:"Innings not found"
      })
    }
    if (curr_Inning.status === "completed") { 
       return res.status(400).json({
        message: "Innings already completed"
      });
    }

let striker = curr_Inning.striker;
let non_striker = curr_Inning.nonStriker;
let bowler = curr_Inning.bowler;

let total_run = curr_Inning.totalRuns;
let currentOver = curr_Inning.currentOver;
let ballInOver = curr_Inning.ballInOver;

let { runs, extras, wicket, newBatsman } = req.body;

let batruns = runs;
let extraRuns = 0;
let isValidBall = true;

// extras logic
if (extras === "wide" || extras === "noball") {
extraRuns = 1;
isValidBall = false;
}


// total runs update
total_run += (batruns + extraRuns);

// increment ball only if valid
if (isValidBall) {
ballInOver += 1;
}

// store old striker BEFORE changes

let oldStriker = striker;
let oldnon_stiker = non_striker;

let isWicket = false;
let playerout=null;
let wicketType=null;
let totalWickets = curr_Inning.totalWickets;


if(wicket && wicket.isWicket == true){
  isWicket = true;
  playerout=oldStriker;
  wicketType = wicket.type;

  totalWickets+=1;

  striker=newBatsman;

}
console.log("BEFORE:", curr_Inning.striker, curr_Inning.nonStriker);
console.log("RUNS:", runs);
// strike rotation 
if (!isWicket && batruns % 2 === 1) {
let temp = striker;
striker = non_striker;
non_striker = temp;
}

// over completion
if (ballInOver === 6) {
let temp = striker;
striker = non_striker;
non_striker = temp;

ballInOver = 0;
currentOver += 1;
}


console.log("AFTER:", striker, non_striker);

//now ball creation part

const newball = await Ball.create({
  matchId:matchid,
  innings:curr_Inning.innings,
  overNumber:currentOver,
  ballNumber:ballInOver,
  bowler:bowler,
  striker:oldStriker,
  nonStriker:oldnon_stiker,

  //add run of current
  runs:{
    bat:batruns,
    extras:extraRuns,
    total:batruns+extraRuns,
    extraType:extras
  },

  //crete the wicket 
wicket: {
  isWicket: isWicket,
  playerOut: playerout,
  type: wicketType
},


  isValidBall:isValidBall,
  

  timestamp:new Date()
});
 

//now save this in the inningss

curr_Inning.totalRuns = total_run;
curr_Inning.currentOver = currentOver;
curr_Inning.ballInOver = ballInOver;
curr_Inning.striker = striker;
curr_Inning.nonStriker = non_striker;
curr_Inning.totalWickets = totalWickets;



//CHECK IF FIRST INNINGS IS OVER AND START 2ND INNING

let totalOvers = match.overs;
//first innings over
if (currentOver >= totalOvers || totalWickets === 10) {

if (curr_Inning.innings === 1) {


// mark first innings complete
curr_Inning.status = "completed"; //after marking complete save in db
await curr_Inning.save();

// set target
match.target = curr_Inning.totalRuns + 1;
await match.save();

return res.status(200).json({
  message: "Innings completed. Start 2nd innings",
  target: match.target
});

}
}

//save normally
await curr_Inning.save();

//emit after everything is ok
const io = getIo();

io.to(matchid).emit("scoreUpdate",{
  totalRuns:curr_Inning.totalRuns,
  wickets:curr_Inning.totalWickets,
  over:curr_Inning.currentOver,
  ball:curr_Inning.ballInOver
});

// second innings complete → match over
if (curr_Inning.innings === 2 && total_run >= match.target ) {


   curr_Inning.status = "completed";   //first do this then update in the db
   await curr_Inning.save();


  match.status = "completed";  //then do tis
  await match.save();
 

  return res.status(201).json({
    message:"Match completed",
    data:newball
  });
}


 //after updating everything just save this innings data in database
// await curr_Inning.save();

//send response to the 
return res.status(201).json({
  message: "Ball recorded successfully",
  data: newball
});

  }

  catch(error){
    console.log(error);
    return res.status(500).json({
      message:"Server error"
    })

}
}

module.exports = { createMatch, getMatchById, Start_Innings, singleball };



// // get new players for 2nd innings
// let { newStriker, newNonStriker, newBowler } = req.body;

// if (!newStriker || !newNonStriker || !newBowler) {
//   return res.status(400).json({
//     message: "2nd innings players required"
//   });
// }

// // create second innings
// await Innings.create({
//   matchId: matchid,
//   innings: 2,
//   striker: newStriker,
//   nonStriker: newNonStriker,
//   bowler: newBowler,
//   totalRuns: 0,
//   totalWickets: 0,
//   currentOver: 0,
//   ballInOver: 0
// });
// }
