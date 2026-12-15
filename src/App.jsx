
import React, { useState, useEffect } from "react";
import "./style.css";
import Arena3D from "./Arena3D.jsx";
import EliminationAnnouncement from "./EliminationAnnouncement.jsx";
import ActivityFeed from "./ActivityFeed.jsx";
import GlobalParticipation from "./GlobalParticipation.jsx";

const factions = [
  { id: "christianity", name: "Christianity", symbol: "cross", color: "#d9b66c", tag: "THE CROSS" },
  { id: "islam", name: "Islam", symbol: "crescent", color: "#65c9a4", tag: "THE CRESCENT" },
  { id: "hinduism", name: "Hinduism", symbol: "om", color: "#e5a45d", tag: "THE SACRED SOUND" },
  { id: "buddhism", name: "Buddhism", symbol: "wheel", color: "#e4c16d", tag: "THE DHARMA WHEEL" },
  { id: "sikhism", name: "Sikhism", symbol: "khanda", color: "#81b8e8", tag: "THE KHANDA" },
  { id: "judaism", name: "Judaism", symbol: "star", color: "#83a9ed", tag: "THE STAR OF DAVID" },
  { id: "jainism", name: "Jainism", symbol: "jain", color: "#df9bc2", tag: "THE AHIMSA EMBLEM" },
  { id: "shinto", name: "Shinto", symbol: "torii", color: "#dc8c77", tag: "THE TORII GATE" },
  { id: "taoism", name: "Taoism", symbol: "yin", color: "#a7c995", tag: "THE TAIJITU" }
];

