<script lang="ts" generics="TData extends { id: string }">
	import { FlexRender } from '$lib/components/ui/data-table';
	import * as Table from '$lib/components/ui/table';
	import DataTableBooleanFilter from './data-table-boolean-filter.svelte';
	import DataTableColumnHeader from './data-table-column-header.svelte';
	import DataTableColumnVisibility from './data-table-column-visibility.svelte';
	import DataTableFilter from './data-table-filter.svelte';
	import DataTableLoadingState from './data-table-loading-state.svelte';
	import DataTablePagination from './data-table-pagination.svelte';
	import { getDataTable } from './context.svelte';

	const dataTable = getDataTable<TData>();
	const table = $derived(dataTable.table);

	// This generic renderer gets only the table instance from context, not the original columns array.
	// Use TanStack's visible columns to match the actual rendered body columns.
	const emptyColSpan = $derived(dataTable.visibleColumnCount);
</script>

{#snippet Toolbar()}
	<div class="flex flex-wrap items-center gap-2 py-4">
		<DataTableFilter />
		<DataTableBooleanFilter />
		<div class="ml-auto">
			<DataTableColumnVisibility />
		</div>
	</div>
{/snippet}

{#snippet ColumnWidths()}
	<colgroup>
		{#each table.getVisibleLeafColumns() as column (column.id)}
			<col style={`width: ${column.getSize()}px`} />
		{/each}
	</colgroup>
{/snippet}

{#snippet TableHeader()}
	<Table.Header>
		{#each table.getHeaderGroups() as headerGroup (headerGroup.id)}
			<Table.Row>
				{#each headerGroup.headers as header (header.id)}
					<Table.Head colspan={header.colSpan} scope="col" class="overflow-hidden">
						{#if !header.isPlaceholder}
							<DataTableColumnHeader {header} />
						{/if}
					</Table.Head>
				{/each}
			</Table.Row>
		{/each}
	</Table.Header>
{/snippet}

{#snippet EmptyRow()}
	<Table.Row>
		<Table.Cell colspan={emptyColSpan} class="h-24 text-center">
			{dataTable.emptyMessage}
		</Table.Cell>
	</Table.Row>
{/snippet}

{#snippet TableRows()}
	{#each table.getRowModel().rows as row (row.id)}
		<Table.Row class="hover:bg-primary/10">
			{#each row.getVisibleCells() as cell (cell.id)}
				<Table.Cell class="truncate">
					<FlexRender content={cell.column.columnDef.cell} context={cell.getContext()} />
				</Table.Cell>
			{/each}
		</Table.Row>
	{:else}
		{@render EmptyRow()}
	{/each}
{/snippet}

{#snippet LoadedTable()}
	<Table.Root class="table-fixed" style={`width: ${table.getTotalSize()}px; min-width: 100%;`}>
		{@render ColumnWidths()}
		{@render TableHeader()}
		<Table.Body>
			{@render TableRows()}
		</Table.Body>
	</Table.Root>
{/snippet}

{#if dataTable.hasToolbar}
	{@render Toolbar()}
{/if}

<div class="overflow-hidden rounded-md border">
	{#if dataTable.isInitialLoading}
		<DataTableLoadingState />
	{:else}
		{@render LoadedTable()}
	{/if}
</div>

<DataTablePagination />
