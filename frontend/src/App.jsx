import { useCallback, useEffect, useRef, useState } from 'react';
import './App.css';

const API = import.meta.env.VITE_API_URL || 'http://localhost:3000';
const TONES = [
  { value: 'savage', label: 'Savage', desc: 'No mercy. Still grounded in the facts.', icon: 'flame' },
  { value: 'friendly', label: 'Friendly', desc: 'A little teasing, plenty of good intent.', icon: 'smile' },
  { value: 'professional', label: 'Reviewer', desc: 'Direct technical feedback, no theatre.', icon: 'scan' },
  { value: 'recruiter', label: 'Recruiter', desc: 'The signals a hiring manager might notice.', icon: 'briefcase' },
  { value: 'honest', label: 'Honest', desc: 'A balanced read, strengths and gaps included.', icon: 'scale' },
];

function Icon({ name, size = 18 }) {
  const paths = {
    flame: <><path d="M8.5 21c4.2 0 7-2.8 7-6.5 0-2.3-1.1-4.1-3.3-6.2-.1 2-1.2 2.8-2.2 3.2C10 8.2 8.5 5.7 6 3c.3 4-3 6.4-3 11.2C3 18.1 5.2 21 8.5 21Z"/><path d="M9 21c-1.2-1.1-1.5-2.5-.7-4 .5-.9 1.3-1.6 2.1-2.4.1 1.4 1.3 2.1 1.3 3.5 0 1.2-.8 2.3-2.7 2.9Z"/></>,
    smile: <><circle cx="12" cy="12" r="9"/><path d="M8 14s1.4 2 4 2 4-2 4-2M9 9h.01M15 9h.01"/></>,
    scan: <><path d="M4 7V5a1 1 0 0 1 1-1h2M17 4h2a1 1 0 0 1 1 1v2M20 17v2a1 1 0 0 1-1 1h-2M7 20H5a1 1 0 0 1-1-1v-2"/><path d="M7 12h10M12 7v10"/></>,
    briefcase: <><rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18M10 12v2h4v-2"/></>,
    scale: <><path d="M12 3v18M5 6h14M7 6l-4 7h8L7 6ZM17 6l-4 7h8l-4-7ZM8 21h8"/></>,
    arrow: <><path d="M5 12h14M13 6l6 6-6 6"/></>,
    external: <><path d="M14 4h6v6M20 4l-9 9"/><path d="M18 13v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h6"/></>,
    check: <path d="m5 12 4 4L19 6"/>,
    copy: <><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/></>,
    download: <><path d="M12 3v12m-5-5 5 5 5-5M4 20h16"/></>,
    sun: <><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></>,
    moon: <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5 8.5 8.5 0 1 0 20.5 14.5Z"/>,
    x: <path d="m18 6-12 12M6 6l12 12"/>,
    github: <><path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 6v-3.9a3.4 3.4 0 0 0-.9-2.7c3-.3 6.1-1.5 6.1-6.7a5.2 5.2 0 0 0-1.4-3.6 4.8 4.8 0 0 0-.1-3.6S17.5 1.2 15 3a13 13 0 0 0-7 0C5.5 1.2 4.3 1.5 4.3 1.5a4.8 4.8 0 0 0-.1 3.6A5.2 5.2 0 0 0 2.8 8.7c0 5.2 3.1 6.4 6.1 6.7A3.4 3.4 0 0 0 8 18.1V22"/></>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name] || paths.scan}</svg>;
}

async function request(path, body, signal) {
  const response = await fetch(`${API}${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.error || (response.status === 429 ? 'GitHub is rate-limiting requests. Give it a moment, then try again.' : 'We could not complete that request. Please try again.'));
    error.status = response.status; throw error;
  }
  return data;
}
const fmt = (n = 0) => new Intl.NumberFormat('en-US', { notation: Number(n) > 9999 ? 'compact' : 'standard', maximumFractionDigits: 1 }).format(Number(n) || 0);
const age = (date) => date ? Math.max(0, (Date.now() - new Date(date).getTime()) / 31557600000).toFixed(1) : '—';

function Button({ children, variant = 'primary', className = '', ...props }) { return <button className={`button button-${variant} ${className}`} {...props}>{children}</button>; }
function Input({ label, value, onChange, id, error, preview, ...props }) {
  return <div className="field">
    <label htmlFor={id}>{label}</label>
    <div className={`input-shell ${error ? 'input-error' : ''}`}>
      {preview?.avatar ? <img className="input-avatar" src={preview.avatar} alt="" /> : <span className="at-sign">@</span>}
      <input id={id} value={value} onChange={onChange} autoComplete="off" spellCheck="false" {...props} />
      {preview?.status === 'checking' && <span className="input-status">Checking</span>}
      {preview?.status === 'found' && <span className="input-status status-found">Found</span>}
      {preview?.status === 'missing' && <span className="input-status status-missing">Not found</span>}
    </div>
    {error && <p className="field-error" role="alert">{error}</p>}
  </div>;
}
function Tabs({ value, onChange }) { return <div className="tabs" role="tablist" aria-label="Choose an action">
  <button role="tab" aria-selected={value === 'roast'} className={value === 'roast' ? 'tab active' : 'tab'} onClick={() => onChange('roast')}>Roast profile</button>
  <button role="tab" aria-selected={value === 'compare'} className={value === 'compare' ? 'tab active' : 'tab'} onClick={() => onChange('compare')}>Compare profiles</button>
</div>; }
function SegmentedControl({ value, onChange }) { return <fieldset className="tone-field"><legend>Choose a tone</legend><div className="tone-options" role="radiogroup" aria-label="Roast tone">
  {TONES.map((tone) => <button key={tone.value} type="button" role="radio" aria-checked={value === tone.value} tabIndex={value === tone.value ? 0 : -1} className={`tone-option ${value === tone.value ? 'selected' : ''}`} onClick={() => onChange(tone.value)} onKeyDown={(e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); const i = TONES.findIndex(t => t.value === value); onChange(TONES[(i + (e.key === 'ArrowRight' ? 1 : -1) + TONES.length) % TONES.length].value); } }}>
    <span className="tone-icon"><Icon name={tone.icon} size={16} /></span><span>{tone.label}</span>
  </button>)}
</div><p className="tone-description">{TONES.find(t => t.value === value)?.desc}</p></fieldset>; }
function StatTile({ label, value, note }) { return <div className="stat-tile"><span>{label}</span><strong>{value ?? '—'}</strong>{note && <small>{note}</small>}</div>; }
function StepList({ count, activeStep }) {
  const steps = ['Fetching profile', count == null ? 'Reading repositories' : `Reading ${count} repositories`, 'Analyzing languages and activity', 'Writing the roast'];
  return <ol className="step-list" aria-live="polite">{steps.map((s, i) => <li key={s} className={i < activeStep ? 'done' : i === activeStep ? 'current' : ''}><span className="step-marker">{i < activeStep ? <Icon name="check" size={13} /> : i + 1}</span><span>{s}</span></li>)}</ol>;
}
function Skeleton() { return <div className="result-skeleton" aria-hidden="true"><div className="sk-line sk-short"/><div className="sk-line sk-title"/><div className="sk-stats">{[1,2,3,4].map(x => <div className="sk-block" key={x}/>)}</div><div className="sk-line"/><div className="sk-line"/><div className="sk-line sk-mid"/></div>; }
function Toast({ message, onClose }) { if (!message) return null; return <div className="toast" role="status">{message}<button onClick={onClose} aria-label="Dismiss notification"><Icon name="x" size={15}/></button></div>; }

function ProfileHeader({ profile, tone }) { return <div className="profile-header"><img src={profile.avatar} alt={`${profile.username} avatar`} /><div className="profile-heading"><strong>{profile.name || profile.username}</strong><a href={profile.htmlUrl || `https://github.com/${profile.username}`} target="_blank" rel="noreferrer">@{profile.username} <Icon name="external" size={13}/></a></div><span className="tone-chip">{TONES.find(t => t.value === tone)?.label || tone}</span></div>; }
function LanguageBar({ languages = [] }) {
  const total = languages.reduce((sum, l) => sum + (Number(l.count) || 0), 0);
  if (!total) return <p className="muted-note">No language breakdown available.</p>;
  return <div className="language-section"><div className="language-bar" aria-label="Repository language breakdown">{languages.slice(0, 6).map((l, i) => <span key={l.name} title={`${l.name}: ${l.count}`} style={{ width: `${(l.count / total) * 100}%` }} className={`language-segment segment-${i}`} />)}</div><div className="language-legend">{languages.slice(0, 6).map((l, i) => <span key={l.name}><i className={`legend-dot segment-${i}`}/>{l.name} <b>{Math.round((l.count / total) * 100)}%</b></span>)}</div></div>;
}
function buildRoastText(result) { return [result.headline, ...(result.roast || []), result.verdict ? `Verdict: ${result.verdict}` : ''].filter(Boolean).join('\n\n'); }
function ResultCard({ profile, result, tone, onAgain, notify }) {
  const [revealed, setRevealed] = useState(false);
  const [visibleLines, setVisibleLines] = useState(0);
  const lines = result.roast || [];
  const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  useEffect(() => {
    const revealAll = reduced;
    const revealTimer = setTimeout(() => {
      setRevealed(true);
      if (revealAll) setVisibleLines(lines.length);
    }, revealAll ? 0 : 40);
    const timers = revealAll ? [] : lines.map((_, i) =>
      setTimeout(() => setVisibleLines(i + 1), 280 + i * 180)
    );
    return () => {
      clearTimeout(revealTimer);
      timers.forEach(clearTimeout);
    };
  }, [lines, reduced]);
  const totalScore = result.scores ? Math.round(Object.values(result.scores).reduce((a, b) => a + (Number(b) || 0), 0) / Math.max(1, Object.keys(result.scores).length)) : null;
  const languages = profile.languages || [];
  const copy = async () => { try { await navigator.clipboard.writeText(buildRoastText(result)); notify('Roast copied to clipboard.'); } catch { notify('Clipboard is unavailable in this browser.'); } };
  const download = () => {
    const canvas = document.createElement('canvas'); canvas.width = 1200; canvas.height = 630;
    const c = canvas.getContext('2d'); c.fillStyle = '#111210'; c.fillRect(0,0,1200,630); c.fillStyle = '#ef704f'; c.fillRect(72,72,6,486);
    c.fillStyle = '#f1f0e9'; c.font = '600 28px Inter, sans-serif'; c.fillText('CRITIQUE  /  GITHUB PROFILE READ', 112, 112);
    c.font = '700 54px Inter, sans-serif'; c.fillText(`@${profile.username}`.slice(0,28),112,210);
    c.font = '500 30px Inter, sans-serif'; wrapCanvas(c, result.headline || 'Your GitHub, read back to you.', 112, 285, 940, 44, 3);
    c.fillStyle = '#a4a69b'; c.font = '400 18px "DM Mono", monospace'; c.fillText(`${fmt(profile.publicRepos)} PUBLIC REPOS     ${fmt(profile.stars)} STARS     HEAT ${totalScore ?? '—'}`,112,555);
    c.fillStyle = '#ef704f'; c.font = '500 18px Inter, sans-serif'; c.fillText('Only public GitHub data was used.', 112, 590);
    const a = document.createElement('a'); a.download = `critique-${profile.username}.png`; a.href = canvas.toDataURL('image/png'); a.click();
  };
  return <section className={`result-card ${revealed ? 'revealed' : ''}`}>
    <div className="result-card-top"><div><span className="section-kicker">THE READOUT</span><h2>Your GitHub, read back to you.</h2></div><Button variant="quiet" onClick={onAgain}>Roast another <Icon name="arrow" size={16}/></Button></div>
    <div className="result-panel">
      <ProfileHeader profile={profile} tone={tone}/>
      <div className="stat-grid"><StatTile label="Public repos" value={fmt(profile.publicRepos)}/><StatTile label="Total stars" value={fmt(profile.stars)}/><StatTile label="Top language" value={languages[0]?.name || '—'}/><StatTile label="Account age" value={`${age(profile.createdAt || profile.joined)} yrs`}/></div>
      <div className="result-section"><div className="section-label">LANGUAGE MIX</div><LanguageBar languages={languages}/></div>
      <div className="roast-copy"><span className="section-kicker">THE ROAST</span><h3>{result.headline}</h3><div className="roast-paragraphs">{lines.slice(0, visibleLines).map((line, i) => <p key={i}>{line}</p>)}</div>{result.verdict && visibleLines === lines.length && <p className="verdict-line">{result.verdict}</p>}</div>
      <div className="fixes-section"><div className="section-label">WHAT TO FIX</div><ul>{(result.improvements || []).slice(0, 3).map((item, i) => <li key={i}><span>{String(i+1).padStart(2,'0')}</span>{item}</li>)}</ul></div>
      <div className="heat-row"><div><span className="section-label">HEAT</span><p>{totalScore == null ? 'An editorial read, not a developer rating.' : totalScore >= 80 ? 'A strong profile with a few loose ends.' : totalScore >= 55 ? 'Good foundations. A few things need attention.' : 'There is room to make this profile work harder.'}</p></div><strong>{totalScore ?? '—'}<small>/100</small></strong><div className="heat-meter"><span style={{width:`${totalScore ?? 0}%`}}/></div></div>
      <div className="result-actions"><Button onClick={copy}><Icon name="copy" size={16}/> Copy text</Button><Button variant="secondary" onClick={download}><Icon name="download" size={16}/> Download PNG</Button><Button variant="secondary" onClick={async () => { try { await navigator.clipboard.writeText(window.location.href); notify('Page link copied. It opens this page, not a hosted result yet.'); } catch { notify('Could not copy the page link.'); } }}><Icon name="external" size={16}/> Share link</Button></div>
    </div>
  </section>;
}
function wrapCanvas(ctx, text, x, y, maxWidth, lineHeight, maxLines) { const words = String(text).split(' '); let line = '', n = 0; for (const word of words) { const test = line ? `${line} ${word}` : word; if (ctx.measureText(test).width > maxWidth && line) { ctx.fillText(line, x, y); line = word; y += lineHeight; n++; if (n >= maxLines - 1) break; } else line = test; } if (line) ctx.fillText(line, x, y); }

function CompareResult({ data, onAgain, notify }) {
  const { profileA, profileB, result = {} } = data;
  const rows = [['Public repos','publicRepos'],['Stars','stars'],['Forks','forks'],['Followers','followers']];
  const copy = async () => { const text = `${result.headline || 'GitHub comparison'}\n@${profileA.username} vs @${profileB.username}\n${result.winnerReason || result.closing || ''}`; try { await navigator.clipboard.writeText(text); notify('Comparison copied.'); } catch { notify('Clipboard unavailable.'); } };
  return <section className="result-card revealed"><div className="result-card-top"><div><span className="section-kicker">THE MATCHUP</span><h2>Two profiles. One verdict.</h2></div><Button variant="quiet" onClick={onAgain}>New comparison <Icon name="arrow" size={16}/></Button></div>
    <div className="result-panel"><div className="compare-columns"><div><ProfileHeader profile={profileA}/></div><div className="compare-vs">VS</div><div><ProfileHeader profile={profileB}/></div></div>
      <div className="compare-table">{rows.map(([label,key]) => { const a = Number(profileA[key]) || 0, b = Number(profileB[key]) || 0; return <div className="compare-row" key={key}><span className="compare-label">{label}</span><strong className={a > b ? 'row-winner' : ''}>{fmt(a)} {a > b && <Icon name="check" size={13}/>}</strong><strong className={b > a ? 'row-winner' : ''}>{fmt(b)} {b > a && <Icon name="check" size={13}/>}</strong></div>; })}</div>
      <div className="compare-verdict"><span className="section-kicker">FINAL VERDICT</span><h3>{result.headline || (result.winner === 'Draw' ? 'A fair draw.' : result.winner ? `@${result.winner} takes this one.` : 'The comparison is in.')}</h3><p>{result.winnerReason || result.closing || 'The comparison service did not return a verdict.'}</p></div>
      <div className="result-actions"><Button onClick={copy}><Icon name="copy" size={16}/> Copy comparison</Button><Button variant="secondary" onClick={onAgain}>Start over</Button></div>
    </div>
  </section>;
}

function App() {
  const [mode, setMode] = useState('roast');
  const [username, setUsername] = useState(''); const [usernameA, setUsernameA] = useState(''); const [usernameB, setUsernameB] = useState('');
  const [style, setStyle] = useState('savage'); const [loading, setLoading] = useState(false); const [error, setError] = useState('');
  const [roastData, setRoastData] = useState(null); const [compareData, setCompareData] = useState(null); const [preview, setPreview] = useState(null); const [previewA, setPreviewA] = useState(null); const [previewB, setPreviewB] = useState(null);
  const [theme, setTheme] = useState(() => { try { return localStorage.getItem('critique-theme') || 'dark'; } catch { return 'dark'; } }); const [toast, setToast] = useState(''); const [elapsed, setElapsed] = useState(0); const [slow, setSlow] = useState(false); const [activeStep, setActiveStep] = useState(0);
  const controller = useRef(null); const retryRef = useRef(null); const formRef = useRef(null);
  useEffect(() => { document.documentElement.dataset.theme = theme; localStorage.setItem('critique-theme', theme); }, [theme]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(''), 3000); return () => clearTimeout(t); }, [toast]);
  useEffect(() => { if (!loading) return; const start = Date.now(); const t = setInterval(() => { const seconds = Math.floor((Date.now()-start)/1000); setElapsed(seconds); setSlow(seconds >= 20); }, 1000); return () => clearInterval(t); }, [loading]);
  const validate = useCallback((v) => /^[a-zA-Z0-9-]{1,39}$/.test(v.trim()) && !v.trim().startsWith('-') && !v.trim().endsWith('-') && !v.trim().includes('--'), []);
  const lookup = useCallback((value, setter) => {
    const clean = value.trim();
    if (!clean) { setter(null); return; }
    if (!validate(clean)) { setter({status:'invalid'}); return; }
    setter({status:'checking'});
    const timer = setTimeout(async () => { try { const res = await fetch(`https://api.github.com/users/${encodeURIComponent(clean)}`); if (!res.ok) { setter({status:res.status === 404 ? 'missing' : 'unknown'}); return; } const p = await res.json(); setter({status:'found', avatar:p.avatar_url, name:p.name, username:p.login}); } catch { setter({status:'unknown'}); } }, 450);
    return () => clearTimeout(timer);
  }, [validate]);
  useEffect(() => lookup(username,setPreview), [username, lookup]); useEffect(() => lookup(usernameA,setPreviewA), [usernameA, lookup]); useEffect(() => lookup(usernameB,setPreviewB), [usernameB, lookup]);
  const reset = () => { setRoastData(null); setCompareData(null); setError(''); setLoading(false); controller.current?.abort(); setTimeout(() => formRef.current?.scrollIntoView({behavior:'smooth',block:'center'}), 30); };
  const submit = async (e) => {
    e.preventDefault(); setError('');
    const validA = mode === 'roast' ? validate(username) : validate(usernameA); const validB = mode === 'compare' ? validate(usernameB) : true;
    if (!validA || !validB) { setError('Enter a valid GitHub username using letters, numbers or single hyphens.'); return; }
    setRoastData(null); setCompareData(null); setElapsed(0); setSlow(false); setLoading(true); setActiveStep(0); controller.current = new AbortController();
    try {
      if (mode === 'roast') {
        const data = await request('/githubRoast', { username: username.trim(), style }, controller.current.signal);
        setRoastData(data);
      } else {
        const data = await request('/api/compare', { usernameA: usernameA.trim(), usernameB: usernameB.trim(), style }, controller.current.signal);
        setCompareData(data);
      }
    } catch (err) { if (err.name !== 'AbortError') setError(err.status === 404 ? 'That GitHub username was not found. Check the spelling and try again.' : err.status === 429 ? 'GitHub is receiving too many requests. Wait a minute and retry.' : err.message); }
    finally { setLoading(false); setElapsed(0); setSlow(false); }
  };
  const retry = () => { if (retryRef.current) retryRef.current(); else formRef.current?.requestSubmit(); };
  const onToneChange = setStyle;
  const activeResult = roastData || compareData;
  return <main className="app-shell">
    <nav className="topbar"><a className="wordmark" href="#top" aria-label="Critique home">critique<span>.</span></a><div className="nav-actions"><a className="nav-github" href="https://github.com" target="_blank" rel="noreferrer"><Icon name="github" size={16}/> GitHub</a><button className="theme-toggle" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}><Icon name={theme === 'dark' ? 'sun' : 'moon'} size={17}/></button></div></nav>
    <div id="top" className="hero-grid">
      <section className="hero-copy-block"><span className="eyebrow">A PUBLIC PROFILE, HONESTLY READ</span><h1>Your GitHub,<br/>read back to you.</h1><p>Get a sharp, data-backed read on your GitHub profile — with just enough bite.</p>
        <div className="workspace" ref={formRef}>
          {loading ? <div className="compact-loading-bar">{(mode === 'roast' ? preview?.avatar : previewA?.avatar) ? <img src={mode === 'roast' ? preview.avatar : previewA.avatar} alt=""/> : <span className="compact-avatar-placeholder"/>}<div><strong>{mode === 'roast' ? `@${username}` : `@${usernameA} vs @${usernameB}`}</strong><small>{TONES.find(t=>t.value===style)?.label} tone · reading profile</small></div><span className="spinner"/></div> : <>
          <Tabs value={mode} onChange={(m) => {setMode(m);setError('');}}/>
          <form onSubmit={submit} noValidate>
            {mode === 'roast' ? <Input id="github-user" label="GitHub username" placeholder="octocat" value={username} onChange={e => setUsername(e.target.value)} preview={preview} error={error} maxLength={39} /> : <div className="compare-inputs"><Input id="github-user-a" label="First profile" placeholder="octocat" value={usernameA} onChange={e => setUsernameA(e.target.value)} preview={previewA} maxLength={39}/><span className="vs-divider">vs</span><Input id="github-user-b" label="Second profile" placeholder="torvalds" value={usernameB} onChange={e => setUsernameB(e.target.value)} preview={previewB} maxLength={39}/></div>}
            {mode === 'compare' && error && <p className="field-error" role="alert">{error}</p>}
            <SegmentedControl value={style} onChange={onToneChange}/>
            <Button className="submit-button" type="submit" disabled={loading}>{loading ? <><span className="spinner"/> Reading profile</> : mode === 'roast' ? <>Roast profile <Icon name="arrow" size={17}/></> : <>Compare profiles <Icon name="arrow" size={17}/></>}</Button>
            <p className="privacy-inline">Only public GitHub data is read.</p>
          </form>
          </>}
        </div>
      </section>
      <aside className="example-card" aria-label="Example roast result"><div className="example-top"><span className="section-kicker">A TASTE OF THE RESULT</span><span className="example-tag">EXAMPLE</span></div><div className="example-profile"><img src="https://avatars.githubusercontent.com/u/583231?v=4" alt="Octocat example avatar"/><div><strong>The Octocat</strong><span>@octocat</span></div></div><div className="example-stats"><div><strong>8</strong><span>Public repos</span></div><div><strong>3.2k</strong><span>Stars</span></div><div><strong>Ruby</strong><span>Top language</span></div></div><div className="example-divider"/><span className="section-kicker">THE ROAST · SAVAGE</span><blockquote>“Your profile has the energy of a very organized desk where absolutely no work is getting done.”</blockquote><p className="example-note">Illustrative sample copy. Live results use the profile you submit.</p></aside>
    </div>
    {loading && <section className="loading-area" aria-live="polite"><div className="loading-status-row"><span>{elapsed}s elapsed</span><Button variant="quiet" onClick={() => {controller.current?.abort();setLoading(false);setElapsed(0);setSlow(false);}}>Cancel</Button></div><div className="loading-grid"><StepList count={null} activeStep={activeStep}/><Skeleton/></div>{slow && <p className="slow-message">This is taking longer than usual. You can keep waiting or cancel and try again.</p>}</section>}
    {roastData && !loading && <ResultCard profile={roastData.profile || {}} result={roastData.result || roastData} tone={style} onAgain={reset} notify={setToast}/>}
    {compareData && !loading && compareData.profileA && compareData.profileB && <CompareResult data={compareData} onAgain={reset} notify={setToast}/>}
    {error && !loading && !activeResult && <div className="error-panel" role="alert"><div><strong>We couldn't finish that request.</strong><p>{error}</p></div><Button variant="secondary" onClick={retry}>Try again</Button></div>}
    <footer><span>© {new Date().getFullYear()} Critique</span><span><a href="https://github.com" target="_blank" rel="noreferrer">GitHub repository</a><i/>Only public data is read</span></footer>
    <Toast message={toast} onClose={() => setToast('')}/>
  </main>;
}
export default App;
