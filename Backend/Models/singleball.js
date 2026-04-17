const mongoose = require("mongoose");

const ballSchema = new mongoose.Schema({

matchId: {
type: mongoose.Schema.Types.ObjectId,
ref: 'Match',
required: true
},

innings: {
type: Number,
enum: [1, 2],
required: true
},

overNumber: {
type: Number,
required: true
},

ballNumber: {
type: Number,
required: true
},

bowler: {
type: mongoose.Schema.Types.ObjectId,
ref: 'Player'
},

striker: {
type: mongoose.Schema.Types.ObjectId,
ref: 'Player'
},

nonStriker: {
type: mongoose.Schema.Types.ObjectId,
ref: 'Player'
},

runs: {
bat: { type: Number, default: 0 },
extras: { type: Number, default: 0 },
total: { type: Number, default: 0 },
extraType: {
type: String,
enum: ['wide', 'noball', 'bye', 'legbye', 'penalty'],
default: null
}
},

wicket: {
isWicket: {
type: Boolean,
default: false
},

playerOut: { 
  type: mongoose.Schema.Types.ObjectId,
  ref: 'Player'
},

type: { 
  type: String, 
  enum: ['caught', 'bowled', 'lbw', 'runout', 'stumped', 'others'] 
},

fielder: { 
  type: mongoose.Schema.Types.ObjectId, 
  ref: 'Player' 
} 


},

isValidBall: {
type: Boolean,
default: true
},

timestamp: {
type: Date,
default: Date.now
}

});

module.exports = mongoose.model("Ball", ballSchema);

