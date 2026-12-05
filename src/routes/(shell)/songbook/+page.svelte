<script lang="ts">
	import type { PageProps } from './$types';
	import { pushNavigation } from '$lib/navigation/stackNavigation';
	import Routes from '$lib/navigation/routes';
	import { guilds } from '$lib/data/guilds';
	import { m } from '$lib/paraglide/messages.js';

	let { data }: PageProps = $props();

	// Guilds organising a running event the user has a ticket for go first.
	const orderedGuilds = $derived(
		[...data.guilds].sort(
			(a, b) =>
				Number(data.organisingGuilds.includes(b)) - Number(data.organisingGuilds.includes(a))
		)
	);
</script>

<section aria-label={m.nav_songbook()} class="min-h-full space-y-3 px-4 pb-4">
	{#each orderedGuilds as guildCode (guildCode)}
		{@const guild = guilds[guildCode]}
		{@const organising = data.organisingGuilds.includes(guildCode)}
		<div
			data-guild={guildCode}
			data-organising={organising || undefined}
			class="flex w-full items-center gap-3 rounded-3xl bg-guild-primary-light p-4 shadow-[0_4px_10px_color-mix(in_srgb,rgb(0_0_0)_6%,transparent)] {organising
				? 'border-5 border-red-600'
				: 'border border-gray-100'}">
			<button
				data-songbook-guild={guildCode}
				type="button"
				onclick={() => pushNavigation(Routes.SongBookGuild(guildCode))}
				class="flex min-w-0 flex-1 items-center gap-3 text-left">
				<img src={guild.logo} alt="" class="size-12 shrink-0 object-contain" />
				<span class="truncate text-[16px] font-medium text-guild-on-surface">{guild.name}</span>
			</button>
		</div>
	{/each}
</section>
