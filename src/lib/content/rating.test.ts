import { describe, expect, it } from 'vitest';
import { sortPlaylistsByRating, upvotePercent } from './rating.ts';

const pl = (id: string, upVotes: number, downVotes: number, nameEn: string | null = id, nameSv: string | null = null) => ({
	id,
	nameSv,
	nameEn,
	upVotes,
	downVotes
});
const ids = (list: { id: string }[]) => list.map((p) => p.id);

describe('upvotePercent', () => {
	it('is null without votes and a rounded integer otherwise', () => {
		expect(upvotePercent({ upVotes: 0, downVotes: 0 })).toBeNull();
		expect(upvotePercent({ upVotes: 3, downVotes: 1 })).toBe(75);
		expect(upvotePercent({ upVotes: 2, downVotes: 1 })).toBe(67);
		expect(upvotePercent({ upVotes: 1, downVotes: 2 })).toBe(33);
		expect(upvotePercent({ upVotes: 0, downVotes: 5 })).toBe(0);
		expect(upvotePercent({ upVotes: 1, downVotes: 0 })).toBe(100);
	});
});

describe('sortPlaylistsByRating', () => {
	it('orders by exact up ratio, best first', () => {
		// 67/100 and 2/3 both round to 67 %; the exact ratio still decides.
		const list = [pl('a', 3, 1), pl('b', 1, 0), pl('c', 67, 33), pl('d', 2, 1), pl('e', 0, 4)];
		expect(ids(sortPlaylistsByRating(list, 'en'))).toEqual(['b', 'a', 'c', 'd', 'e']);
	});

	it('breaks ratio ties by more votes', () => {
		expect(ids(sortPlaylistsByRating([pl('a', 1, 1), pl('b', 4, 4), pl('c', 2, 2)], 'en'))).toEqual(['b', 'c', 'a']);
	});

	it('then by localized name, then id', () => {
		const list = [pl('3', 1, 0, 'Beta', 'Alfa'), pl('2', 1, 0, 'Alpha', 'Beta'), pl('1', 1, 0, 'Alpha', 'Beta')];
		expect(ids(sortPlaylistsByRating(list, 'en'))).toEqual(['1', '2', '3']);
		expect(ids(sortPlaylistsByRating(list, 'sv'))).toEqual(['3', '1', '2']);
		// Falls back to the other language when the requested one is missing.
		expect(ids(sortPlaylistsByRating([pl('x', 1, 0, 'Zed'), pl('y', 1, 0, null, 'Abc')], 'en'))).toEqual(['y', 'x']);
	});

	it('puts unrated playlists last, by name then id', () => {
		const list = [pl('u2', 0, 0, 'Apple'), pl('r', 0, 9, 'Zulu'), pl('u1', 0, 0, 'Apple'), pl('u3', 0, 0, 'Able')];
		expect(ids(sortPlaylistsByRating(list, 'en'))).toEqual(['r', 'u3', 'u1', 'u2']);
	});

	it('returns a new array', () => {
		const list = [pl('a', 0, 1), pl('b', 1, 0)];
		const sorted = sortPlaylistsByRating(list, 'en');
		expect(sorted).not.toBe(list);
		expect(ids(list)).toEqual(['a', 'b']);
	});
});
