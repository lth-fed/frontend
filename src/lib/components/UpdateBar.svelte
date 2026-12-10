<script lang="ts">
	import { m } from '$lib/paraglide/messages.js';

	let { class: cls = '' }: { class?: string } = $props();
</script>

<p
	class="rounded-2xl border border-red-700 bg-red-500 px-4 py-3 text-center text-sm font-semibold text-white {cls}"
	role="alert">
	{m.app_update_required()}
</p>