function Emblem({ type }) {
  const metal = `metal-${type}`;
  const line = {
    fill: "none",
    stroke: `url(#${metal})`,
    strokeWidth: 3.5,
    strokeLinecap: "round",
    strokeLinejoin: "round"
  };
  const gold = `url(#${metal})`;

  return (
    <svg viewBox="0 0 100 100" className="emblem" role="img" aria-label={`${type} emblem`}>
      <defs>
        <linearGradient id={metal} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff9df" />
          <stop offset="22%" stopColor="#f5d995" />
          <stop offset="48%" stopColor="#bd8840" />
          <stop offset="70%" stopColor="#ffe8a9" />
          <stop offset="100%" stopColor="#785024" />
        </linearGradient>
        <linearGradient id={`shine-${type}`} x1="0" y1="0" x2="0.9" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity=".8" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>

      {type === "cross" && <>
        <path d="M50 12 V88 M29 35 H71" stroke="#6c481e" strokeWidth="11" opacity=".65" transform="translate(2 2)" />
        <path d="M50 12 V88 M29 35 H71" stroke={gold} strokeWidth="8" strokeLinecap="square" />
        <path d="M48 14 V86 M31 33 H69" stroke={`url(#shine-${type})`} strokeWidth="1.8" opacity=".8" />
      </>}

      {type === "crescent" && <>
        <path d="M65 15 A36 36 0 1 0 65 85 A28 28 0 1 1 65 15Z" fill={gold} stroke="#785024" strokeWidth="1.5" />
        <path d="M76 21 L80 32 L92 32 L83 40 L86 52 L76 45 L66 52 L69 40 L60 32 L72 32Z" fill={gold} stroke="#785024" />
        <path d="M40 23 Q19 48 39 75" stroke="white" strokeWidth="1.5" opacity=".3" fill="none" />
      </>}

      {type === "om" && <>
        <circle cx="50" cy="50" r="39" {...line} opacity=".3" />
        <text x="50" y="68" textAnchor="middle" fill={gold} fontSize="65" fontFamily="serif">ॐ</text>
        <path d="M19 79 Q50 92 81 79" {...line} opacity=".5" />
      </>}

      {type === "wheel" && <>
        <circle cx="50" cy="50" r="37" {...line} strokeWidth="5" />
        <circle cx="50" cy="50" r="9" fill={gold} />
        <circle cx="50" cy="50" r="4" fill="#4b321c" />
        {Array.from({ length: 8 }, (_, i) => (
          <g key={i} transform={`rotate(${i * 45} 50 50)`}>
            <path d="M50 13 V41" {...line} strokeWidth="4" />
            <path d="M47 17 L50 11 L53 17" {...line} strokeWidth="2" />
          </g>
        ))}
        <circle cx="50" cy="50" r="43" {...line} opacity=".25" />
      </>}

      {type === "khanda" && <>
        <circle cx="50" cy="50" r="25" {...line} strokeWidth="5" />
        <path d="M50 8 L43 25 L50 21 L57 25Z" fill={gold} />
        <path d="M50 20 V84" {...line} strokeWidth="7" />
        <path d="M50 20 L44 9 M50 20 L56 9" {...line} strokeWidth="3" />
        <path d="M27 31 Q15 43 25 57 Q31 64 39 61" {...line} strokeWidth="5" />
        <path d="M73 31 Q85 43 75 57 Q69 64 61 61" {...line} strokeWidth="5" />
        <path d="M25 57 L18 69 M75 57 L82 69" {...line} strokeWidth="3" />
        <path d="M37 81 Q50 89 63 81" {...line} strokeWidth="3" />
      </>}

      {type === "star" && <>
        <path d="M50 10 L86 74 H14Z" fill={gold} opacity=".16" />
        <path d="M50 10 L86 74 H14Z" {...line} strokeWidth="5" />
        <path d="M50 90 L14 26 H86Z" fill={gold} opacity=".16" />
        <path d="M50 90 L14 26 H86Z" {...line} strokeWidth="5" />
        <circle cx="50" cy="50" r="3" fill={gold} />
      </>}

      {type === "jain" && <>
        <path d="M34 86 L29 57 Q28 51 33 49 Q37 48 39 54 L39 33 Q39 27 44 27 Q49 27 49 33 L49 49 L51 25 Q52 19 57 20 Q62 21 61 27 L60 49 L64 31 Q66 25 71 27 Q76 29 73 36 L69 55 L75 48 Q80 44 84 49 Q87 53 82 59 L72 78 Q67 88 55 89Z" fill={gold} fillOpacity=".13" stroke={gold} strokeWidth="3" strokeLinejoin="round" />
        <circle cx="52" cy="62" r="12" {...line} strokeWidth="2.5" />
        <path d="M52 50 V74 M40 62 H64" {...line} strokeWidth="2" />
        <circle cx="52" cy="62" r="3" fill={gold} />
      </>}

      {type === "torii" && <>
        <path d="M12 25 Q50 13 88 25 L84 33 Q50 25 16 33Z" fill={gold} />
        <path d="M19 39 H81" {...line} strokeWidth="7" />
        <path d="M26 39 V85 M74 39 V85" {...line} strokeWidth="7" />
        <path d="M17 59 H83" {...line} strokeWidth="4" />
        <path d="M20 85 H80" {...line} strokeWidth="5" />
      </>}

      {type === "yin" && <>
        <circle cx="50" cy="50" r="37" {...line} strokeWidth="4" />
        <path d="M50 13 A18.5 18.5 0 0 1 50 50 A18.5 18.5 0 0 0 50 87 A37 37 0 0 0 50 13Z" fill={gold} />
        <circle cx="50" cy="31.5" r="5" fill="#3b2b1b" />
        <circle cx="50" cy="68.5" r="5" fill={gold} />
        <path d="M50 13 A37 37 0 0 1 50 87" {...line} opacity=".7" />
      </>}
    </svg>
  );
}

