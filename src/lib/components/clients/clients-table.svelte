<script lang="ts">
	import { DataTableView } from '$lib/components/conta-eco-table';
	import { setupClientsTable } from './setup-clients-table.svelte';

	setupClientsTable();
</script>

<DataTableView />
