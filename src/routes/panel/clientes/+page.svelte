<script lang="ts">
	import ClientsList from '$lib/components/clients/clients-list.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<ClientsList initialSearchParams={data.initialSearchParams} />
