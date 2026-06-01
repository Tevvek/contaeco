<script lang="ts" generics="TData extends { id: string }">
	import { buttonVariants } from '$lib/components/ui/button';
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
	// Current TanStack table instance from the shared data-table context.
	const table = $derived(dataTable.table);

	// Number of visible columns, used so empty rows span the rendered table width.
	const emptyColSpan = $derived(dataTable.visibleColumnCount);
	// Whether the backing dataset has rows before global and column filters are applied.
	const hasRowsBeforeFilters = $derived(table.getCoreRowModel().rows.length > 0);
	// Whether the currently visible row model is empty after loading has finished.
	const isTableEmpty = $derived(
		!dataTable.isInitialLoading && table.getRowModel().rows.length === 0
	);
	// Empty because filters/search removed all rows, not because the dataset itself is empty.
	const isFilteredEmpty = $derived(isTableEmpty && hasRowsBeforeFilters);
	// Human table subject for empty-state copy, derived from the configured pagination label.
	const emptyStateSubject = $derived(
		dataTable.paginationItemLabel.replaceAll('(s)', 's').trim().toLocaleLowerCase('es') ||
			'resultados'
	);

	function clearTableFilters() {
		if (dataTable.filter) dataTable.setFilterValue('');

		for (const filter of dataTable.selectFilters) {
			dataTable.setSelectFilterValue(filter.field, '');
		}
	}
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
	<Table.Row class="border-b-0 hover:bg-transparent">
		<Table.Cell colspan={emptyColSpan} class="h-36 text-center"></Table.Cell>
	</Table.Row>
{/snippet}

{#snippet EmptyStateOverlay()}
	<div class="pointer-events-none absolute inset-x-0 top-10 bottom-0 grid place-items-center p-6">
		<div class="max-w-sm -translate-y-1.5 px-4 py-3 text-center">
			{#if isFilteredEmpty}
				{@render FilteredEmptyState()}
			{:else}
				{@render NoDataEmptyState()}
			{/if}
		</div>
	</div>
{/snippet}

{#snippet FilteredEmptyState()}
	<p class="text-sm font-medium text-foreground">No hay {emptyStateSubject} con estos filtros</p>
	<p class="mt-1 text-xs text-muted-foreground">Ajusta tu búsqueda o filtros</p>
	<button
		type="button"
		class={buttonVariants({
			size: 'sm',
			class: 'pointer-events-auto mt-3'
		})}
		onclick={clearTableFilters}
	>
		Ver todos los {emptyStateSubject}
	</button>
{/snippet}

{#snippet NoDataEmptyState()}
	<p class="text-sm font-medium text-foreground">No hay {emptyStateSubject}</p>
	<p class="mt-1 text-xs text-muted-foreground">
		Cuando haya {emptyStateSubject}, aparecerán aquí
	</p>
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

<div class="relative overflow-hidden rounded-md border">
	{#if dataTable.isInitialLoading}
		<DataTableLoadingState />
	{:else}
		{@render LoadedTable()}
		{#if isTableEmpty}
			{@render EmptyStateOverlay()}
		{/if}
	{/if}
</div>

<DataTablePagination />
