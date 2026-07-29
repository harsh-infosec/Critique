// import { useState } from "react";
// import "./App.css";
// import Loading from "./components/Loading";
// import RoastCard from "./components/RoastCard";

// function App() {
//   const [player, setPlayer] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [roast, setRoast] = useState("");

//   const roastPlayer = async () => {
//     if (!player) {
//       alert("Please select a player.");
//       return;
//     }
    
//     setLoading(true);
    
//     setRoast("");

//     try {
//       //  URL according to backend
//       const res = await fetch("http://localhost:3000/roastplayer", {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({    
//           category: player,
//         }),
//       });

//       const data = await res.json();

      

//       //  my backend returns { critique: "..." }
//       setRoast(data.critique);
//     } catch (err) {
//       console.error(err);
//       setRoast("Something went wrong.");
//     } finally {
      
//       setLoading(false);
      
//     }
//   };

//   return (
//     <div className="app">
//       <h1>🔥Critique🔥</h1>

//       <p className="tagline">Your favourite player is trash.</p>

//       <div className="card">
//         <select
//           value={player}
//           onChange={(e) => setPlayer(e.target.value)}
//         >
//           <option value="">Select Player</option>
//           <option value="Ronaldo">Ronaldo</option>
//           <option value="Messi">Messi</option>
//           <option value="Neymar">Neymar</option>
//           <option value="Mbappe">Mbappe</option>
//           <option value="Haaland">Haaland</option>
//         </select>

//         <button onClick={roastPlayer}>🔥 Roast Me</button>
//       </div>

//       {loading && <Loading />}

//       {!loading && roast && <RoastCard roast={roast} />}
//     </div>
//   );
// }

// export default App;
import { useState } from "react";
import "./App.css";
import Loading from "./components/Loading";
import RoastCard from "./components/RoastCard";

function App() {
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(false);
  const [roast, setRoast] = useState("");

  // Avatar URL derived from username (no need for state/useEffect)
  const avatar = username.trim()
    ? `https://github.com/${username}.png`
    : "";

  const roastProfile = async () => {
    if (!username.trim()) {
      alert("Enter GitHub Username");
      return;
    }

    setLoading(true);
    setRoast("");

    try {
      const res = await fetch("http://localhost:3000/githubRoast", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: username.trim(),
        }),
      });

      const data = await res.json();

      // Change according to your backend response
      setRoast(data.roast || data.critique);
    } catch (err) {
      console.error(err);
      setRoast("Something went wrong.");
    } finally {
      setTimeout(() => {
        setLoading(false);
      }, 2500);
    }
  };

  return (
    <div className="container">
      <h1>🔥 Critique</h1>

      <p className="tagline">
        AI-powered GitHub Roast Engine
      </p>

      <div className="card">
        <input
          type="text"
          placeholder="Enter GitHub Username..."
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />

        {username.trim() && (
          <div className="preview">
            <img
              src={avatar}
              alt="GitHub Avatar"
              onError={(e) => {
                e.target.style.display = "none";
              }}
            />

            <h3>{username}</h3>
          </div>
        )}

        <button onClick={roastProfile}>
          🔥 Roast Profile
        </button>
      </div>

      {loading && <Loading />}

      {!loading && roast && (
        <RoastCard roast={roast} />
      )}
    </div>
  );
}

export default App;