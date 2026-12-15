
import React, { useState, useEffect } from "react";
import "./style.css";

const factions = [
  { name: "Christianity", symbol: "cross", color: "#d9b66c", votes: 12450, tag: "THE CROSS" },
  { name: "Islam", symbol: "crescent", color: "#65c9a4", votes: 11820, tag: "THE CRESCENT" },
  { name: "Hinduism", symbol: "om", color: "#e5a45d", votes: 10980, tag: "THE SACRED SOUND" },
  { name: "Buddhism", symbol: "wheel", color: "#e4c16d", votes: 8640, tag: "THE DHARMA WHEEL" },
  { name: "Sikhism", symbol: "khanda", color: "#81b8e8", votes: 6320, tag: "THE KHANDA" },
  { name: "Judaism", symbol: "star", color: "#83a9ed", votes: 5890, tag: "THE STAR OF DAVID" },
  { name: "Jainism", symbol: "jain", color: "#df9bc2", votes: 4210, tag: "AHIMSA EMBLEM" },
  { name: "Shinto", symbol: "torii", color: "#dc8c77", votes: 3150, tag: "THE TORII GATE" },
  { name: "Taoism", symbol: "yin", color: "#a7c995", votes: 2780, tag: "THE TAIJITU" }
];

function Emblem({ type }) {
  const common = {
    fill: "none",
    stroke: "url(#metal)",
    strokeWidth: 3,
    strokeLinecap: "round",
    strokeLinejoin: "round"
  };

  return (
    <svg viewBox="0 0 100 100" className="emblem" role="img" aria-label={type + " emblem"}>
      <defs>
        <linearGradient id="metal" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff2c7" />
          <stop offset="45%" stopColor="#d6ad63" />
          <stop offset="100%" stopColor="#80602e" />
        </linearGradient>
      </defs>

      {type === "cross" && (
        <path {...common} strokeWidth="7" d="M50 13 V87 M27 37 H73" />
      )}

      {type === "crescent" && (
        <>
          <path {...common} strokeWidth="5" d="M64 15 A36 36 0 1 0 64 85 A27 27 0 1 1 64 15Z" />
          <path fill="url(#metal)" d="M76 20 L80 31 L91 32 L82 40 L85 51 L76 45 L67 51 L70 40 L61 32 L72 31Z" />
        </>
      )}

      {type === "om" && (
        <text x="50" y="68" textAnchor="middle" fill="url(#metal)"
          fontSize="67" fontFamily="serif">ॐ</text>
      )}

      {type === "wheel" && (
        <>
          <circle {...common} cx="50" cy="50" r="34" strokeWidth="5" />
          <circle {...common} cx="50" cy="50" r="8" />
          {Array.from({ length: 8 }, (_, i) => (
            <path key={i} {...common}
              d="M50 16 V42"
              transform={`rotate(${i * 45} 50 50)`} />
          ))}
        </>
      )}

      {type === "khanda" && (
        <>
          <circle {...common} cx="50" cy="50" r="24" strokeWidth="5" />
          <path {...common} strokeWidth="6" d="M50 9 V91 M34 25 Q50 36 66 25 M34 75 Q50 64 66 75" />
          <path {...common} d="M50 9 L43 23 M50 9 L57 23" />
        </>
      )}

      {type === "star" && (
        <>
          <path {...common} strokeWidth="5" d="M50 13 L82 70 H18Z" />
          <path {...common} strokeWidth="5" d="M50 87 L18 30 H82Z" />
        </>
      )}

      {type === "jain" && (
        <>
          <path {...common} strokeWidth="4" d="M50 91 V45 M50 54 L30 34 M50 54 L70 34" />
          <path {...common} strokeWidth="4" d="M30 34 L24 19 M30 34 L39 17 M70 34 L76 19 M70 34 L61 17" />
          <circle {...common} cx="50" cy="48" r="18" strokeWidth="3" />
          <circle cx="50" cy="48" r="5" fill="url(#metal)" />
          <path {...common} d="M50 30 V66 M32 48 H68" />
          <circle cx="35" cy="10" r="3" fill="url(#metal)" />
          <circle cx="50" cy="7" r="3" fill="url(#metal)" />
          <circle cx="65" cy="10" r="3" fill="url(#metal)" />
        </>
      )}

      {type === "torii" && (
        <>
          <path {...common} strokeWidth="6" d="M15 28 Q50 17 85 28 M20 37 H80 M27 37 V85 M73 37 V85 M22 61 H78 M20 85 H80" />
        </>
      )}

      {type === "yin" && (
        <>
          <circle {...common} cx="50" cy="50" r="36" strokeWidth="4" />
          <path {...common} d="M50 14 A18 18 0 0 1 50 50 A18 18 0 0 0 50 86 A36 36 0 0 1 50 14Z" />
          <circle cx="50" cy="32" r="5" fill="url(#metal)" />
          <circle cx="50" cy="68" r="5" fill="url(#metal)" />
        </>
      )}
    </svg>
  );
}

