import { useState } from "react";
import "./App.css";

const API = import.meta.env.VITE_API_URL || "http://localhost:3000";
const STYLES = [
  { value: "savage", label: "Savage", icon: "🔥", desc: "No mercy. Just comedy." },
  { value: "friendly", label: "Friendly", icon: "😎", desc: "A little playful fire." },
  { value: "professional", label: "Reviewer", icon: "🧐", desc: "Feedback with a punch." },
  { value: "recruiter", label: "Recruiter", icon: "🧑‍💼", desc: "Hiring-manager energy." },
  { value: "honest", label: "Honest", icon: "💀", desc: "The truth, served hot." }
];

async function request(path, body) {
  const response = await fetch(`${API}${path}`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body)
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "Something went wrong. Please try again.");
  return data;
}
function number(value = 0) { return new Intl.NumberFormat("en-US", { notation: value > 9999 ? "compact" : "standard", maximumFractionDigits: 1 }).format(value); }
function date(value) { return new Date(value).toLocaleDateString("en-US", { month: "short", year: "numeric" }); }

function ProfileMini({ profile, compact = false }) {
  if (!profile) return null;
  return <div className={`profile-mini ${compact ? "compact" : ""}`}>
    <img src={profile.avatar} alt={`${profile.username} avatar`} />
    <div className="profile-identity"><strong>{profile.name}</strong><span>@{profile.username}</span></div>
    <a className="external-link" href={profile.htmlUrl} target="_blank" rel="noreferrer">↗</a>
  </div>;
}
function Stat({ label, value, icon }) {
  return <div className="stat"><span className="stat-icon">{icon}</span><div><strong>{number(value)}</strong><small>{label}</small></div></div>;
}
function ProfileStats({ profile }) {
  return <div className="stats-grid">
    <Stat icon="★" label="Stars earned" value={profile.stars} />
    <Stat icon="⑂" label="Forks" value={profile.forks} />
    <Stat icon="▤" label="Public repos" value={profile.publicRepos} />
    <Stat icon="◎" label="Followers" value={profile.followers} />
  </div>;
}
function ScoreBars({ scores }) {
  const labels = { profile: "Profile polish", portfolio: "Portfolio", popularity: "Popularity", consistency: "Consistency" };
  return <div className="score-list">{Object.entries(labels).map(([key, label]) => <div className="score-row" key={key}>
    <div className="score-label"><span>{label}</span><b>{scores?.[key] ?? "—"}</b></div>
    <div className="score-track"><span style={{ width: `${scores?.[key] || 0}%` }} /></div>
  </div>)}</div>;
}
function RoastResult({ profile, result, onReset }) {
  const copy = async () => {
    const text = `${result.headline}\n\n${(result.roast || []).join("\n")}\n\nVerdict: ${result.verdict}`;
    try { await navigator.clipboard.writeText(text); alert("Roast copied to clipboard."); }
    catch { alert("Clipboard access isn't available in this browser."); }
  };
  return <section className="results-section">
    <div className="result-top"><div><span className="eyebrow">THE DAMAGE REPORT</span><h2>Your profile has been <em>cooked.</em></h2></div><button className="ghost-button" onClick={onReset}>← New roast</button></div>
    <div className="result-layout">
      <div className="result-main panel">
        <ProfileMini profile={profile} />
        <div className="result-headline">{result.headline}</div>
        <div className="roast-lines">{(result.roast || []).map((line, i) => <p key={i}><span>{String(i + 1).padStart(2, "0")}</span>{line}</p>)}</div>
        {result.verdict && <div className="verdict"><span>FINAL VERDICT</span><strong>{result.verdict}</strong></div>}
        <button className="copy-button" onClick={copy}>▣ Copy roast</button>
      </div>
      <div className="side-stack">
        <div className="panel"><div className="panel-heading"><span className="eyebrow">THE SCORECARD</span><span className="muted">AI estimate</span></div><ScoreBars scores={result.scores} /></div>
        <div className="panel"><span className="eyebrow">ACTUAL WINS</span><ul className="insight-list good">{(result.strengths || []).map((x, i) => <li key={i}>{x}</li>)}</ul></div>
        <div className="panel"><span className="eyebrow">ROOM FOR GROWTH</span><ul className="insight-list">{(result.improvements || []).map((x, i) => <li key={i}>{x}</li>)}</ul></div>
      </div>
    </div>
    <div className="panel profile-data"><div className="panel-heading"><span className="eyebrow">GITHUB SNAPSHOT</span><span className="muted">Joined {date(profile.createdAt)}</span></div><ProfileStats profile={profile} />
      <div className="repo-heading">TOP REPOSITORIES</div>
      <div className="repo-list">{profile.topRepos?.length ? profile.topRepos.slice(0, 5).map(repo => <a href={repo.url} target="_blank" rel="noreferrer" className="repo-row" key={repo.name}><span className="repo-name">{repo.name}<small>{repo.description || "No description provided. Bold choice."}</small></span><span className="repo-meta">★ {number(repo.stars)} <i>{repo.language || "Other"}</i></span></a>) : <p className="muted">No public repositories found.</p>}</div>
      <div className="language-row"><span className="repo-heading">LANGUAGES</span><div className="language-chips">{profile.languages?.length ? profile.languages.slice(0, 6).map(l => <span key={l.name}>{l.name} <b>{l.count}</b></span>) : <span>No language data yet</span>}</div></div>
    </div>
  </section>;
}
function CompareResult({ data, onReset }) {
  const { profileA, profileB, result } = data;
  const copy = async () => {
    const content = `${result.headline}\nWinner: ${result.winner}\n${result.winnerReason}\n\n@${profileA.username}: ${(result.roastA || []).join(" ")}\n@${profileB.username}: ${(result.roastB || []).join(" ")}\n${result.closing}`;
    try { await navigator.clipboard.writeText(content); alert("Comparison copied."); } catch { alert("Clipboard access isn't available."); }
  };
  return <section className="results-section">
    <div className="result-top"><div><span className="eyebrow">THE DEVELOPER SHOWDOWN</span><h2>One repo to <em>rule them all.</em></h2></div><button className="ghost-button" onClick={onReset}>← New matchup</button></div>
    <div className="panel matchup">
      <div className="matchup-title"><span className="eyebrow">HEAD-TO-HEAD</span><h3>{result.headline}</h3></div>
      <div className="versus-grid"><div className="versus-person"><ProfileMini profile={profileA} compact /><div className="big-stat">{number(profileA.stars)} <small>stars</small></div><div className="versus-roast">{(result.roastA || []).map((x, i) => <p key={i}>{x}</p>)}</div><div className="strength">✦ {result.strengthA}</div></div>
        <div className="vs-mark">VS</div>
        <div className="versus-person"><ProfileMini profile={profileB} compact /><div className="big-stat">{number(profileB.stars)} <small>stars</small></div><div className="versus-roast">{(result.roastB || []).map((x, i) => <p key={i}>{x}</p>)}</div><div className="strength">✦ {result.strengthB}</div></div>
      </div>
      <div className="winner-banner"><span>🏆 THE VERDICT</span><strong>{result.winner === "Draw" ? "It's a draw." : `@${result.winner} takes the crown.`}</strong><p>{result.winnerReason}</p></div>
      <div className="category-grid">{(result.categories || []).map((c, i) => <div className="category-card" key={i}><span>{c.name}</span><strong>{c.winner}</strong><small>{c.reason}</small></div>)}</div>
      <p className="closing-line">{result.closing}</p>
      <button className="copy-button" onClick={copy}>▣ Copy showdown</button>
    </div>
    <div className="compare-stats"><div className="panel"><ProfileMini profile={profileA} compact /><ProfileStats profile={profileA} /></div><div className="panel"><ProfileMini profile={profileB} compact /><ProfileStats profile={profileB} /></div></div>
    <p className="disclaimer">Scores and category winners are AI-generated editorial judgments based on public profile data, not objective measures of developer ability.</p>
  </section>;
}

