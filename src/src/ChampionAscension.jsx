src/ChampionAscension.jsx
import React, { useEffect } from "react";
import "./ChampionAscension.css";

export default function ChampionAscension({
  open = false,
  championName = "",
  championshipNumber = null,
  onClose = () => {}
}) {
  useEffect(() => {
    if (!open) return;

    const handleKey = (event) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="ascension-overlay">
      <div className="ascension-stars" aria-hidden="true">
        {Array.from({ length: 28 }, (_, i) => (
          <span
            key={i}
            style={{
              "--i": i,
              "--x": `${(i * 37) % 100}%`,
              "--delay": `${(i % 9) * 0.35}s`
            }}
          />
        ))}
      </div>

      <div className="ascension-content">
        <div className="ascension-topline">
          <span>LAST FAITH STANDING</span>
          <span>OFFICIAL CHAMPIONSHIP CEREMONY</span>
        </div>

        <div className="ascension-crown" aria-hidden="true">
          <div className="ascension-crown-glow" />
          <span>♛</span>
        </div>

        <p className="ascension-kicker">THE FINAL SURVIVOR</p>

        <h1 className="ascension-title">
          CHAMPION
          <span>ASCENSION</span>
        </h1>

        <div className="ascension-divider">
          <i />
          <span>✦</span>
          <i />
        </div>

        <p className="ascension-winner-label">THE LAST FAITH STANDING</p>

        <h2 className="ascension-winner">
          {championName || "THE CHAMPION"}
        </h2>

        <div className="ascension-record">
          <span>OFFICIAL WINNER</span>
          <strong>
            {championshipNumber
              ? `CHAMPIONSHIP ${String(championshipNumber).padStart(2, "0")}`
              : "CHAMPIONSHIP VICTORY"}
          </strong>
        </div>

        <p className="ascension-message">
          One championship completed. A new battle awaits.
        </p>

        <button
          className="ascension-continue"
          onClick={onClose}
          type="button"
        >
          CONTINUE TO THE NEXT CHAMPIONSHIP
          <span>↗</span>
        </button>

        <button
          className="ascension-skip"
          onClick={onClose}
          type="button"
        >
          SKIP CELEBRATION
        </button>
      </div>
    </div>
  );
}
