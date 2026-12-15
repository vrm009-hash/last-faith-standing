
import React, { useEffect, useRef, useState } from "react";

export default function EliminationAnnouncement({
  eliminatedFactions = [],
  round
}) {
  const [announcement, setAnnouncement] = useState(null);
  const [visible, setVisible] = useState(false);
  const previousId = useRef(null);
  const initialized = useRef(false);

  useEffect(() => {
    if (!eliminatedFactions.length) return;

    const latest = eliminatedFactions[eliminatedFactions.length - 1];

    // Don't replay an old announcement when someone opens the website.
    if (!initialized.current) {
      previousId.current = latest.id;
      initialized.current = true;
      return;
    }

    if (latest.id === previousId.current) return;

    previousId.current = latest.id;
    setAnnouncement(latest);
    setVisible(true);

    const timer = setTimeout(() => {
      setVisible(false);
    }, 9000);

    return () => clearTimeout(timer);
  }, [eliminatedFactions]);

  if (!visible || !announcement) return null;

  return (
    <div className="elimination-screen">
      <style>{`
        .elimination-screen {
          position: fixed;
          inset: 0;
          z-index: 9999;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px;
          background:
            radial-gradient(ellipse at center, #40251d 0%, #100e18 48%, #05060c 100%);
          animation: eliminationFadeIn .8s ease both;
          text-align: center;
        }

        .elimination-content {
          width: 100%;
          max-width: 600px;
          animation: eliminationRise 1s ease both;
        }

        .elimination-eyebrow {
          color: #e4bd78;
          font-size: 11px;
          letter-spacing: 5px;
          font-weight: 700;
          margin-bottom: 30px;
        }

        .elimination-emblem {
          width: 112px;
          height: 112px;
          margin: 0 auto 30px;
          border: 1px solid #c89b5a;
          border-radius: 50%;
          display: grid;
          place-items: center;
          color: #e8c68e;
          font-family: Georgia, serif;
          font-size: 45px;
          box-shadow: 0 0 50px #c18a4433, inset 0 0 30px #c18a4422;
          animation: eliminationPulse 2.5s ease-in-out infinite;
        }

        .elimination-title {
          color: #f0d7ad;
          font-family: Georgia, serif;
          font-size: clamp(36px, 9vw, 68px);
          line-height: 1;
          letter-spacing: 2px;
          margin: 0 0 18px;
        }

        .elimination-name {
          color: #ffffff;
          font-size: clamp(23px, 6vw, 36px);
          font-weight: 700;
          margin-bottom: 14px;
        }

        .elimination-copy {
          color: #bcb5aa;
          font-size: 14px;
          line-height: 1.7;
          margin-bottom: 35px;
        }

        .elimination-divider {
          width: 100px;
          height: 1px;
          margin: 28px auto;
          background: linear-gradient(90deg, transparent, #d7ad6c, transparent);
        }

        .elimination-round {
          color: #e4bd78;
          font-size: 11px;
          letter-spacing: 3px;
          margin-bottom: 25px;
        }

        .elimination-dismiss {
          border: 1px solid #c69c60;
          color: #f0d7ad;
          background: transparent;
          padding: 13px 28px;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 2px;
          cursor: pointer;
          transition: background .2s ease, color .2s ease;
        }

        .elimination-dismiss:hover {
          background: #d2a766;
          color: #100e18;
        }

        @keyframes eliminationFadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes eliminationRise {
          from { opacity: 0; transform: translateY(25px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes eliminationPulse {
          0%, 100% { box-shadow: 0 0 25px #c18a4433, inset 0 0 20px #c18a4422; }
          50% { box-shadow: 0 0 65px #c18a4477, inset 0 0 35px #c18a4444; }
        }

        @media (prefers-reduced-motion: reduce) {
          .elimination-screen,
          .elimination-content,
          .elimination-emblem {
            animation: none;
          }
        }
      `}</style>

      <div className="elimination-content">
        <div className="elimination-eyebrow">
          LAST FAITH STANDING
        </div>

        <div className="elimination-emblem">✦</div>

        <h1 className="elimination-title">
          ROUND COMPLETE
        </h1>

        <div className="elimination-name">
          {announcement.name}
        </div>

        <div className="elimination-copy">
          This faction has been eliminated from the game.
          <br />
          Its place in the game's history remains.
        </div>

        <div className="elimination-divider" />

        <div className="elimination-round">
          ROUND {announcement.round_number} COMPLETE
        </div>

        <button
          className="elimination-dismiss"
          onClick={() => setVisible(false)}
        >
          RETURN TO THE ARENA
        </button>
      </div>
    </div>
  );
}