function TerminalBackdrop() {
  return <div className="terminal-backdrop" aria-hidden="true">
    <div className="terminal-window terminal-main">
      <div className="terminal-bar"><span/><span/><span/><small>critique — zsh</small></div>
      <div className="terminal-body"><p><b>~/github</b> <i>$</i> git roast --username=octocat</p><p className="terminal-green">✳ Fetching public GitHub profile...</p><p className="terminal-purple">↳  repositories found:  24</p><p className="terminal-green">✳ Roast engine ready<span className="terminal-cursor">▋</span></p></div>
    </div>
    <div className="terminal-window terminal-side">
      <div className="terminal-bar"><span/><span/><span/><small>profile.json</small></div>
      <div className="terminal-body code-lines"><p><i>const</i> profile = {'{'}</p><p>  repos: <b>24</b>,</p><p>  stars: <b>1.2k</b>,</p><p>  energy: <em>"questionable"</em></p><p>{'}'}</p></div>
    </div>
    <div className="terminal-window terminal-float">
      <div className="terminal-bar"><span/><span/><span/><small>analysis.log</small></div>
      <div className="terminal-body"><p className="terminal-purple">01 / ANALYZE</p><p>02 / ROAST</p><p>03 / IMPROVE</p><div className="mini-progress"><span/></div></div>
    </div>
    <div className="ambient-orb orb-one"/><div className="ambient-orb orb-two"/>
  </div>;
}

