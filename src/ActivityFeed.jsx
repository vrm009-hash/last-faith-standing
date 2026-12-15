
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

  function getEvent(event) {
    if (event.event_type === "vote") {
      return {
        icon: "⚡",
        title: "A new vote was cast",
        detail: event.faction_name || "Unknown faction",
        color: "#d6ad62"
      };
    }

    if (event.event_type === "elimination") {
      return {
        icon: "✦",
        title: "Faction eliminated",
        detail: event.faction_name || "Unknown faction",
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

    return {
      icon: "•",
      title: "Game activity",
      detail: "",
      color: "#d6ad62"
    };
  }

  function formatTime(value) {
    if (!value) return "Recently";

    const date = new Date(value.replace(" ", "T") + "Z");

    if (Number.isNaN(date.getTime())) return "Recently";

    return date.toLocaleString([], {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit"
    });
  }

  return (
    <section style={styles.panel}>
      <div style={styles.header}>
        <div>
          <div style={styles.eyebrow}>THE GLOBAL ARENA</div>
          <h2 style={styles.heading}>Live Activity</h2>
          <p style={styles.subtitle}>
            The latest events from the game.
          </p>
        </div>

        <div style={styles.live}>
          <span style={styles.liveDot}></span>
          LIVE
        </div>
      </div>

      <div style={styles.divider}></div>

      {loading ? (
        <div style={styles.empty}>Loading activity...</div>
      ) : error ? (
        <div style={styles.empty}>
          Activity is temporarily unavailable.
        </div>
      ) : activities.length === 0 ? (
        <div style={styles.empty}>
          <div style={styles.emptyIcon}>◈</div>
          <strong>No activity yet</strong>
          <p>The arena is waiting for its first recorded event.</p>
        </div>
      ) : (
        <div style={styles.list}>
          {activities.map((event) => {
            const item = getEvent(event);

            return (
              <div key={event.id} style={styles.event}>
                <div
                  style={{
                    ...styles.eventIcon,
                    color: item.color,
                    borderColor: `${item.color}55`
                  }}
                >
                  {item.icon}
                </div>

                <div style={styles.eventContent}>
                  <strong style={styles.eventTitle}>
                    {item.title}
                  </strong>
                  <span style={styles.eventDetail}>
                    {item.detail}
                  </span>
                  <span style={styles.time}>
                    {formatTime(event.created_at)}
                    {" · "}Round {event.round_number}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div style={styles.footer}>
        UPDATES AUTOMATICALLY EVERY 10 SECONDS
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
    marginTop: "28px"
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
    fontSize: "27px",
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
    color: "#c5a064",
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
  eventIcon: {
    width: "38px",
    height: "38px",
    minWidth: "38px",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    border: "1px solid",
    borderRadius: "12px",
    background: "rgba(255,255,255,0.025)",
    fontSize: "17px"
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
