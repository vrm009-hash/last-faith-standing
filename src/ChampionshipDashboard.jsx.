
import React from "react";
import "./ChampionshipDashboard.css";

export default function ChampionshipDashboard({
  round,
  votes = [],
  totalGlobalVotes = 0,
  totalCountries = 0,
  champion = null,
  eliminated = []
}) {
  const remaining = votes.length;
  const roundNumber = round?.round_number;

  const endTime = round?.ends_at
    ? Date.parse(`${round.ends_at.replace(" ", "T")}Z`)
    : null;

  const seconds = endTime
    ? Math.max(0, Math.ceil((endTime - Date.now()) / 1000))
    : null;

  const countdown = seconds === null
    ? "--:--:--"
    : [
        Math.floor(seconds / 3600),
        Math.floor((seconds % 3600) / 60),
        seconds % 60
      ].map(value => String(value).padStart(2, "0")).join(":");

  const sorted = [...votes].sort((a, b) => b.votes - a.votes);

  return (
    <section className="champ-dashboard">
      <div className="champ-dashboard-heading">
        <div>
          <span className="champ-eyebrow">THE GLOBAL BATTLE</span>
          <h2>Championship Command Center</h2>
          <p>One world. Nine religions. One survivor.</p>
        </div>
        <span className="champ-live"><i /> LIVE ARENA</span>
      </div>

      <div className="champ-main-panel">
        <div className="champ-panel-top">
          <div>
            <span className="champ-eyebrow">CURRENT CHAMPIONSHIP</span>
            <h3>THE ROAD TO THE LAST SURVIVOR</h3>
          </div>
          <span className="champ-round">
            {roundNumber ? `ROUND ${String(roundNumber).padStart(2, "0")}` : "WAITING"}
          </span>
        </div>

        <div className="champ-stats">
          <div className="champ-stat">
            <span>TOTAL GLOBAL VOTES</span>
            <strong>{Number(totalGlobalVotes).toLocaleString()}</strong>
          </div>

          <div className="champ-stat">
            <span>NATIONS REPRESENTED</span>
            <strong>{Number(totalCountries).toLocaleString()}</strong>
          </div>

          <div className="champ-stat">
            <span>RELIGIONS REMAINING</span>
            <strong>{remaining} <small>/ 9</small></strong>
          </div>

          <div className="champ-stat champ-countdown">
            <span>NEXT ELIMINATION</span>
            <strong>{countdown}</strong>
          </div>
        </div>

        <div className="champ-progress-heading">
          <span>CHAMPIONSHIP SURVIVAL</span>
          <span>{eliminated.length} OF 8 ELIMINATIONS</span>
        </div>

        <div className="champ-progress-track">
          <div
            className="champ-progress-fill"
            style={{
              width: `${Math.min(100, (eliminated.length / 8) * 100)}%`
            }}
          />
        </div>

        {champion && (
          <div className="champ-winner">
            <span>♛</span>
            <div>
              <small>LATEST CHAMPIONSHIP WINNER</small>
              <strong>{champion.name}</strong>
            </div>
          </div>
        )}
      </div>

      <div className="champ-standings">
        <div className="champ-standings-heading">
          <span className="champ-eyebrow">LIVE STANDINGS</span>
          <span>VOTES THIS ROUND</span>
        </div>

        {sorted.map((faction, index) => (
          <div className="champ-standing-row" key={faction.id}>
            <span className="champ-standing-rank">
              {String(index + 1).padStart(2, "0")}
            </span>
            <strong>{faction.name}</strong>
            <span className="champ-standing-votes">
              {Number(faction.votes).toLocaleString()}
            </span>
          </div>
        ))}
      </div>

      <div className="champ-dashboard-foot">
        LIVE DATA · AUTOMATICALLY UPDATED
      </div>
    </section>
  );
}
