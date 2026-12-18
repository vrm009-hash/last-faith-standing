
import React, { useEffect, useState } from "react";
import "./ChampionshipHistory.css";

export default function ChampionshipHistory() {
  const [championships, setChampionships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    let active = true;

    async function loadHistory() {
      try {
        const response = await fetch("/api/championships", {
          cache: "no-store"
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const data = await response.json();

        if (!data.success || !Array.isArray(data.championships)) {
          throw new Error("Invalid championship history");
        }

        if (active) {
          setChampionships(data.championships);
          setError("");
        }
      } catch {
        if (active) {
          setError("Championship history is temporarily unavailable.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadHistory();
    const refresh = setInterval(loadHistory, 60000);

    return () => {
      active = false;
      clearInterval(refresh);
    };
  }, []);

  function formatDate(value) {
    if (!value) return "Date unavailable";

    const date = new Date(value.replace(" ", "T") + "Z");

    if (Number.isNaN(date.getTime())) {
      return "Date unavailable";
    }

    return date.toLocaleDateString(undefined, {
      day: "numeric",
      month: "long",
      year: "numeric"
    });
  }

  return (
    <section className="champ-history" id="championship-history">
      <div className="champ-history-heading">
        <div>
          <span className="champ-history-eyebrow">
            THE HALL OF CHAMPIONS
          </span>
          <h2>Championship History</h2>
          <p>Every completed championship. Every crowned winner.</p>
        </div>

        <span className="champ-history-count">
          {championships.length} CHAMPIONS
        </span>
      </div>

      {loading && (
        <div className="champ-history-message">
          Loading championship records...
        </div>
      )}

      {error && (
        <div className="champ-history-message" role="status">
          {error}
        </div>
      )}

      {!loading && !error && championships.length === 0 && (
        <div className="champ-history-message">
          The first champion is yet to be crowned.
        </div>
      )}

      {!loading && !error && championships.length > 0 && (
        <div className="champ-history-list">
          {championships.map((item, index) => (
            <button
              type="button"
              className="champ-history-card"
              key={item.id}
              onClick={() => setSelected(item)}
              aria-label={`View Championship ${item.championship_number}, winner ${item.champion_name}`}
            >
              <div className="champ-history-trophy">♛</div>

              <div className="champ-history-details">
                <span className="champ-history-number">
                  CHAMPIONSHIP {String(item.championship_number).padStart(2, "0")}
                </span>

                <h3>{item.champion_name}</h3>

                <span className="champ-history-date">
                  CROWNED {formatDate(item.completed_at)}
                </span>
              </div>

              {index === 0 && (
                <span className="champ-history-latest">
                  LATEST WINNER
                </span>
              )}

              <span className="champ-history-open">VIEW ↗</span>
            </button>
          ))}
        </div>
      )}

      {selected && (
        <div
          className="champ-profile-overlay"
          onClick={() => setSelected(null)}
        >
          <div
            className="champ-profile-panel"
            role="dialog"
            aria-modal="true"
            aria-label={`${selected.champion_name} champion profile`}
            onClick={event => event.stopPropagation()}
          >
            <button
              type="button"
              className="champ-profile-close"
              onClick={() => setSelected(null)}
              aria-label="Close champion profile"
            >
              ×
            </button>

            <span className="champ-history-eyebrow">
              OFFICIAL CHAMPION RECORD
            </span>

            <div className="champ-profile-crown">♛</div>

            <h2>{selected.champion_name}</h2>

            <span className="champ-profile-title">
              CHAMPIONSHIP WINNER
            </span>

            <div className="champ-profile-details">
              <div>
                <span>CHAMPIONSHIP</span>
                <strong>
                  {String(selected.championship_number).padStart(2, "0")}
                </strong>
              </div>

              <div>
                <span>DATE CROWNED</span>
                <strong>{formatDate(selected.completed_at)}</strong>
              </div>

              <div>
                <span>CHAMPIONSHIP STARTED</span>
                <strong>{formatDate(selected.started_at)}</strong>
              </div>

              <div>
                <span>FINAL STATUS</span>
                <strong>CHAMPION</strong>
              </div>
            </div>

            <p className="champ-profile-note">
              This is an official record of the game's championship result.
              It represents a game achievement, not a judgment or ranking
              of any religion or its followers.
            </p>

            <button
              type="button"
              className="champ-profile-done"
              onClick={() => setSelected(null)}
            >
              CLOSE PROFILE
            </button>
          </div>
        </div>
      )}

      <div className="champ-history-foot">
        OFFICIAL CHAMPIONSHIP RECORDS · AUTOMATICALLY UPDATED
      </div>
    </section>
  );
}
