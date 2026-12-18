
import React, { useState, useEffect } from "react";
import "./style.css";
import Arena3D from "./Arena3D.jsx";
import EliminationAnnouncement from "./EliminationAnnouncement.jsx";
import ActivityFeed from "./ActivityFeed.jsx";
import GlobalParticipation from "./GlobalParticipation.jsx";
import ChampionshipDashboard from "./ChampionshipDashboard.jsx";
import ChampionshipHistory from "./ChampionshipHistory.jsx";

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

export default function App() {
  const [votes, setVotes] = useState([]);
  const [eliminated, setEliminated] = useState([]);
  const [champion, setChampion] = useState(null);
  const [selected, setSelected] = useState("");
  const [round, setRound] = useState(null);
  const [now, setNow] = useState(Date.now());
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  const [participation, setParticipation] = useState({
    totalVotes: 0,
    totalCountries: 0
  });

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
      setEliminated(
        Array.isArray(data.eliminatedFactions)
          ? data.eliminatedFactions
          : []
      );
      setChampion(data.latestChampion || null);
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

  async function loadParticipation() {
    try {
      const response = await fetch("/api/countries", {
        cache: "no-store"
      });

      if (!response.ok) {
        throw new Error(`Participation API returned HTTP ${response.status}`);
      }

      const data = await response.json();

      if (data.success) {
        setParticipation({
          totalVotes: Number(data.totalVotes) || 0,
          totalCountries: Number(data.totalCountries) || 0
        });
      }
    } catch (error) {
      console.error("Participation loading failed:", error);
    }
  }

  useEffect(() => {
    loadData();
    loadParticipation();
  }, []);

  useEffect(() => {
    const refresh = setInterval(() => {
      loadData();
      loadParticipation();
    }, 15000);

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

  const remaining = endTime
    ? Math.max(0, Math.ceil((endTime - now) / 1000))
    : null;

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
        throw new Error(
          `Server returned HTTP ${response.status}: ${raw.slice(0, 200)}`
        );
      }

      if (!response.ok) {
        throw new Error(
          data.details || data.error || `HTTP ${response.status}`
        );
      }

      setSelected(name);
      setMessage("Your elimination choice has been recorded.");
      await loadData();
      await loadParticipation();
    } catch (error) {
      setMessage("Submission error: " + error.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main>
      <EliminationAnnouncement
        eliminatedFactions={eliminated}
        round={round}
        champion={champion}
      />

      <nav className="nav">
        <a className="brand" href="#">
          <span className="brand-mark">L</span>
          <span className="brand-name">LAST FAITH <b>STANDING</b></span>
        </a>

        <div className="nav-links">
          <a href="#arena">THE ARENA</a>
          <a href="#rankings">SURVIVAL RANKINGS</a>
          <a href="#activity">ACTIVITY</a>
        </div>

        <div className="live"><i /> LIVE ELIMINATION</div>
      </nav>

      <header className="hero hero-premium">
        <div className="hero-atmosphere" aria-hidden="true">
          <div className="hero-orbit hero-orbit-one" />
          <div className="hero-orbit hero-orbit-two" />
          <div className="hero-light" />
        </div>

        <div className="hero-content">
          <h1 className="hero-title-3d">
            <span className="hero-white-line">ONE WORLD</span>
            <span className="hero-gold-line">EVERY RELIGION</span>
          </h1>

          <p>
            Choose your religion. Fight for survival. Follow the global elimination.
          </p>

          <a href="#arena" className="hero-button hero-button-premium">
            <span>ENTER THE ARENA</span>
            <span className="hero-button-arrow">↗</span>
          </a>
        </div>
      </header>

      <ChampionshipDashboard
        round={round}
        votes={votes}
        totalGlobalVotes={participation.totalVotes}
        totalCountries={participation.totalCountries}
        champion={champion}
        eliminated={eliminated}
      />

      <ChampionshipHistory />

      <section id="activity" className="section">
        <div className="section-top">
          <div>
            <small className="kicker">LIVE / GLOBAL VOTES</small>
            <h2>Live Global Activity</h2>
          </div>
          <span className="round">LIVE FEED</span>
        </div>

        <ActivityFeed />
      </section>

      <section className="metrics">
        <div>
          <small>TOTAL ELIMINATION CHOICES</small>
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
            <small className="kicker">01 / THE ELIMINATION GAME</small>
            <h2>The Arena</h2>
          </div>
          <span className="round">
            {roundLabel} <i /> {round ? "LIVE" : "WAITING"}
          </span>
        </div>

        <Arena3D
          liveFactions={votes}
          onVote={vote}
          selected={selected}
          submitting={submitting}
          canVote={Boolean(round) && remaining !== 0}
        />

        <div className="notice">
          <span>✦</span>
          <p>
            Choose a faction for elimination in this fictional strategy game.
            Game outcomes are not real-world judgments or rankings of religions
            or their followers.
          </p>
        </div>

        {loading && (
          <div className="confirmation">Connecting to the arena...</div>
        )}

        {message && (
          <div className="confirmation" role="status">{message}</div>
        )}

        {selected && (
          <div className="confirmation">
            Your elimination choice has been recorded for {selected}.
          </div>
        )}
      </section>

      <GlobalParticipation />

      <section id="rankings" className="section ranking-section">
        <div className="section-top">
          <div>
            <small className="kicker">02 / LIVE SURVIVAL STANDINGS</small>
            <h2>The Rankings</h2>
          </div>
          <span className="round">LIVE DATA</span>
        </div>

        <div className="ranking-list">
          {sorted.map((f, i) => (
            <div className="ranking-row" key={f.id}>
              <span className="rank-number">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div className="rank-emblem">{f.name}</div>
              <strong>{f.name}</strong>
              <span className="rank-votes">{f.votes.toLocaleString()}</span>
            </div>
          ))}
        </div>
      </section>

      {eliminated.length > 0 && (
        <section className="section">
          <div className="section-top">
            <div>
              <small className="kicker">04 / ELIMINATION HISTORY</small>
              <h2>Eliminated Factions</h2>
            </div>
            <span className="round">
              {eliminated.length} ELIMINATED
            </span>
          </div>

          <div className="ranking-list">
            {eliminated.map((item, index) => (
              <div className="ranking-row" key={item.id}>
                <span className="rank-number">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <strong>{item.name}</strong>
                <span className="rank-votes">
                  ROUND {String(item.round_number).padStart(2, "0")}
                </span>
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
