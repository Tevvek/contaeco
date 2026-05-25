<script lang="ts">
	import { DataTableView } from '$lib/components/data-table';
	import { setupClientsTable } from './setup-clients-table.svelte';

	setupClientsTable();
</script>

<DataTableView />
