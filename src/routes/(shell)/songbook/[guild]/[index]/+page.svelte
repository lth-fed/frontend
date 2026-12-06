<script lang="ts">
	import type { PageProps } from './$types';
	import { detailTopBar, emptyBottom, useAppBars } from '$lib/state/appBars.svelte';
	import { m } from '$lib/paraglide/messages.js';
	import MarkdownContent from '$lib/components/MarkdownContent.svelte';

	let { data }: PageProps = $props();

	useAppBars(() => ({
		topBar: detailTopBar({ title: data.song.title }),
		bottom: emptyBottom
	}));
</script>

<article class="mx-4 rounded-2xl border border-gray-200 bg-white p-5 text-gray-900">
	<h1 class="text-2xl font-bold">{data.song.title}</h1>
	{#if data.song.melody}
		<p class="mt-3 text-sm text-gray-700">
			<span class="font-semibold">{m.songbook_melody()}:</span>
			{data.song.melody}
		</p>
	{/if}
	{#if data.song.author}
		<p class="mt-2 text-sm text-gray-700">
			<span class="font-semibold">{m.songbook_author()}:</span>
			{data.song.author}
		</p>
	{/if}
	<p class="mt-5 leading-relaxed whitespace-pre-line text-gray-900">
		<MarkdownContent markdown={data.song.content} />
	</p>
</article>
