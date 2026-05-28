<script lang="ts">
	import { untrack } from 'svelte';
	import { DataTableView } from '$lib/components/conta-eco-table';
	import { setupClientsTable } from './setup-clients-table.svelte';

	let props: { initialSearchParams?: Record<string, string | undefined> } = $props();

	void setupClientsTable({ initialSearchParams: untrack(() => props.initialSearchParams ?? {}) });
</script>

<DataTableView />
