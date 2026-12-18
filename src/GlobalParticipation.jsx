
import React, { useEffect, useState } from "react";
import GlobalGlobe from "./GlobalGlobe.jsx";

const countryNames = new Intl.DisplayNames(["en"], {
  type: "region"
});

function getFlag(code) {
  if (!/^[A-Z]{2}$/.test(code)) return "🌐";

  return String.fromCodePoint(
    ...[...code].map(char => 127397 + char.charCodeAt(0))
  );
}

export default function GlobalParticipation() {
  const [data, setData] = useState({
    countries: [],
    totalVotes: 0,
    totalCountries: 0
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadCountries() {
    try {
      const response = await fetch("/api/countries", {
        cache: "no-store"
      });

      if (!response.ok) {
        throw new Error("Unable to load global participation.");
      }

      const result = await response.json();

      if (
        !result.success ||
        !Array.isArray(result.countries)
      ) {
        throw new Error("Invalid participation data.");
      }

      setData({
        countries: result.countries,
        totalVotes: Number(result.totalVotes) || 0,
        totalCountries: Number(result.totalCountries) || 0
      });

      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCountries();

    const interval = setInterval(loadCountries, 15000);

    return () => clearInterval(interval);
  }, []);

  const countryVoters = data.countries.reduce(
    (sum, country) => sum + (Number(country.voterCount) || 0),
    0
  );

  return (
    <section className="section global-participation">
      <div className="section-top">
        <div>
          <small className="kicker">
            04 / WORLDWIDE COMMUNITY
          </small>
          <h2>Global Participation</h2>
        </div>

        <span className="round">
          <i /> LIVE COUNTRIES
        </span>
      </div>

      <div className="global-summary">
        <div>
          <small>TOTAL GLOBAL VOTES</small>
          <strong>
            {data.totalVotes.toLocaleString()}
          </strong>
        </div>

        <div>
          <small>COUNTRIES REPRESENTED</small>
          <strong>
            {data.totalCountries.toLocaleString()}
          </strong>
        </div>
      </div>

      <GlobalGlobe countries={data.countries} />

      {loading && (
        <div className="confirmation">
          Connecting to the global community...
        </div>
      )}

      {error && (
        <div className="confirmation" role="status">
          {error}
        </div>
      )}

      {!loading && !error && data.countries.length === 0 && (
        <div className="confirmation">
          The global leaderboard is waiting for its first participants.
        </div>
      )}

      <div className="country-list">
        {data.countries.map((country, index) => {
          const code = country.countryCode;
          const count = Number(country.voterCount) || 0;
          const name = countryNames.of(code) || code;

          const percentage = countryVoters
            ? (count / countryVoters) * 100
            : 0;

          return (
            <article className="country-row" key={code}>
              <span className="country-rank">
                {String(index + 1).padStart(2, "0")}
              </span>

              <span className="country-flag">
                {getFlag(code)}
              </span>

              <div className="country-info">
                <strong>{name}</strong>

                <div className="country-progress">
                  <span
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>

              <strong className="country-count">
                {count.toLocaleString()}
              </strong>
            </article>
          );
        })}
      </div>

      <p className="global-note">
        Total global votes include every accepted vote across all
        rounds. Country participation counts unique voters by
        approximate network location.
      </p>
    </section>
  );
}
