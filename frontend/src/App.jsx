import { useState } from "react";
import "./App.css";
import Loading from "./components/Loading";
import RoastCard from "./components/RoastCard";

function App() {
  const [player, setPlayer] = useState("");
  const [loading, setLoading] = useState(false);
  const [roast, setRoast] = useState("");

  const roastPlayer = async () => {
    if (!player) {
      alert("Please select a player.");
      return;
    }
    
    setLoading(true);
    
    setRoast("");

    try {
      //  URL according to backend
      const res = await fetch("http://localhost:3000/roastplayer", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({    
          category: player,
        }),
      });

      const data = await res.json();

      await new Promise(resolve => setTimeout(resolve, 3000));

      //  my backend returns { critique: "..." }
      setRoast(data.critique);
    } catch (err) {
      console.error(err);
      setRoast("Something went wrong.");
    } finally {
      
      setLoading(false);
      
    }
  };

  return (
    <div className="app">
      <h1>🔥Critique🔥</h1>

      <p className="tagline">Your favourite player is trash.</p>

      <div className="card">
        <select
          value={player}
          onChange={(e) => setPlayer(e.target.value)}
        >
          <option value="">Select Player</option>
          <option value="Ronaldo">Ronaldo</option>
          <option value="Messi">Messi</option>
          <option value="Neymar">Neymar</option>
          <option value="Mbappe">Mbappe</option>
          <option value="Haaland">Haaland</option>
        </select>

        <button onClick={roastPlayer}>🔥 Roast Me</button>
      </div>

      {loading && <Loading />}

      {!loading && roast && <RoastCard roast={roast} />}
    </div>
  );
}

export default App;