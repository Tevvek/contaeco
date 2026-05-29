<script lang="ts" generics="TData extends { id: string }">
	import { Button } from '$lib/components/ui/button';
	import { getDataTable } from './context.svelte';
	import DataTablePaginationControlsSkeleton from './data-table-pagination-controls-skeleton.svelte';
	import DataTablePaginationCountSkeleton from './data-table-pagination-count-skeleton.svelte';

	const dataTable = getDataTable<TData>();
	const table = $derived(dataTable.table);
</script>

{#snippet PaginationSummary()}
	<div class="text-muted-foreground">
		{dataTable.rowCount}
		{dataTable.paginationItemLabel}. {dataTable.visibleRowCount} visibles en esta página.
	</div>
{/snippet}

{#snippet PageSizeSelect()}
	<span>{dataTable.paginationPageSizeLabel}</span>
	<select
		class="w-20 rounded-md border border-input bg-background py-1 pr-8 pl-2"
		aria-label={dataTable.paginationPageSizeLabel}
		value={dataTable.pagination.pageSize}
		onchange={(event) => dataTable.setPageSize(Number(event.currentTarget.value))}
	>
		{#each dataTable.pageSizeOptions as option (option)}
			<option value={option}>{option}</option>
		{/each}
	</select>
{/snippet}

{#snippet PaginationControls()}
	<div class="flex items-center gap-2">
		{@render PageSizeSelect()}
		<Button
			variant="outline"
			size="sm"
			disabled={!table.getCanPreviousPage()}
			onclick={() => table.previousPage()}
		>
			Anterior
		</Button>
		<span>Página {dataTable.page} de {dataTable.pageCount}</span>
		<Button
			variant="outline"
			size="sm"
			disabled={!table.getCanNextPage()}
			onclick={() => table.nextPage()}
		>
			Siguiente
		</Button>
	</div>
{/snippet}

{#snippet LoadedPagination()}
	{@render PaginationSummary()}
	{@render PaginationControls()}
{/snippet}

{#snippet PaginationSkeleton()}
	<DataTablePaginationCountSkeleton />
	<DataTablePaginationControlsSkeleton />
{/snippet}

{#if dataTable.hasPagination}
	<div class="flex flex-wrap items-center justify-between gap-3 text-sm">
		{#if !dataTable.isInitialLoading}
			{@render LoadedPagination()}
		{:else}
			{@render PaginationSkeleton()}
		{/if}
	</div>
{/if}
