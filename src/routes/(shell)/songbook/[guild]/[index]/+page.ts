import { error } from '@sveltejs/kit';
import type { PageLoad } from './$types';
import { loadSongBook } from '$lib/songbook';
import { guilds } from '$lib/data/guilds';
import type { Guild } from '$lib/types/guild';

export const load: PageLoad = async ({ params, fetch }) => {
	if (!Object.hasOwn(guilds, params.guild)) error(404, 'Song book not found');
	if (!/^\d+$/u.test(params.index)) error(404, 'Song not found');

	const index = Number(params.index);
	if (!Number.isSafeInteger(index) || index < 0) error(404, 'Song not found');

	const songs = await loadSongBook(params.guild as Guild, fetch);
	const song = Object.values(songs).flat()[index];
	if (!song) error(404, 'Song not found');

	return { guild: params.guild as Guild, song };
};
