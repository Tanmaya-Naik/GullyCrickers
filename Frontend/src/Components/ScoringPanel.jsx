import { useState } from "react";

const API = "http://localhost:5000/api/match";

function ScoringPanel({matchId,token}){
    
    const [striker,setStriker] = useState("");
    const [nonStriker,setnonStriker] = useState("");
    const [bowler,setBowler] = useState("");

    //function to start the innnings
    const start_innings = async()=>{
        try{
            console.log("TOKEN:", token);
            const res = await fetch(`${API}/start-innings`,{
                method:"POST",
                headers:{
                    "Content-Type":"application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({
                    matchId,
                    striker,
                    nonStriker,
                    bowler
                })
            });

            const data = await res.json();

            if(!res.ok){
                throw new Error(data.message || "Something went wrong");
            }

            alert(data.message);

        }
        catch(error){
            console.log(error);
            alert(error.message);

        }
    }

    return(
        <div style={{ marginTop: "20px" }}>
            <h1>START INNINGS</h1>
            <input placeholder="Striker" value={striker} onChange={(e)=>setStriker(e.target.value)}/>
            <input placeholder="nonStriker" value={nonStriker} onChange={(e)=>setnonStriker(e.target.value)}/>
            <input placeholder="bowler" value={bowler} onChange={(e)=>setBowler(e.target.value)}/>

            <button onClick={start_innings}>Start Innings</button>
        </div>
    );

}

export default ScoringPanel;