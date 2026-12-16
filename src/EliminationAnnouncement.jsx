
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
    }, 10000);

    return () => clearTimeout(timer);
  }, [eliminatedFactions]);

  if (!visible || !announcement) return null;

  return (
    <div className="elimination-screen">
      <style>{`
        .elimination-screen {
          position: fixed;
          inset: 0;
          z-index: 99999;
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px;
          background:
            radial-gradient(ellipse at center, #46070d 0%, #190307 48%, #030204 100%);
          animation: redDarkness .8s ease both;
          text-align: center;
          isolation: isolate;
        }

        .elimination-screen::before {
          content: "";
          position: absolute;
          inset: -50%;
          z-index: -1;
          background: repeating-conic-gradient(
            from 0deg at 50% 50%,
            transparent 0deg 8deg,
            #ff172322 9deg,
            transparent 11deg 25deg
          );
          animation: redRays 18s linear infinite;
        }

        .elimination-screen::after {
          content: "";
          position: absolute;
          inset: 0;
          z-index: -1;
          background:
            radial-gradient(ellipse at center, transparent 15%, #000000dd 100%);
          pointer-events: none;
        }

        .elimination-slash {
          position: absolute;
          top: 50%;
          left: -30%;
          width: 160%;
          height: 5px;
          background: #fff;
          box-shadow:
            0 0 12px #fff,
            0 0 28px #ff182b,
            0 0 65px #ff001e,
            0 0 120px #ff001e;
          transform: rotate(-24deg) scaleX(0);
          transform-origin: center;
          animation: crimsonSlash 1.1s .25s cubic-bezier(.2,.8,.2,1) forwards;
          pointer-events: none;
        }

        .elimination-slash::after {
          content: "";
          position: absolute;
          inset: -12px 0;
          background: linear-gradient(
            90deg,
            transparent,
            #ff001e99,
            #fff,
            #ff001e99,
            transparent
          );
          filter: blur(12px);
        }

        .elimination-content {
          position: relative;
          z-index: 2;
          width: 100%;
          max-width: 650px;
          animation: eliminationImpact 1s .65s both;
        }

        .elimination-eyebrow {
          color: #ff9a9f;
          font-size: 11px;
          letter-spacing: 6px;
          font-weight: 800;
          margin-bottom: 30px;
          text-shadow: 0 0 18px #ff001e;
        }

        .elimination-emblem {
          position: relative;
          width: 132px;
          height: 132px;
          margin: 0 auto 32px;
          border: 2px solid #ff3448;
          border-radius: 50%;
          display: grid;
          place-items: center;
          color: #fff;
          font-family: Georgia, serif;
          font-size: 58px;
          background:
            radial-gradient(circle, #790b19 0%, #190207 72%);
          box-shadow:
            0 0 20px #ff001e,
            0 0 65px #ff001e88,
            inset 0 0 35px #ff001e77;
          animation: emblemRupture 1.8s .5s ease-in-out both;
        }

        .elimination-emblem::before,
        .elimination-emblem::after {
          content: "";
          position: absolute;
          inset: -15px;
          border: 1px solid #ff344866;
          border-radius: 50%;
          animation: shockwave 2.2s .7s ease-out infinite;
        }

        .elimination-emblem::after {
          animation-delay: 1.2s;
        }

        .elimination-title {
          color: #ff263c;
          font-family: Georgia, serif;
          font-size: clamp(43px, 10vw, 82px);
          line-height: .95;
          letter-spacing: 2px;
          font-weight: 900;
          margin: 0 0 22px;
          text-shadow:
            0 2px 0 #85000d,
            0 5px 0 #53000a,
            0 0 12px #ff001e,
            0 0 35px #ff001e,
            0 0 75px #b00019;
          animation: titleStrike 1s .8s both;
        }

        .elimination-name {
          color: #fff;
          font-size: clamp(25px, 6vw, 39px);
          font-weight: 900;
          letter-spacing: 1px;
          margin-bottom: 16px;
          text-shadow: 0 0 25px #ff001e99;
        }

        .elimination-copy {
          color: #d6aeb2;
          font-size: 14px;
          line-height: 1.8;
          margin-bottom: 30px;
        }

        .elimination-divider {
          width: 130px;
          height: 2px;
          margin: 25px auto;
          background: linear-gradient(
            90deg,
            transparent,
            #ff263c,
            #fff,
            #ff263c,
            transparent
          );
          box-shadow: 0 0 15px #ff001e;
        }

        .elimination-round {
          color: #ff747f;
          font-size: 11px;
          letter-spacing: 4px;
          margin-bottom: 28px;
          font-weight: 800;
        }

        .elimination-dismiss {
          border: 1px solid #ff3448;
          color: #fff;
          background: linear-gradient(135deg, #a90019, #40000b);
          padding: 15px 30px;
          font-size: 11px;
          font-weight: 900;
          letter-spacing: 2px;
          cursor: pointer;
          box-shadow: 0 0 25px #ff001e55;
          transition: transform .2s ease, box-shadow .2s ease;
        }

        .elimination-dismiss:hover {
          transform: translateY(-2px);
          box-shadow: 0 0 40px #ff001eaa;
        }

        .elimination-embers {
          position: absolute;
          inset: 0;
          pointer-events: none;
          background-image:
            radial-gradient(circle, #ff4655 1px, transparent 2px),
            radial-gradient(circle, #ff9b4a 1px, transparent 2px),
            radial-gradient(circle, #ff172b 2px, transparent 3px);
          background-size: 113px 127px, 173px 191px, 227px 211px;
          background-position: 0 0, 40px 70px, 90px 30px;
          opacity: .55;
          animation: emberDrift 8s linear infinite;
        }

        @keyframes redDarkness {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes redRays {
          to { transform: rotate(360deg); }
        }

        @keyframes crimsonSlash {
          0% { transform: rotate(-24deg) scaleX(0); opacity: 0; }
          35% { opacity: 1; }
          100% { transform: rotate(-24deg) scaleX(1); opacity: 0; }
        }

        @keyframes eliminationImpact {
          0% { opacity: 0; transform: scale(.82) translateY(35px); }
          65% { opacity: 1; transform: scale(1.04) translateY(-4px); }
          100% { opacity: 1; transform: scale(1) translateY(0); }
        }

        @keyframes emblemRupture {
          0% { transform: scale(.4) rotate(-25deg); opacity: 0; }
          45% { transform: scale(1.2) rotate(8deg); opacity: 1; }
          65% { transform: scale(.94) rotate(-4deg); }
          100% { transform: scale(1) rotate(0); opacity: 1; }
        }

        @keyframes shockwave {
          0% { transform: scale(.8); opacity: .9; }
          100% { transform: scale(1.8); opacity: 0; }
        }

        @keyframes titleStrike {
          0% { opacity: 0; transform: scale(1.35); filter: blur(8px); }
          65% { opacity: 1; transform: scale(.97); filter: blur(0); }
          100% { opacity: 1; transform: scale(1); }
        }

        @keyframes emberDrift {
          from { transform: translateY(0); }
          to { transform: translateY(-90px); }
        }

        @media (prefers-reduced-motion: reduce) {
          .elimination-screen *,
          .elimination-screen::before {
            animation: none !important;
          }
        }
      `}</style>

      <div className="elimination-embers" />
      <div className="elimination-slash" />

      <div className="elimination-content">
        <div className="elimination-eyebrow">
          LAST FAITH STANDING
        </div>

        <div className="elimination-emblem">✦</div>

        <h1 className="elimination-title">
          ELIMINATED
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
