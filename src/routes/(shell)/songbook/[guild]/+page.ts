import { error } from '@sveltejs/kit';
import type { PageLoad } from './$types';
import { loadSongBook } from '$lib/songbook';
import { guilds } from '$lib/data/guilds';
import type { Guild } from '$lib/types/guild';

export const load: PageLoad = async ({ params, fetch }) => {
	if (!Object.hasOwn(guilds, params.guild)) error(404, 'Song book not found');
	const guild = params.guild as Guild;

	return { guild, songs: await loadSongBook(guild, fetch) };
};
