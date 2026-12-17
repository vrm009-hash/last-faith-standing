
export default {
  async scheduled(controller, env, ctx) {
    try {
      const championship = await env.DB.prepare(`
        SELECT id, championship_number
        FROM game_championships
        WHERE status = 'active'
        ORDER BY championship_number DESC
        LIMIT 1
      `).first();

      if (!championship) {
        console.log("No active championship. Nothing to process.");
        return;
      }

      const round = await env.DB.prepare(`
        SELECT id, round_number, starts_at, ends_at
        FROM game_rounds
        WHERE championship_id = ?
          AND status = 'active'
          AND ends_at <= datetime('now')
        ORDER BY round_number DESC
        LIMIT 1
      `).bind(championship.id).first();

      if (!round) {
        console.log("No expired championship round.");
        return;
      }

      const eligibleResult = await env.DB.prepare(`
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
            AND e.championship_id = ?
        )
        GROUP BY f.id
        ORDER BY votes ASC, f.id ASC
      `).bind(round.id, championship.id).all();

      const remaining = eligibleResult.results || [];

      if (remaining.length === 0) {
        console.error("No eligible religions remain. Manual review required.");
        return;
      }

      let eliminated = null;
      let tieDetails = null;
      let championId = null;

      if (remaining.length === 1) {
        championId = remaining[0].id;
      } else {
        const lowestVotes = Number(remaining[0].votes);

        const tied = remaining.filter(
          faction => Number(faction.votes) === lowestVotes
        );

        let selected = tied[0];

        if (tied.length > 1) {
          const random = new Uint32Array(1);
          crypto.getRandomValues(random);
          selected = tied[random[0] % tied.length];

          tieDetails = JSON.stringify({
            method: "random_draw",
            tiedFactions: tied.map(faction => faction.id),
            selectedFaction: selected.id
          });
        }

        eliminated = selected;

        if (remaining.length === 2) {
          championId = remaining.find(
            faction => faction.id !== eliminated.id
          ).id;
        }
      }

      const nextRoundResult = await env.DB.prepare(`
        SELECT COALESCE(MAX(round_number), 0) + 1 AS next_number
        FROM game_rounds
      `).first();

      const nextChampionshipResult = await env.DB.prepare(`
        SELECT COALESCE(MAX(championship_number), 0) + 1 AS next_number
        FROM game_championships
      `).first();

      const nextRoundNumber = nextRoundResult.next_number;
      const nextChampionshipNumber = nextChampionshipResult.next_number;

      const statements = [
        env.DB.prepare(`
          UPDATE game_rounds
          SET
            status = 'completed',
            eliminated_faction_id = ?
          WHERE id = ?
            AND championship_id = ?
            AND status = 'active'
            AND ends_at <= datetime('now')
        `).bind(
          eliminated?.id || null,
          round.id,
          championship.id
        )
      ];

      if (eliminated) {
        statements.push(
          env.DB.prepare(`
            INSERT INTO faction_eliminations (
              round_id,
              faction_id,
              votes_at_elimination,
              championship_id,
              tie_break_details
            )
            SELECT ?, ?, ?, ?, ?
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
            championship.id,
            tieDetails,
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
              round_number,
              championship_id
            )
            SELECT 'elimination', ?, ?, ?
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
                AND championship_id = ?
            )
          `).bind(
            eliminated.id,
            round.round_number,
            championship.id,
            round.id,
            eliminated.id,
            round.round_number,
            eliminated.id,
            championship.id
          )
        );
      }

      if (championId) {
        statements.push(
          env.DB.prepare(`
            UPDATE game_championships
            SET
              status = 'completed',
              champion_faction_id = ?,
              completed_at = CURRENT_TIMESTAMP
            WHERE id = ?
              AND status = 'active'
          `).bind(championId, championship.id)
        );

        statements.push(
          env.DB.prepare(`
            INSERT INTO game_activity (
              event_type,
              faction_id,
              round_number,
              championship_id
            )
            SELECT 'champion', ?, ?, ?
            WHERE EXISTS (
              SELECT 1
              FROM game_championships
              WHERE id = ?
                AND status = 'completed'
                AND champion_faction_id = ?
            )
            AND NOT EXISTS (
              SELECT 1
              FROM game_activity
              WHERE event_type = 'champion'
                AND championship_id = ?
            )
          `).bind(
            championId,
            round.round_number,
            championship.id,
            championship.id,
            championId,
            championship.id
          )
        );

        // Immediately create the next championship.
        statements.push(
          env.DB.prepare(`
            INSERT INTO game_championships (
              championship_number,
              status,
              started_at
            )
            SELECT ?, 'active', CURRENT_TIMESTAMP
            WHERE EXISTS (
              SELECT 1
              FROM game_championships
              WHERE id = ?
                AND status = 'completed'
            )
            AND NOT EXISTS (
              SELECT 1
              FROM game_championships
              WHERE status = 'active'
            )
          `).bind(
            nextChampionshipNumber,
            championship.id
          )
        );

        // Give the new championship its first 2-hour round.
        statements.push(
          env.DB.prepare(`
            INSERT INTO game_rounds (
              round_number,
              starts_at,
              ends_at,
              status,
              championship_id
            )
            SELECT
              ?,
              CURRENT_TIMESTAMP,
              datetime('now', '+2 hours'),
              'active',
              id
            FROM game_championships
            WHERE championship_number = ?
              AND status = 'active'
              AND NOT EXISTS (
                SELECT 1
                FROM game_rounds
                WHERE championship_id = game_championships.id
                  AND status = 'active'
              )
          `).bind(
            nextRoundNumber,
            nextChampionshipNumber
          )
        );

        // Record the opening of the new championship.
        statements.push(
          env.DB.prepare(`
            INSERT INTO game_activity (
              event_type,
              faction_id,
              round_number,
              championship_id
            )
            SELECT
              'round_started',
              NULL,
              r.round_number,
              r.championship_id
            FROM game_rounds r
            JOIN game_championships c
              ON c.id = r.championship_id
            WHERE c.championship_number = ?
              AND c.status = 'active'
              AND r.status = 'active'
              AND NOT EXISTS (
                SELECT 1
                FROM game_activity a
                WHERE a.event_type = 'round_started'
                  AND a.round_number = r.round_number
                  AND a.championship_id = r.championship_id
              )
          `).bind(nextChampionshipNumber)
        );
      } else {
        // Later rounds last 1 hour.
        statements.push(
          env.DB.prepare(`
            INSERT INTO game_rounds (
              round_number,
              starts_at,
              ends_at,
              status,
              championship_id
            )
            SELECT
              ?,
              ends_at,
              datetime(ends_at, '+1 hour'),
              'active',
              ?
            FROM game_rounds
            WHERE id = ?
              AND status = 'completed'
              AND EXISTS (
                SELECT 1
                FROM game_championships
                WHERE id = ?
                  AND status = 'active'
              )
              AND NOT EXISTS (
                SELECT 1
                FROM game_rounds
                WHERE championship_id = ?
                  AND status = 'active'
              )
          `).bind(
            nextRoundNumber,
            championship.id,
            round.id,
            championship.id,
            championship.id
          )
        );

        statements.push(
          env.DB.prepare(`
            INSERT INTO game_activity (
              event_type,
              faction_id,
              round_number,
              championship_id
            )
            SELECT 'round_started', NULL, ?, ?
            WHERE EXISTS (
              SELECT 1
              FROM game_rounds
              WHERE round_number = ?
                AND championship_id = ?
                AND status = 'active'
            )
            AND NOT EXISTS (
              SELECT 1
              FROM game_activity
              WHERE event_type = 'round_started'
                AND round_number = ?
                AND championship_id = ?
            )
          `).bind(
            nextRoundNumber,
            championship.id,
            nextRoundNumber,
            championship.id,
            nextRoundNumber,
            championship.id
          )
        );
      }

      const results = await env.DB.batch(statements);

      console.log(
        `Championship ${championship.championship_number}`,
        `Round ${round.round_number} completed.`,
        `Eliminated: ${eliminated?.id || "None"}`,
        `Champion: ${championId || "Not decided"}`,
        `Database operations: ${results.length}`
      );

    } catch (error) {
      console.error("Championship scheduler failed:", error);
      throw error;
    }
  }
};