export default function App() {
  const [votes, setVotes] = useState(factions);
  const [selected, setSelected] = useState("");
  const [time, setTime] = useState(86400);

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(t => t > 0 ? t - 1 : 86400);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const sorted = [...votes].sort((a, b) => b.votes - a.votes);
  const total = votes.reduce((sum, f) => sum + f.votes, 0);
  const clock = [Math.floor(time / 3600), Math.floor((time % 3600) / 60), time % 60]
    .map(n => String(n).padStart(2, "0")).join(":");

  function vote(name) {
    if (selected) return;
    setVotes(current => current.map(f =>
      f.name === name ? { ...f, votes: f.votes + 1 } : f
    ));
    setSelected(name);
  }

  return (
    <main>
      <nav className="nav">
        <a className="brand" href="#">
          <span className="brand-mark">L</span>
          LAST FAITH <b>STANDING</b>
        </a>
        <div className="nav-links">
          <a href="#arena">THE ARENA</a>
          <a href="#rankings">RANKINGS</a>
        </div>
        <div className="live"><i /> LIVE ARENA</div>
      </nav>

      <header className="hero">
        <div className="hero-overline">THE WORLDWIDE STRATEGY EXPERIENCE</div>
        <h1>ONE WORLD.<br /><span>NINE TRADITIONS.</span></h1>
        <p>A global strategy game of participation, prediction and daily competition.</p>
        <a href="#arena" className="hero-button">ENTER THE ARENA <span>↗</span></a>
      </header>

      <section className="metrics">
        <div><small>COMPETING TRADITIONS</small><strong>09</strong></div>
        <div><small>DEMO GAME VOTES</small><strong>{total.toLocaleString()}</strong></div>
        <div><small>ROUND COUNTDOWN</small><strong className="timer">{clock}</strong></div>
      </section>

      <section id="arena" className="section">
        <div className="section-top">
          <div><small className="kicker">01 / THE COMPETITION</small><h2>The Arena</h2></div>
          <span className="round">ROUND 01 <i /> DEMO</span>
        </div>

        <div className="notice">
          <span>✦</span>
          <p>Choose a faction to support in this demonstration. These are sample votes, not real-world polling or religious rankings.</p>
        </div>

        {selected && <div className="confirmation">Your demo vote has been recorded for {selected}.</div>}

        <div className="faction-grid">
          {sorted.map((f, index) => (
            <article className="faction-card" key={f.name} style={{ "--accent": f.color }}>
              <div className="card-top"><span>FACTION / 0{index + 1}</span><span className="gem">✦</span></div>
              <div className="medallion"><div className="medallion-inner"><Emblem type={f.symbol} /></div></div>
              <div className="faction-tag">{f.tag}</div>
              <h3>{f.name}</h3>
              <div className="vote-count">{f.votes.toLocaleString()} <span>DEMO VOTES</span></div>
              <button onClick={() => vote(f.name)} disabled={Boolean(selected)}>
                {selected === f.name ? "VOTE RECORDED ✓" : selected ? "ROUND LOCKED" : "SUPPORT FACTION"}
              </button>
            </article>
          ))}
        </div>
      </section>

      <section id="rankings" className="section ranking-section">
        <div className="section-top">
          <div><small className="kicker">02 / LIVE STANDINGS</small><h2>The Rankings</h2></div>
          <span className="round">DEMO DATA</span>
        </div>
        <div className="ranking-list">
          {sorted.map((f, i) => (
            <div className="ranking-row" key={f.name}>
              <span className="rank-number">{String(i + 1).padStart(2, "0")}</span>
              <div className="rank-emblem"><Emblem type={f.symbol} /></div>
              <strong>{f.name}</strong>
              <span className="rank-votes">{f.votes.toLocaleString()}</span>
            </div>
          ))}
        </div>
      </section>

      <footer>
        <div className="footer-brand">LAST FAITH <b>STANDING</b></div>
        <p>A strategy game. Respect for every tradition and every person.</p>
        <small>© 2026 LAST FAITH STANDING · PROTOTYPE</small>
      </footer>
    </main>
  );
}
