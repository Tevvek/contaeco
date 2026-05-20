<script lang="ts">
	import { CLIENT_COLUMNS } from '$lib/clients.constants';
	import * as Table from '$lib/components/ui/table';
	import { getClientListContext } from './client-list-context.svelte';
	import ClientTableRow from './client-table-row.svelte';

	const list = getClientListContext();
</script>

<div class="overflow-x-auto rounded-lg border">
	<Table.Root>
		<Table.Header>
			<tr class="border-b transition-colors">
				{#each CLIENT_COLUMNS as [key, label]}
					{#if list.visible[key]}<Table.Head>{label}</Table.Head>{/if}
				{/each}
				<Table.Head class="w-10 text-right"></Table.Head>
			</tr>
		</Table.Header>
		<Table.Body>
			{#each list.tableRows as client (client.id)}
				<ClientTableRow {client} />
			{:else}
				<Table.Row>
					<Table.Cell colspan={list.visibleColumns.length} class="py-8 text-center text-muted-foreground">
						No hay clientes que coincidan con los filtros.
					</Table.Cell>
				</Table.Row>
			{/each}
		</Table.Body>
	</Table.Root>
</div>
