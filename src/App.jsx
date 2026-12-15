
import React, { useState, useEffect } from "react";

const faiths = [
  { name: "Christianity", symbol: "✝️", color: "#8b78ff", votes: 12450 },
  { name: "Islam", symbol: "☪️", color: "#38c99a", votes: 11820 },
  { name: "Hinduism", symbol: "🕉️", color: "#ff9b52", votes: 10980 },
  { name: "Buddhism", symbol: "☸️", color: "#f5c75e", votes: 8640 },
  { name: "Sikhism", symbol: "☬", color: "#64b9ff", votes: 6320 },
  { name: "Judaism", symbol: "✡️", color: "#65a5ff", votes: 5890 },
  { name: "Jainism", symbol: "☯️", color: "#ed83bd", votes: 4210 },
  { name: "Shinto", symbol: "⛩️", color: "#ed7777", votes: 3150 },
  { name: "Taoism", symbol: "☯️", color: "#8bd17c", votes: 2780 }
];

export default function App() {
  const [votes, setVotes] = useState(faiths);
  const [selected, setSelected] = useState("");
  const [time, setTime] = useState(86400);

  useEffect(() => {
    const timer = setInterval(() => {
      setTime((previous) => previous > 0 ? previous - 1 : 86400);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const vote = (name) => {
    if (selected) return;
    setVotes((previous) =>
      previous.map((faith) =>
        faith.name === name
          ? { ...faith, votes: faith.votes + 1 }
          : faith
      )
    );
    setSelected(name);
  };

  const formatTime = () => {
    const hours = Math.floor(time / 3600);
    const minutes = Math.floor((time % 3600) / 60);
    const seconds = time % 60;
    return [hours, minutes, seconds]
      .map((value) => String(value).padStart(2, "0"))
      .join(":");
  };

  const sorted = [...votes].sort((a, b) => b.votes - a.votes);

  return (
    <div className="container">
      <nav className="navbar">
        <div className="logo">LAST <span>FAITH</span> STANDING</div>
        <div className="nav-links">
          <a href="#arena">Arena</a>
          <a href="#leaderboard">Leaderboard</a>
        </div>
      </nav>

      <header className="hero">
        <div className="eyebrow">🌍 THE GLOBAL FAITH ARENA</div>
        <h1>LAST FAITH<br /><span>STANDING.</span></h1>
        <p>
          A global strategy and voting game where traditions compete
          through community participation. Every vote changes the board.
        </p>
      </header>

      <section className="stats">
        <div className="stat-card">
          <strong>{votes.length}</strong>
          <span>Competing traditions</span>
        </div>
        <div className="stat-card">
          <strong>{votes.reduce((sum, f) => sum + f.votes, 0).toLocaleString()}</strong>
          <span>Total game votes</span>
        </div>
        <div className="stat-card">
          <strong>{formatTime()}</strong>
          <span>Daily round timer</span>
        </div>
      </section>

      <section id="arena">
        <div className="section-heading">
          <h2>The Arena</h2>
          <span>ROUND 01 · LIVE DEMO</span>
        </div>

        <div className="panel">
          <h3>Choose your move</h3>
          <p>
            Cast one demo vote for the tradition you want to support.
            This prototype does not eliminate any real-world religion.
          </p>
          {selected && (
            <p style={{ color: "#a991ff" }}>
              Your demo vote: {selected}. Thanks for playing!
            </p>
          )}
        </div>

        <div className="faith-grid">
          {sorted.map((faith, index) => (
            <article className="faith-card" key={faith.name}>
              <div className="faith-icon">{faith.symbol}</div>
              <h3>{faith.name}</h3>
              <p>{faith.votes.toLocaleString()} demo votes</p>
              <button
                className="vote-button"
                onClick={() => vote(faith.name)}
                disabled={Boolean(selected)}
                style={{
                  opacity: selected ? 0.55 : 1,
                  borderColor: faith.color
                }}
              >
                {selected === faith.name
                  ? "Your vote ✓"
                  : selected
                  ? "Vote submitted"
                  : "Support"}
              </button>
            </article>
          ))}
        </div>
      </section>

      <section id="leaderboard">
        <div className="section-heading">
          <h2>Leaderboard</h2>
          <span>DEMO RESULTS</span>
        </div>
        <div className="panel">
          {sorted.map((faith, index) => (
            <div
              key={faith.name}
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "12px 0",
                borderBottom: "1px solid #ffffff12",
                fontSize: "14px"
              }}
            >
              <span>{index + 1}. {faith.symbol} {faith.name}</span>
              <strong>{faith.votes.toLocaleString()}</strong>
            </div>
          ))}
        </div>
      </section>

      <footer className="footer">
        LAST FAITH STANDING · GLOBAL GAME PROTOTYPE
        <p>Respect every person. Compete through the game, not harassment.</p>
      </footer>
    </div>
  );
}
