import { useState, useEffect } from "react";
import { io } from "socket.io-client";
import ScoringPanel from "./ScoringPanel";


const API = "http://localhost:5000/api";

function MatchDashboard({ token, onLogout }) {
const [teamA, setTeamA] = useState("");
const [teamB, setTeamB] = useState("");
const [overs, setOvers] = useState("");
const [matchId, setMatchId] = useState("");
const [matchData, setMatchData] = useState(null);

//  NEW live score state
const [liveScore, setLiveScore] = useState(null);

//  NEW socket connection
useEffect(() => {
if (!matchId) return; // don't getconnect if no match


const socket = io("http://localhost:5000");

console.log("Connecting to socket...");

socket.emit("joinMatch", matchId);

socket.on("scoreUpdate", (data) => {
  console.log("LIVE SCORE:", data);
  setLiveScore(data);
});

return () => {
  socket.disconnect();
};


}, [matchId]);

// CREATE MATCH
const createMatch = async () => {
try {
const res = await fetch(`${API}/match/create`, {
method: "POST",
headers: {
"Content-Type": "application/json",
Authorization: `Bearer ${token}`,
},
body: JSON.stringify({
teamAName: teamA,
teamBName: teamB,
overs,
}),
});


  const data = await res.json();

  if (!res.ok) {
    alert(data.message);
    return;
  }

  setMatchId(data.matchId);
  alert("Match Created");
} catch (err) {
  alert("Server error");
}


};

// FETCH MATCH
const fetchMatch = async () => {
try {
const res = await fetch(`${API}/match/${matchId}`);
const data = await res.json();


  if (!res.ok) {
    alert(data.message);
    return;
  }

  setMatchData(data);
} catch (err) {
  alert("Error fetching match");
}


};



return ( <div> <h1>Create Match</h1>

<input
  placeholder="Enter Match ID"
  value={matchId}
  onChange={(e) => setMatchId(e.target.value)}
/>


  <input
    placeholder="Team A"
    value={teamA}
    onChange={(e) => setTeamA(e.target.value)}
  />

  <input
    placeholder="Team B"
    value={teamB}
    onChange={(e) => setTeamB(e.target.value)}
  />

  <input
    type="number"
    placeholder="Overs"
    value={overs}
    onChange={(e) => setOvers(e.target.value)}
  />

  <button onClick={createMatch}>
    Create Match
  </button>

  {matchId && (
    <>
      <h3>Match ID: {matchId}</h3>

      <button onClick={fetchMatch}>
        Fetch Match
      </button>
    </>
  )}

  {matchData && (
    <div>
      <pre>{JSON.stringify(matchData, null, 2)}</pre>
    </div>
  )}

  {/*  NEW: LIVE SCORE UI */}
  {liveScore && (
    <div style={{ marginTop: "20px", border: "1px solid white", padding: "10px" }}>
      <h3>Live Score</h3>
      <p>Runs: {liveScore.totalRuns}</p>
      <p>Wickets: {liveScore.wickets}</p>
      <p>
        Over: {liveScore.over}.{liveScore.ball}
      </p>
    </div>
  )}

  {matchId && (
  <ScoringPanel matchId={matchId} />
)}

  <button onClick={onLogout}>
    Logout
  </button>
</div>


);
}

export default MatchDashboard;
