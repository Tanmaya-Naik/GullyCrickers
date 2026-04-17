import { useState } from "react";


import Auth from "./Components/Auth";
import MatchDashboard from "./Components/MatchDashboard";
import "./App.css";

function App(){
  const [token, setToken] = useState(localStorage.getItem("token"));


  const handleLogin = (newToken) =>{
    localStorage.setItem("token",newToken);
    setToken(newToken);
  }

  const handleLogout = () =>{
    localStorage.removeItem("token");
    setToken(null);
  }
  return (
    <>
    <div className="container">

      {token ? (<MatchDashboard onLogout={handleLogout} token={token} /> ) : (
        <Auth onLogin={handleLogin} />
      )}

    </div>
    </>
  )
}
export default App;