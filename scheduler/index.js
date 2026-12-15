
const ROUND_LENGTH_HOURS = 24;

export default {
  async scheduled(controller, env, ctx) {
    try {
      const round = await env.DB.prepare(`
        SELECT id, round_number, ends_at
        FROM game_rounds
        WHERE status = 'active'
          AND ends_at <= datetime('now')
        ORDER BY round_number DESC
        LIMIT 1
      `).first();

      if (!round) {
        console.log("No expired active round. Nothing to process.");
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
        ORDER BY votes ASC, f.id ASC
      `).bind(round.id).all();

      const remainingFactions = eligible.results || [];
      let eliminated = null;

      if (remainingFactions.length > 1) {
        const lowestVotes = Number(remainingFactions[0].votes);
        const lowestFactions = remainingFactions.filter(
          faction => Number(faction.votes) === lowestVotes
        );

        if (lowestFactions.length === 1) {
          eliminated = lowestFactions[0];
        }
      }

      const nextRoundNumber = round.round_number + 1;

      const statements = [
        env.DB.prepare(`
          UPDATE game_rounds
          SET status = 'completed',
              eliminated_faction_id = ?
          WHERE id = ?
            AND status = 'active'
            AND ends_at <= datetime('now')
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
            SELECT ?, ?, ?
            WHERE EXISTS (
              SELECT 1
              FROM game_rounds
              WHERE id = ?
                AND status = 'completed'
                AND eliminated_faction_id = ?
            )
            AND NOT EXISTS (
              SELECT 1
              FROM faction_eliminations
              WHERE round_id = ?
            )
          `).bind(
            round.id,
            eliminated.id,
            Number(eliminated.votes),
            round.id,
            eliminated.id,
            round.id
          )
        );

        statements.push(
          env.DB.prepare(`
            INSERT INTO game_activity (
              event_type,
              faction_id,
              round_number
            )
            SELECT 'elimination', ?, ?
            WHERE EXISTS (
              SELECT 1
              FROM faction_eliminations
              WHERE round_id = ?
                AND faction_id = ?
            )
            AND NOT EXISTS (
              SELECT 1
              FROM game_activity
              WHERE event_type = 'elimination'
                AND round_number = ?
                AND faction_id = ?
            )
          `).bind(
            eliminated.id,
            round.round_number,
            round.id,
            eliminated.id,
            round.round_number,
            eliminated.id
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
          SELECT
            round_number + 1,
            ends_at,
            datetime(ends_at, '+${ROUND_LENGTH_HOURS} hours'),
            'active'
          FROM game_rounds
          WHERE id = ?
            AND status = 'completed'
            AND NOT EXISTS (
              SELECT 1
              FROM game_rounds next_round
              WHERE next_round.round_number =
                game_rounds.round_number + 1
            )
        `).bind(round.id)
      );

      statements.push(
        env.DB.prepare(`
          INSERT INTO game_activity (
            event_type,
            faction_id,
            round_number
          )
          SELECT
            'round_started',
            NULL,
            ?
          WHERE EXISTS (
            SELECT 1
            FROM game_rounds
            WHERE round_number = ?
              AND status = 'active'
          )
          AND NOT EXISTS (
            SELECT 1
            FROM game_activity
            WHERE event_type = 'round_started'
              AND round_number = ?
          )
        `).bind(
          nextRoundNumber,
          nextRoundNumber,
          nextRoundNumber
        )
      );

      const results = await env.DB.batch(statements);

      console.log(
        `Round ${round.round_number} processing completed.`,
        `Elimination: ${eliminated ? eliminated.id : "None (tie or insufficient factions)"}`,
        `Next round: ${nextRoundNumber}`,
        `Database operations: ${results.length}`
      );

    } catch (error) {
      console.error("Round scheduler failed:", error);
      throw error;
    }
  }
};
