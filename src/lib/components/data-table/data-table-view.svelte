<script lang="ts" generics="TData extends { id: string }">
	import { useDataTable } from './context.svelte.js';
	import FlexRender from './flex-render.svelte';

	const dataTable = useDataTable<TData>();
	const table = $derived(dataTable.table);

	// This generic renderer gets only the table instance from context, not the original columns array.
	// Use TanStack's leaf columns to match the actual body columns, including future grouped headers.
	const emptyColSpan = $derived(table.getAllLeafColumns().length || 1);
</script>

<table>
	<thead>
		{#each table.getHeaderGroups() as headerGroup (headerGroup.id)}
			<tr>
				{#each headerGroup.headers as header (header.id)}
					<th colspan={header.colSpan} scope="col">
						{#if !header.isPlaceholder}
							<FlexRender content={header.column.columnDef.header} context={header.getContext()} />
						{/if}
					</th>
				{/each}
			</tr>
		{/each}
	</thead>
	<tbody>
		{#each table.getRowModel().rows as row (row.id)}
			<tr>
				{#each row.getVisibleCells() as cell (cell.id)}
					<td>
						<FlexRender content={cell.column.columnDef.cell} context={cell.getContext()} />
					</td>
				{/each}
			</tr>
		{:else}
			<tr>
				<td colspan={emptyColSpan}>{dataTable.emptyMessage}</td>
			</tr>
		{/each}
	</tbody>
</table>
