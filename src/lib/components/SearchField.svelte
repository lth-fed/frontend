<script lang="ts">
	import { Search, X } from '@lucide/svelte';
	import { searchBar } from '$lib/plugins/searchBar/searchBar';
	import { useNativeOverlay } from '$lib/plugins/useNativeOverlay.svelte';
	import { m } from '$lib/paraglide/messages.js';
	import type { HTMLInputAttributes } from 'svelte/elements';

	interface Props extends Omit<HTMLInputAttributes, 'value' | 'placeholder'> {
		value: string;
		placeholder: string;
		/** When true (default), use the iOS 26 native search bar. */
		native?: boolean;
	}

	let { value = $bindable(), placeholder, native = true, ...rest }: Props = $props();

	const overlay = useNativeOverlay({
		get native() {
			return native;
		},
		trackDeps: () => [placeholder, value],
		configure: () => void searchBar.configure({ placeholder, text: value, visible: true }),
		hide: () => void searchBar.hide?.(),
		attachListener: () =>
			searchBar.addListener('textChange', (event) => {
				value = event.text;
			})
	});
</script>

{#if !overlay.isActive}
	<div
		class="fixed right-4 bottom-[max(env(safe-area-inset-bottom),1rem)] left-4 z-1000 flex items-center gap-3 rounded-full border border-gray-200 bg-white px-4 shadow-md md:mx-auto md:max-w-xl">
		<Search class="size-5 shrink-0 text-gray-500" aria-hidden="true" />
		<input
			{...rest}
			type="search"
			aria-label={placeholder}
			{placeholder}
			bind:value
			class="min-h-12 min-w-0 flex-1 bg-transparent text-gray-900 outline-none placeholder:text-gray-500" />
		{#if value}
			<button
				type="button"
				aria-label={m.songbook_clear_search()}
				onclick={() => (value = '')}
				class="grid size-8 shrink-0 place-items-center rounded-full text-gray-500 hover:bg-gray-100">
				<X class="size-4" aria-hidden="true" />
			</button>
		{/if}
	</div>
{/if}