export default function App() {
  const [votes, setVotes] = useState([]);
  const [eliminated, setEliminated] = useState([]);
  const [selected, setSelected] = useState("");
  const [round, setRound] = useState(null);
  const [now, setNow] = useState(Date.now());
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  async function loadData() {
    try {
      const response = await fetch("/api/factions", {
        credentials: "same-origin",
        cache: "no-store"
      });

      if (!response.ok) {
        throw new Error(`Loading API returned HTTP ${response.status}`);
      }

      const data = await response.json();

      if (!Array.isArray(data.factions)) {
        throw new Error("Invalid data received from server");
      }

      const merged = data.factions.map(saved => {
        const local = factions.find(f => f.id === saved.id);
        return local ? { ...local, votes: Number(saved.votes) } : null;
      }).filter(Boolean);

      setVotes(merged);
      setEliminated(Array.isArray(data.eliminatedFactions) ? data.eliminatedFactions : []);
      setRound(data.round || null);

      const previous = factions.find(f => f.id === data.previousVote);
      setSelected(previous ? previous.name : "");
      setMessage("");
    } catch (error) {
      setMessage("Loading error: " + error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    const refresh = setInterval(loadData, 15000);
    return () => clearInterval(refresh);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const sorted = [...votes].sort((a, b) => b.votes - a.votes);
  const total = votes.reduce((sum, f) => sum + f.votes, 0);

  const endTime = round?.ends_at
    ? Date.parse(`${round.ends_at.replace(" ", "T")}Z`)
    : null;

  const remaining = endTime ? Math.max(0, Math.ceil((endTime - now) / 1000)) : null;

  const clock = remaining === null
    ? "--:--:--"
    : [
        Math.floor(remaining / 3600),
        Math.floor((remaining % 3600) / 60),
        remaining % 60
      ].map(n => String(n).padStart(2, "0")).join(":");

  const roundLabel = round
    ? `ROUND ${String(round.round_number).padStart(2, "0")}`
    : "ROUND PENDING";

  async function vote(id, name) {
    if (selected || submitting) return;

    setSubmitting(true);
    setMessage("");

    try {
      const response = await fetch("/api/vote", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ factionId: id })
      });

      const raw = await response.text();
      let data;

      try {
        data = JSON.parse(raw);
      } catch {
        throw new Error(`Server returned HTTP ${response.status}: ${raw.slice(0, 200)}`);
      }

      if (!response.ok) {
        throw new Error(data.details || data.error || `HTTP ${response.status}`);
      }

      setSelected(name);
      setMessage("Your vote has been recorded successfully.");
      await loadData();
    } catch (error) {
      setMessage("Voting error: " + error.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main>
      <EliminationAnnouncement eliminatedFactions={eliminated} round={round} />

      <nav className="nav">
        <a className="brand" href="#">
          <span className="brand-mark">L</span>
          <span className="brand-name">LAST FAITH <b>STANDING</b></span>
        </a>

        <div className="nav-links">
          <a href="#arena">THE ARENA</a>
          <a href="#rankings">RANKINGS</a>
          <a href="#activity">ACTIVITY</a>
        </div>

        <div className="live"><i /> LIVE ARENA</div>
      </nav>

      <header className="hero hero-premium">
        <div className="hero-atmosphere" aria-hidden="true">
          <div className="hero-orbit hero-orbit-one" />
          <div className="hero-orbit hero-orbit-two" />
          <div className="hero-light" />
        </div>

        <div className="hero-content">
          <div className="hero-overline">
            <span className="hero-overline-line" />
            THE WORLDWIDE STRATEGY EXPERIENCE
            <span className="hero-overline-line" />
          </div>

          <div className="hero-edition">A GLOBAL GAME OF PARTICIPATION</div>

          <h1>
            ONE WORLD<span className="hero-period">.</span>
            <span className="hero-gold-line">EVERY RELIGION<span className="hero-period">.</span></span>
          </h1>

          <div className="hero-divider">
            <span />
            <i>✦</i>
            <span />
          </div>

          <p>
            Nine traditions. One evolving arena.
            <br />
            Take part in a global game of strategy and daily competition.
          </p>

          <a href="#arena" className="hero-button hero-button-premium">
            <span>ENTER THE ARENA</span>
            <span className="hero-button-arrow">↗</span>
          </a>

          <div className="hero-footnote">
            <span>STRATEGY</span>
            <i />
            <span>PARTICIPATION</span>
            <i />
            <span>COMPETITION</span>
          </div>
        </div>

        <div className="hero-bottom-line">
          <span>LAST FAITH STANDING</span>
          <span>THE GAME IS LIVE</span>
        </div>
      </header>

      <section className="metrics">
        <div>
          <small>RECORDED GAME VOTES</small>
          <strong>{total.toLocaleString()}</strong>
        </div>
        <div>
          <small>ROUND COUNTDOWN</small>
          <strong className="timer">{clock}</strong>
        </div>
      </section>

      <section id="arena" className="section">
        <div className="section-top">
          <div>
            <small className="kicker">01 / THE COMPETITION</small>
            <h2>The Arena</h2>
          </div>
          <span className="round">{roundLabel} <i /> {round ? "LIVE" : "WAITING"}</span>
        </div>

        <Arena3D liveFactions={votes} />

        <div className="notice">
          <span>✦</span>
          <p>Choose a faction to support in this demonstration. These are game votes, not real-world polling or religious rankings.</p>
        </div>

        {loading && <div className="confirmation">Connecting to the arena...</div>}
        {message && <div className="confirmation" role="status">{message}</div>}

        {selected && (
          <div className="confirmation">
            Your vote has been recorded for {selected}.
          </div>
        )}

        {!loading && (
          <div className="faction-grid">
            {sorted.map((f, index) => (
              <article className="faction-card" key={f.id} style={{ "--accent": f.color }}>
                <div className="card-top">
                  <span>RELIGION / {String(index + 1).padStart(2, "0")}</span>
                  <span className="gem">✦</span>
                </div>

                <div className="medallion">
                  <div className="medallion-inner">
                    <Emblem type={f.symbol} />
                  </div>
                </div>

                <div className="faction-tag">{f.tag}</div>
                <h3>{f.name}</h3>

                <div className="vote-count">
                  {f.votes.toLocaleString()} <span>GAME VOTES</span>
                </div>

                <button
                  onClick={() => vote(f.id, f.name)}
                  disabled={Boolean(selected) || submitting || !round || remaining === 0}
                >
                  {selected === f.name
                    ? "VOTE RECORDED ✓"
                    : selected
                      ? "VOTE ALREADY CAST"
                      : !round || remaining === 0
                        ? "ROUND CLOSED"
                        : submitting
                          ? "SUBMITTING..."
                          : "SUPPORT RELIGION"}
                </button>
              </article>
            ))}
          </div>
        )}
      </section>

      <GlobalParticipation />

      <section id="rankings" className="section ranking-section">
        <div className="section-top">
          <div>
            <small className="kicker">02 / LIVE STANDINGS</small>
            <h2>The Rankings</h2>
          </div>
          <span className="round">LIVE DATA</span>
        </div>

        <div className="ranking-list">
          {sorted.map((f, i) => (
            <div className="ranking-row" key={f.id}>
              <span className="rank-number">{String(i + 1).padStart(2, "0")}</span>
              <div className="rank-emblem"><Emblem type={f.symbol} /></div>
              <strong>{f.name}</strong>
              <span className="rank-votes">{f.votes.toLocaleString()}</span>
            </div>
          ))}
        </div>
      </section>

      <section id="activity" className="section">
        <div className="section-top">
          <div>
            <small className="kicker">03 / THE LATEST EVENTS</small>
            <h2>Inside the Arena</h2>
          </div>
          <span className="round">LIVE FEED</span>
        </div>

        <ActivityFeed />
      </section>

      {eliminated.length > 0 && (
        <section className="section">
          <div className="section-top">
            <div>
              <small className="kicker">04 / ROUND HISTORY</small>
              <h2>Eliminated Religions</h2>
            </div>
            <span className="round">{eliminated.length} ELIMINATED</span>
          </div>

          <div className="ranking-list">
            {eliminated.map((item, index) => (
              <div className="ranking-row" key={item.id}>
                <span className="rank-number">{String(index + 1).padStart(2, "0")}</span>
                <strong>{item.name}</strong>
                <span className="rank-votes">ROUND {String(item.round_number).padStart(2, "0")}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      <footer>
        <div className="footer-brand">LAST FAITH <b>STANDING</b></div>
        <p>A strategy game. Respect for every religion and every person.</p>
        <small>© 2026 LAST FAITH STANDING</small>
      </footer>
    </main>
  );
}
