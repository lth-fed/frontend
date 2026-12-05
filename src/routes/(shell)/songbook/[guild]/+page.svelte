<script lang="ts">
	import { ChevronDown } from '@lucide/svelte';
	import SearchField from '$lib/components/SearchField.svelte';
	import { detailTopBar, emptyBottom, useAppBars } from '$lib/state/appBars.svelte';
	import { m } from '$lib/paraglide/messages.js';
	import type { PageProps } from './$types';
	import { pushNavigation } from '$lib/navigation/stackNavigation';
	import Routes from '$lib/navigation/routes';
	import { guilds } from '$lib/data/guilds';

	let { data }: PageProps = $props();
	const guild = $derived(guilds[data.guild]);
	let searchQuery = $state('');
	useAppBars(() => ({
		topBar: detailTopBar({ title: `${guild.name} · ${m.nav_songbook()}` }),
		bottom: emptyBottom
	}));

	const categories = $derived.by(() => {
		let flatIndex = 0;
		const normalizedQuery = searchQuery.trim().toLocaleLowerCase();
		const grouped = Object.entries(data.songs)
			.map(([name, songs]) => {
				const entries = songs
					.map((song) => ({ song, index: flatIndex++ }))
					.filter(({ song }) => {
						if (!normalizedQuery) return true;
						return [song.title, song.author, song.melody, song.content, name].some((value) =>
							value.toLocaleLowerCase().includes(normalizedQuery)
						);
					})
					.sort(
						(a, b) =>
							(a.song.page ?? Number.POSITIVE_INFINITY) -
								(b.song.page ?? Number.POSITIVE_INFINITY) || a.index - b.index
					);
				if (entries.length === 0) return null;
				const pages = entries
					.map(({ song }) => song.page)
					.filter((page): page is number => page !== null);
				return {
					name,
					page: pages.length
						? ([Math.min(...pages), Math.max(...pages)] as [number, number])
						: null,
					songs: entries
				};
			})
			.filter((category): category is NonNullable<typeof category> => category !== null);
		return grouped.sort(
			(a, b) =>
				(a.page?.[0] ?? Number.POSITIVE_INFINITY) - (b.page?.[0] ?? Number.POSITIVE_INFINITY) ||
				a.name.localeCompare(b.name)
		);
	});

	function formatPageRange(page: [number, number]): string {
		return page[0] === page[1] ? `${page[0]}` : `${page[0]}–${page[1]}`;
	}
</script>

<svelte:head>
	<title>{guild.name} · {m.nav_songbook()}</title>
</svelte:head>

<section aria-label={m.nav_songbook()} class="min-h-full space-y-3 px-4 pb-20">
	<SearchField
		data-songbook-search
		bind:value={searchQuery}
		placeholder={m.songbook_search_placeholder()} />
	{#if categories.length === 0}
		<p class="rounded-2xl bg-white p-4 text-sm text-gray-700" role="status">
			{m.songbook_no_search_results()}
		</p>
	{/if}
	{#each categories as category (category.name)}
		<details
			data-songbook-category
			open={searchQuery.trim().length > 0}
			class="overflow-hidden rounded-2xl border border-gray-200 bg-white">
			<summary
				class="flex min-h-12 cursor-pointer list-none items-center gap-3 px-4 py-3 text-left font-semibold text-gray-900 [&::-webkit-details-marker]:hidden">
				<span class="flex-1">{category.name}</span>
				{#if category.page}
					<span class="text-sm font-normal text-gray-600"
						>{m.songbook_page_range({ pages: formatPageRange(category.page) })}</span>
				{/if}
				<ChevronDown class="size-4 shrink-0 text-gray-600 transition-transform open:rotate-180" />
			</summary>
			<ul class="divide-y divide-gray-100 border-t border-gray-200" aria-label={category.name}>
				{#each category.songs as entry (entry.index)}
					<li>
						<button
							type="button"
							onclick={() => pushNavigation(Routes.SongBookSong(data.guild, entry.index))}
							aria-label={entry.song.title}
							class="flex w-full items-center gap-3 px-4 py-3 text-left text-sm font-medium text-gray-900 hover:bg-gray-50">
							<span class="flex-1">{entry.song.title}</span>
							{#if entry.song.page}
								<span class="text-gray-600">
									{m.songbook_page_range({
										pages: formatPageRange(
											[entry.song.page, entry.song.page]
										)
									})}
								</span>
							{/if}
						</button>
					</li>
				{/each}
			</ul>
		</details>
	{/each}
</section>
