import type { PageLoad } from './$types';
import { cachedOngoingOrganisingGuilds, loadSongBookCatalog } from '$lib/songbook';

export const load: PageLoad = async ({ fetch, depends }) => {
	const [guilds, organisingGuilds] = await Promise.all([
		loadSongBookCatalog(fetch),
		cachedOngoingOrganisingGuilds(depends)
	]);
	return { guilds, organisingGuilds };
};