function App() {
  const [mode, setMode] = useState("roast");
  const [username, setUsername] = useState("");
  const [usernameA, setUsernameA] = useState("");
  const [usernameB, setUsernameB] = useState("");
  const [style, setStyle] = useState("savage");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [roastData, setRoastData] = useState(null);
  const [compareData, setCompareData] = useState(null);
  const [stage, setStage] = useState(0);
  const stages = ["Fetching public GitHub data…", "Inspecting repositories & languages…", "Finding the weak spots…", "Writing the punchlines…"];

  const submit = async (event) => {
    event.preventDefault();
    setError(""); setRoastData(null); setCompareData(null); setLoading(true); setStage(0);
    const interval = window.setInterval(() => setStage(s => (s + 1) % stages.length), 1450);
    try {
      if (mode === "roast") {
        const data = await request("/githubRoast", { username: username.trim(), style });
        setRoastData(data);
      } else {
        const data = await request("/api/compare", { usernameA: usernameA.trim(), usernameB: usernameB.trim(), style });
        setCompareData(data);
      }
    } catch (err) { setError(err.message); }
    finally { window.clearInterval(interval); setLoading(false); }
  };
  const reset = () => { setRoastData(null); setCompareData(null); setError(""); };
  const activeResult = roastData || compareData;

  return <main className="app-shell">
    <nav className="topbar"><a href="#" className="brand"><span className="brand-mark">C.</span> critique<span className="brand-dot">_</span></a><div className="nav-right"><span className="live-dot" /> AI ROAST ENGINE <span className="version">V2.0</span></div></nav>
    <TerminalBackdrop />
    <section className="hero">
      <div className="hero-kicker"><span className="spark">✳</span> YOUR GITHUB PROFILE, UNFILTERED</div>
      <h1>Code speaks.<br/><em>We roast.</em></h1>
      <p className="hero-copy">A little AI, a lot of honesty. Put your GitHub profile under the microscope — or find out who wins the developer showdown.</p>
      <div className="hero-stats"><div><strong>01</strong><span>DROP A USERNAME</span></div><i /> <div><strong>02</strong><span>AI DOES ITS THING</span></div><i /> <div><strong>03</strong><span>TAKE THE HEAT</span></div></div>
    </section>

    {!activeResult && <section className="workspace panel">
      <div className="mode-tabs"><button className={mode === "roast" ? "active" : ""} onClick={() => { setMode("roast"); setError(""); }}>🔥 Roast a profile</button><button className={mode === "compare" ? "active" : ""} onClick={() => { setMode("compare"); setError(""); }}>⚔ Compare profiles</button></div>
      <form onSubmit={submit}>
        {mode === "roast" ? <div className="field-block"><label htmlFor="username">THE VICTIM</label><div className="input-wrap"><span>@</span><input id="username" value={username} onChange={e => setUsername(e.target.value)} placeholder="octocat" autoComplete="off" required maxLength={39}/><span className="input-hint">github.com</span></div><small className="field-note">Enter any public GitHub username. Yes, even yours.</small></div>
          : <div className="compare-fields"><div className="field-block"><label htmlFor="user-a">FIGHTER ONE</label><div className="input-wrap"><span>@</span><input id="user-a" value={usernameA} onChange={e => setUsernameA(e.target.value)} placeholder="octocat" autoComplete="off" required maxLength={39}/></div></div><div className="versus-input">VS</div><div className="field-block"><label htmlFor="user-b">FIGHTER TWO</label><div className="input-wrap"><span>@</span><input id="user-b" value={usernameB} onChange={e => setUsernameB(e.target.value)} placeholder="torvalds" autoComplete="off" required maxLength={39}/></div></div></div>}
        <div className="field-block style-field"><label>CHOOSE YOUR DAMAGE LEVEL</label><div className="style-options">{STYLES.map(s => <button type="button" key={s.value} className={`style-option ${style === s.value ? "selected" : ""}`} onClick={() => setStyle(s.value)}><span>{s.icon}</span><strong>{s.label}</strong></button>)}</div><small className="field-note">{STYLES.find(s => s.value === style)?.desc}</small></div>
        {error && <div className="error-message">⚠ {error}</div>}
        <button className="submit-button" type="submit" disabled={loading}>{loading ? "THE KITCHEN IS OPEN…" : mode === "roast" ? "Roast this profile ↗" : "Start the showdown ↗"}</button>
      </form>
      <div className="privacy-note">↗ Uses public GitHub profile and repository data only.</div>
    </section>}

    {loading && <div className="loading-panel panel"><div className="loader-orbit"><span>🔥</span></div><div><span className="eyebrow">ANALYSIS IN PROGRESS</span><h3>{stages[stage]}</h3><p>Good comedy takes a little research.</p></div></div>}
    {roastData && !loading && <RoastResult profile={roastData.profile} result={roastData.result} onReset={reset}/>}
    {compareData && !loading && <CompareResult data={compareData} onReset={reset}/>}
    <footer><span className="footer-brand">C.</span><span>Built for the love of code and the pain of honesty.</span><span>NOT THAT DEEP. PROBABLY.</span></footer>
  </main>;
}
export default App;