
import React, { useEffect, useState } from "react";

export default function ActivityFeed() {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  async function loadActivity() {
    try {
      const response = await fetch("/api/activity", {
        cache: "no-store"
      });

      if (!response.ok) {
        throw new Error("Activity request failed");
      }

      const data = await response.json();
      setActivities(data.activity || []);
      setError(false);
    } catch (err) {
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadActivity();
    const interval = setInterval(loadActivity, 10000);
    return () => clearInterval(interval);
  }, []);

  function isValidCountry(code) {
    return typeof code === "string" && /^[A-Z]{2}$/.test(code);
  }

  function getCountryFlag(code) {
    if (!isValidCountry(code)) return null;

    return String.fromCodePoint(
      ...[...code].map(char => 127397 + char.charCodeAt(0))
    );
  }

  function getCountryName(code) {
    if (!isValidCountry(code)) return null;

    try {
      return new Intl.DisplayNames(["en"], {
        type: "region"
      }).of(code) || null;
    } catch {
      return null;
    }
  }

  function getEvent(event) {
    if (event.event_type === "vote") {
      const country = getCountryName(event.country_code);
      const flag = getCountryFlag(event.country_code);

      return {
        icon: flag || "✦",
        title: country
          ? `Someone from ${country}`
          : "Someone",
        detail: `voted to eliminate ${event.faction_name || "a faction"}`,
        color: "#d6ad62"
      };
    }

    if (event.event_type === "elimination") {
      return {
        icon: "✦",
        title: "Official game elimination",
        detail: `${event.faction_name || "A faction"} was eliminated`,
        color: "#e47c69"
      };
    }

    if (event.event_type === "round_started") {
      return {
        icon: "◈",
        title: "A new round has begun",
        detail: `Round ${event.round_number}`,
        color: "#80c7a5"
      };
    }

    if (event.event_type === "champion") {
      return {
        icon: "👑",
        title: "CHAMPIONSHIP WINNER",
        detail: `${event.faction_name || "A religion"} has won Championship ${event.championship_number || ""}!`,
        color: "#f0c66e"
      };
    }

    return {
      icon: "✦",
      title: "Game activity",
      detail: "",
      color: "#d6ad62"
    };
  }

  function formatTime(value) {
    if (!value) return "Recently";

    const date = new Date(
      value.includes("Z") ? value : value.replace(" ", "T") + "Z"
    );

    if (Number.isNaN(date.getTime())) return "Recently";

    const seconds = Math.max(
      0,
      Math.floor((Date.now() - date.getTime()) / 1000)
    );

    if (seconds < 60) return "Just now";
    if (seconds < 3600) return `${Math.floor(seconds / 60)} min ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)} hr ago`;

    return date.toLocaleDateString([], {
      day: "numeric",
      month: "short"
    });
  }

  const latestActivities = [...activities]
    .sort((a, b) => {
      const timeA = new Date(
        (a.created_at || "").includes("Z")
          ? a.created_at
          : (a.created_at || "").replace(" ", "T") + "Z"
      ).getTime();

      const timeB = new Date(
        (b.created_at || "").includes("Z")
          ? b.created_at
          : (b.created_at || "").replace(" ", "T") + "Z"
      ).getTime();

      return timeB - timeA;
    })
    .slice(0, 5);

  return (
    <section style={styles.panel}>
      <div style={styles.header}>
        <div>
          <div style={styles.eyebrow}>THE GLOBAL ARENA</div>
          <h2 style={styles.heading}>Live Global Activity</h2>
          <p style={styles.subtitle}>
            Votes happening around the world.
          </p>
        </div>

        <div style={styles.live}>
          <span style={styles.liveDot}></span>
          LIVE
        </div>
      </div>

      <div style={styles.divider}></div>

      {loading ? (
        <div style={styles.empty}>Loading global activity...</div>
      ) : error ? (
        <div style={styles.empty}>
          Activity is temporarily unavailable.
        </div>
      ) : latestActivities.length === 0 ? (
        <div style={styles.empty}>
          <div style={styles.emptyIcon}>✦</div>
          <strong>No activity yet</strong>
          <p>The arena is waiting for its first recorded vote.</p>
        </div>
      ) : (
        <div style={styles.list}>
          {latestActivities.map(event => {
            const item = getEvent(event);
            const isChampion = event.event_type === "champion";

            return (
              <div
                key={event.id}
                style={{
                  ...styles.event,
                  ...(isChampion ? styles.championEvent : {})
                }}
              >
                <div
                  style={{
                    ...styles.flag,
                    ...(isChampion ? styles.championIcon : {})
                  }}
                >
                  {item.icon}
                </div>

                <div style={styles.eventContent}>
                  <strong
                    style={{
                      ...styles.eventTitle,
                      color: item.color
                    }}
                  >
                    {item.title}
                  </strong>

                  <span
                    style={{
                      ...styles.eventDetail,
                      ...(isChampion ? styles.championDetail : {})
                    }}
                  >
                    {item.detail}
                  </span>

                  <span style={styles.time}>
                    {formatTime(event.created_at)}
                    {" · "}
                    Championship {event.championship_number || "Legacy"}
                    {" · "}
                    Round {event.round_number}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div style={styles.footer}>
        LIVE UPDATES · REFRESHES EVERY 10 SECONDS
      </div>
    </section>
  );
}

const styles = {
  panel: {
    width: "100%",
    boxSizing: "border-box",
    padding: "24px",
    borderRadius: "18px",
    border: "1px solid rgba(214,173,98,0.2)",
    background: "linear-gradient(145deg, #171b29, #0d111d)",
    color: "#f3eee4",
    boxShadow: "0 18px 45px rgba(0,0,0,0.22)",
    marginTop: "20px"
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: "12px"
  },
  eyebrow: {
    color: "#b9955c",
    fontSize: "10px",
    letterSpacing: "2.5px",
    fontWeight: 700
  },
  heading: {
    fontFamily: "Georgia, serif",
    fontSize: "25px",
    fontWeight: 500,
    margin: "8px 0 5px"
  },
  subtitle: {
    color: "#9298a7",
    fontSize: "13px",
    margin: 0
  },
  live: {
    display: "flex",
    alignItems: "center",
    gap: "7px",
    color: "#83c9a3",
    fontSize: "10px",
    letterSpacing: "1.5px",
    fontWeight: 700,
    padding: "8px 10px",
    border: "1px solid rgba(131,201,163,0.25)",
    borderRadius: "20px"
  },
  liveDot: {
    width: "7px",
    height: "7px",
    borderRadius: "50%",
    background: "#83c9a3",
    boxShadow: "0 0 10px #83c9a3"
  },
  divider: {
    height: "1px",
    background: "rgba(255,255,255,0.08)",
    margin: "20px 0"
  },
  empty: {
    textAlign: "center",
    color: "#a2a7b3",
    padding: "30px 10px",
    fontSize: "13px"
  },
  emptyIcon: {
    fontSize: "28px",
    marginBottom: "10px"
  },
  list: {
    display: "flex",
    flexDirection: "column"
  },
  event: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
    padding: "15px 0",
    borderBottom: "1px solid rgba(255,255,255,0.07)"
  },
  championEvent: {
    background: "rgba(240,198,110,0.055)",
    borderRadius: "12px",
    padding: "15px 10px",
    margin: "5px 0"
  },
  flag: {
    width: "42px",
    minWidth: "42px",
    height: "42px",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: "12px",
    background: "rgba(255,255,255,0.045)",
    fontSize: "25px"
  },
  championIcon: {
    background: "rgba(240,198,110,0.14)"
  },
  eventContent: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
    minWidth: 0
  },
  eventTitle: {
    fontSize: "13px",
    color: "#f0e9dc"
  },
  eventDetail: {
    fontSize: "13px",
    color: "#c5a064"
  },
  championDetail: {
    color: "#f0c66e",
    fontWeight: 700
  },
  time: {
    fontSize: "10px",
    color: "#858b9a"
  },
  footer: {
    color: "#777f8e",
    fontSize: "9px",
    letterSpacing: "1.2px",
    textAlign: "center",
    marginTop: "18px"
  }
};
