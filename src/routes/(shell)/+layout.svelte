<script lang="ts">
	import TopBar from '$lib/components/TopBar.svelte';
	import NavBar from '$lib/components/NavBar.svelte';
	import BottomActionButton from '$lib/components/BottomActionButton.svelte';
	import PurchasePill from '$lib/components/PurchasePill.svelte';
	import { Home, Globe, IdCard, Music2, Settings } from '@lucide/svelte';
	import { afterNavigate, beforeNavigate, preloadData } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import type { Pathname } from '$app/types';
	import { SvelteMap } from 'svelte/reactivity';
	import { m } from '$lib/paraglide/messages.js';
	import '$lib/state/locale.svelte';
	import { pushNavigation, replaceNavigation } from '$lib/navigation/stackNavigation';
	import Routes from '$lib/navigation/routes';
	import {
		createAppBars,
		slots,
		type BottomConfig,
		type TopBarConfig
	} from '$lib/state/appBars.svelte';
	import { session } from '$lib/state/session.svelte';
	import { onMount } from 'svelte';
	import { isIos26Plus } from '$lib/platform/isIos26Plus';
	import { network } from '$lib/state/network.svelte';
	import { appUpdate } from '$lib/state/appVersion.svelte';
	import UpdateBar from '$lib/components/UpdateBar.svelte';

	let { children } = $props();

	let isIos26Native = $state(false);

	onMount(async () => (isIos26Native = await isIos26Plus()));

	type NavId = 'home' | 'links' | 'songbook' | 'profile' | 'settings';

	const navItems = $derived([
		{ id: 'home' as NavId, icon: Home, systemIcon: 'house', label: m.nav_home() },
		{ id: 'links' as NavId, icon: Globe, systemIcon: 'globe', label: m.nav_links() },
		{ id: 'songbook' as NavId, icon: Music2, systemIcon: 'music.note', label: m.nav_songbook() },
		{
			id: 'profile' as NavId,
			icon: IdCard,
			systemIcon: 'person.crop.circle',
			label: m.nav_profile()
		},
		{ id: 'settings' as NavId, icon: Settings, systemIcon: 'gear', label: m.nav_settings() }
	]);

	const navRoutes = {
		home: Routes.Home,
		links: Routes.Links,
		songbook: Routes.SongBook,
		profile: Routes.Profile,
		settings: Routes.Settings
	} satisfies Record<NavId, Pathname | null>;

	const selected = $derived<NavId>(
		(Object.entries(navRoutes) as [NavId, Pathname | null][]).find(
			([, route]) => route !== null && page.url.pathname.startsWith(route)
		)?.[0] ?? 'home'
	);

	function handleSelect(id: string) {
		const route = navRoutes[id as NavId];
		if (route) replaceNavigation(route, { resetDepth: true });
		else alert(`${id} (not implemented)`);
	}

	function preloadTab(id: string) {
		const route = navRoutes[id as NavId];
		if (route) void preloadData(resolve(route)).catch(() => undefined);
	}

	onMount(() => {
		// These are custom web/native buttons rather than anchors, so SvelteKit cannot perform its
		// normal touchstart preloading. Warm the other root tabs after first paint; pointerdown below
		// also refreshes the target preload immediately before a tap completes.
		const timer = window.setTimeout(() => {
			for (const [id, route] of Object.entries(navRoutes) as [NavId, Pathname | null][]) {
				if (route && id !== selected) void preloadData(resolve(route)).catch(() => undefined);
			}
		}, 0);
		return () => window.clearTimeout(timer);
	});

	const bars = createAppBars({ topBar: null, bottom: null });

	const defaultTopBar = $derived<TopBarConfig>({
		leading: slots.avatar({
			userId: session.userId,
			onclick: () => replaceNavigation(Routes.Profile, { resetDepth: true })
		}),
		trailing: slots.bell(() => pushNavigation(Routes.Notifications)),
		title: navItems.find((it) => it.id === selected)?.label ?? ''
	});

	const defaultBottom = $derived<BottomConfig>({
		kind: 'tabs',
		items: navItems,
		selected,
		onSelect: handleSelect
	});

	const topBar = $derived(bars.topBar ?? defaultTopBar);
	const bottom = $derived(bars.bottom ?? defaultBottom);

	let mainEl: HTMLElement;
	const scrollPositions = new SvelteMap<string, number>();

	beforeNavigate(({ from }) => {
		if (from && mainEl) {
			scrollPositions.set(from.url.pathname, mainEl.scrollTop);
		}
	});

	afterNavigate(({ to, type }) => {
		if (!mainEl || !to) return;
		const path = to.url.pathname;
		if (type === 'popstate') {
			mainEl.scrollTop = scrollPositions.get(path) ?? 0;
		} else {
			mainEl.scrollTop = 0;
		}
	});
</script>

<div class="shell-topbar fixed inset-x-0 top-0 z-30">
	<TopBar {...topBar} />
</div>

<main
	bind:this={mainEl}
	class="h-dvh overflow-y-auto overscroll-y-contain md:mx-auto md:max-w-xl {isIos26Native
		? bottom.kind === 'none'
			? 'pt-[calc(env(safe-area-inset-top)+4.25rem)] pb-[calc(env(safe-area-inset-bottom)+2rem)]'
			: 'pt-[calc(env(safe-area-inset-top)+4.25rem)] pb-[calc(env(safe-area-inset-bottom)+8rem)]'
		: 'pt-[calc(env(safe-area-inset-top)+6rem)] pb-[calc(env(safe-area-inset-bottom)+6rem)]'}">
	{#if !network.online}
		<p
			class="mx-4 mb-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
			role="status">
			{m.offline_banner()}
		</p>
	{/if}
	{@render children()}
	{#if appUpdate.required}
		<!-- Keeps the scrolling content clear of the fixed update bar. -->
		<div class="h-24" aria-hidden="true"></div>
	{/if}
</main>

<PurchasePill />

{#if bottom.kind === 'tabs'}
	<div
		class="shell-bottom-nav pointer-events-none fixed right-5 bottom-[max(env(safe-area-inset-bottom),1.5rem)] left-5 z-1000 md:mx-auto md:max-w-xl">
		<div class="pointer-events-auto w-full">
			{#if appUpdate.required}<UpdateBar class="mb-3" />{/if}
			<NavBar
				items={bottom.items}
				selected={bottom.selected}
				onSelect={bottom.onSelect}
				onPreload={preloadTab} />
		</div>
	</div>
{:else if bottom.kind === 'action'}
	<div
		class="fixed inset-x-0 bottom-[max(env(safe-area-inset-bottom),1.5rem)] z-1000 px-6 md:mx-auto md:max-w-xl">
		{#if appUpdate.required}<UpdateBar class="mb-3" />{/if}
		<BottomActionButton
			id={bottom.id}
			label={bottom.label}
			icon={bottom.icon}
			systemIcon={bottom.systemIcon}
			onclick={bottom.onclick}
			disabled={bottom.disabled}
			backgroundColor={bottom.backgroundColor}
			foregroundColor={bottom.foregroundColor} />
	</div>
{:else if appUpdate.required}
	<div
		class="fixed inset-x-0 bottom-[max(env(safe-area-inset-bottom),1.5rem)] z-1000 px-5 md:mx-auto md:max-w-xl">
		<UpdateBar />
	</div>
{/if}

<style>
	:global(html[data-navbar-hidden] .shell-bottom-nav) {
		opacity: 0;
		pointer-events: none;
		transform: translateY(-8px);
	}

	.shell-bottom-nav {
		transition:
			opacity 160ms ease,
			transform 160ms ease;
	}
</style>
