// Cloudflare scheduler deployment
const ROUND_LENGTH_HOURS = 24;

export default {
  async scheduled(controller, env, ctx) {
    try {
      const now = new Date();
      const nowSql = now.toISOString()
        .slice(0, 19)
        .replace("T", " ");

      const round = await env.DB.prepare(`
        SELECT id, round_number, ends_at
        FROM game_rounds
        WHERE status = 'active'
        ORDER BY round_number DESC
        LIMIT 1
      `).first();

      if (!round) {
        console.log("No active round found.");
        return;
      }

      if (round.ends_at > nowSql) {
        console.log("Current round has not expired.");
        return;
      }

      const eligible = await env.DB.prepare(`
        SELECT
          f.id,
          COUNT(rv.voter_id) AS votes
        FROM factions f
        LEFT JOIN game_round_votes rv
          ON rv.faction_id = f.id
          AND rv.round_id = ?
        WHERE NOT EXISTS (
          SELECT 1
          FROM faction_eliminations e
          WHERE e.faction_id = f.id
        )
        GROUP BY f.id
        ORDER BY votes ASC
      `).bind(round.id).all();

      const factions = eligible.results || [];

      let eliminated = null;

      if (factions.length > 1) {
        const lowestVotes = Number(factions[0].votes);

        const lowestFactions = factions.filter(
          faction => Number(faction.votes) === lowestVotes
        );

        // Eliminate only when exactly one faction has the
        // lowest vote total. A tie means no elimination.
        if (lowestFactions.length === 1) {
          eliminated = lowestFactions[0];
        }
      }

      const nextRoundNumber = round.round_number + 1;

      const nextStart = nowSql;
      const nextEnd = new Date(
        now.getTime() + ROUND_LENGTH_HOURS * 60 * 60 * 1000
      ).toISOString().slice(0, 19).replace("T", " ");

      const statements = [
        env.DB.prepare(`
          UPDATE game_rounds
          SET status = 'completed',
              eliminated_faction_id = ?
          WHERE id = ?
            AND status = 'active'
        `).bind(eliminated?.id || null, round.id)
      ];

      if (eliminated) {
        statements.push(
          env.DB.prepare(`
            INSERT INTO faction_eliminations (
              round_id,
              faction_id,
              votes_at_elimination
            )
            VALUES (?, ?, ?)
          `).bind(
            round.id,
            eliminated.id,
            Number(eliminated.votes)
          )
        );
      }

      statements.push(
        env.DB.prepare(`
          INSERT INTO game_rounds (
            round_number,
            starts_at,
            ends_at,
            status
          )
          VALUES (?, ?, ?, 'active')
        `).bind(
          nextRoundNumber,
          nextStart,
          nextEnd
        )
      );

      await env.DB.batch(statements);

      console.log(
        eliminated
          ? `Round ${round.round_number} completed. ${eliminated.id} eliminated.`
          : `Round ${round.round_number} completed. No elimination because of a tie or insufficient factions.`
      );

    } catch (error) {
      console.error("Round scheduler failed:", error);
    }
  }
};

