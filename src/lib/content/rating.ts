/** Playlist ratings from players' thumbs up / down (host picker and admin list). */
import type { Locale } from '#lib/i18n/locale.ts';
import { localized } from '#lib/i18n/localized.ts';

type Votes = { upVotes: number; downVotes: number };

/** Share of thumbs up as a rounded 0–100 integer; null without votes. */
export function upvotePercent(p: Votes): number | null {
	const total = p.upVotes + p.downVotes;
	return total === 0 ? null : Math.round((p.upVotes / total) * 100);
}

/**
 * Best rated first: by exact up ratio, then more votes, then name, then id. Unrated playlists
 * come last, by name then id. Returns a new array.
 */
export function sortPlaylistsByRating<
	T extends Votes & { id: string; nameSv: string | null; nameEn: string | null }
>(list: readonly T[], locale: Locale): T[] {
	const byName = (a: T, b: T) =>
		localized(a, 'name', locale).localeCompare(localized(b, 'name', locale)) ||
		(a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
	return [...list].sort((a, b) => {
		const ta = a.upVotes + a.downVotes;
		const tb = b.upVotes + b.downVotes;
		if (ta === 0 || tb === 0) return ta === tb ? byName(a, b) : ta === 0 ? 1 : -1;
		// a.up / ta vs b.up / tb without floating point.
		return b.upVotes * ta - a.upVotes * tb || tb - ta || byName(a, b);
	});
}
