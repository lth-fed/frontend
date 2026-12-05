import { cachedActivity } from '$lib/api/activities';
import { serverNow } from '$lib/api/serverClock';
import { cachedMyTickets } from '$lib/api/tickets';
import type { Guild } from '$lib/types/guild';

export type Song = {
	page: number | null;
	title: string;
	author: string;
	melody: string;
	content: string;
};

export type SongCategory = { name: string; songs: Song[] };
export type SongBook = Record<string, Song[]>;

type Depends = (dep: `app:cache:${string}`) => void;

export async function loadSongBookCatalog(fetcher: typeof fetch = fetch): Promise<Guild[]> {
	const response = await fetcher('/song-books/index.json');
	if (!response.ok) throw new Error(`Could not load song-book catalog: ${response.status}`);
	return (await response.json()) as Guild[];
}

export async function loadSongBook(guild: Guild, fetcher: typeof fetch = fetch): Promise<SongBook> {
	const response = await fetcher(`/song-books/${guild}.json`);
	if (!response.ok) throw new Error(`Could not load ${guild} song book: ${response.status}`);
	return (await response.json()) as SongBook;
}

/**
 * Organising guilds (all hosts) of activities the user holds a ticket for
 * that are running right now. Best-effort: failed lookups are skipped so
 * the songbook still renders offline.
 */
export async function cachedOngoingOrganisingGuilds(depends?: Depends): Promise<Guild[]> {
	const tickets = await cachedMyTickets(depends).catch(() => []);
	const now = serverNow().getTime();
	const ongoingActivityIds = new Set(
		tickets
			.filter((ticket) => ticket.timeStart.getTime() <= now && now <= ticket.timeEnd.getTime())
			.map((ticket) => ticket.activityId)
	);
	const activities = await Promise.allSettled(
		[...ongoingActivityIds].map((id) => cachedActivity(id, depends))
	);
	const guilds = new Set<Guild>();
	for (const result of activities) {
		if (result.status !== 'fulfilled') continue;
		const { organisers, creatorGuild } = result.value;
		if (creatorGuild) guilds.add(creatorGuild);
		for (const organiser of organisers) if (organiser.guild) guilds.add(organiser.guild);
	}
	return [...guilds];
}
