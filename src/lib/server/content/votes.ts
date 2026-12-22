/**
 * Playlist votes: the ONLY module that reads or writes `playlist_vote`. A player's thumbs up /
 * down for the playlist of their finished game; one per player, changeable.
 */
import { eq, sql } from 'drizzle-orm';
import { db, type Executor } from '#lib/server/db/index.ts';
import { playlistVote } from '#lib/server/db/schema.ts';
import { ContentError } from './errors.ts';
import { pgCode } from './validate.ts';

/**
 * Records (or changes) the player's vote. `NOT_FOUND` when the playlist no longer exists. Pass the
 * caller's transaction as `ex` to write under its checks.
 */
export async function setPlaylistVote(
	input: { playerId: string; gameId: string; playlistId: string; up: boolean },
	ex: Executor = db
): Promise<void> {
	try {
		await ex
			.insert(playlistVote)
			.values(input)
			.onConflictDoUpdate({
				target: playlistVote.playerId,
				set: { up: sql`excluded.up`, updatedAt: new Date() }
			});
	} catch (e) {
		if (pgCode(e) === '23503') throw new ContentError('NOT_FOUND', 'The playlist no longer exists');
		throw e;
	}
}

/** Every vote cast in a game, by player id (true = thumbs up). */
export async function gameVotes(gameId: string, ex: Executor = db): Promise<Map<string, boolean>> {
	const rows = await ex
		.select({ playerId: playlistVote.playerId, up: playlistVote.up })
		.from(playlistVote)
		.where(eq(playlistVote.gameId, gameId));
	return new Map(rows.map((r) => [r.playerId, r.up]));
}
