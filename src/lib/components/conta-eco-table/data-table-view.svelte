<script lang="ts" generics="TData extends { id: string }">
	import { FlexRender } from '$lib/components/ui/data-table';
	import * as Table from '$lib/components/ui/table';
	import DataTableColumnHeader from './data-table-column-header.svelte';
	import DataTableColumnVisibility from './data-table-column-visibility.svelte';
	import DataTableFilter from './data-table-filter.svelte';
	import DataTablePagination from './data-table-pagination.svelte';
	import DataTableSelectFilter from './data-table-select-filter.svelte';
	import DataTableSkeletonHeader from './data-table-skeleton-header.svelte';
	import DataTableSkeletonRows from './data-table-skeleton-rows.svelte';
	import { getDataTable } from './context.svelte';

	const dataTable = getDataTable<TData>();
	const table = $derived(dataTable.table);

	// This generic renderer gets only the table instance from context, not the original columns array.
	// Use TanStack's visible columns to match the actual rendered body columns.
	const emptyColSpan = $derived(dataTable.visibleColumnCount);
</script>

{#if dataTable.hasToolbar}
	<div class="flex flex-wrap items-center gap-2 py-4">
		<DataTableFilter />
		<DataTableSelectFilter />
		<div class="ml-auto">
			<DataTableColumnVisibility />
		</div>
	</div>
{/if}

<div class="rounded-md border">
	<Table.Root>
		{#if dataTable.isColumnLayoutReady}
			<Table.Header>
				{#each table.getHeaderGroups() as headerGroup (headerGroup.id)}
					<Table.Row>
						{#each headerGroup.headers as header (header.id)}
							<Table.Head colspan={header.colSpan} scope="col">
								{#if !header.isPlaceholder}
									<DataTableColumnHeader {header} />
								{/if}
							</Table.Head>
						{/each}
					</Table.Row>
				{/each}
			</Table.Header>
		{:else}
			<DataTableSkeletonHeader />
		{/if}

		<Table.Body>
			{#if !dataTable.isColumnLayoutReady || !dataTable.isDataReady}
				<DataTableSkeletonRows />
			{:else}
				{#each table.getRowModel().rows as row (row.id)}
					<Table.Row class="hover:bg-primary/10">
						{#each row.getVisibleCells() as cell (cell.id)}
							<Table.Cell>
								<FlexRender content={cell.column.columnDef.cell} context={cell.getContext()} />
							</Table.Cell>
						{/each}
					</Table.Row>
				{:else}
					<Table.Row>
						<Table.Cell colspan={emptyColSpan} class="h-24 text-center">
							{dataTable.emptyMessage}
						</Table.Cell>
					</Table.Row>
				{/each}
			{/if}
		</Table.Body>
	</Table.Root>
</div>

<DataTablePagination />
