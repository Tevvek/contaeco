<script lang="ts" generics="TData, TValue">
	import { ArrowDown, ArrowUp, ArrowUpDown } from '@lucide/svelte';
	import { FlexRender } from '$lib/components/ui/data-table';
	import { Button } from '$lib/components/ui/button';
	import { isDataTableFavoriteColumn } from './utils';
	import type { Header } from '@tanstack/table-core';

	type Props = {
		header: Header<TData, TValue>;
	};

	let { header }: Props = $props();
	const sorted = $derived(header.column.getIsSorted());
	const isFavoriteHeader = $derived(isDataTableFavoriteColumn(header.column.id));
</script>

{#snippet HeaderContent()}
	<FlexRender content={header.column.columnDef.header} context={header.getContext()} />
{/snippet}

{#snippet SortIcon()}
	{#if sorted === 'asc'}
		<ArrowUp class="size-3 text-muted-foreground" />
	{:else if sorted === 'desc'}
		<ArrowDown class="size-3 text-muted-foreground" />
	{:else}
		<ArrowUpDown class="size-3 text-muted-foreground" />
	{/if}
{/snippet}

{#snippet FavoriteSortableHeader()}
	<Button
		variant="ghost"
		size="sm"
		class="-ms-px h-8 cursor-pointer gap-1.5 px-2 hover:bg-transparent data-[state=open]:bg-accent dark:hover:bg-transparent"
		aria-label="Ordenar por favoritos"
		onclick={header.column.getToggleSortingHandler()}
	>
		{@render HeaderContent()}
		{@render SortIcon()}
	</Button>
{/snippet}

{#snippet StandardSortableHeader()}
	<Button
		variant="ghost"
		size="sm"
		class="-ms-2 h-8 max-w-full cursor-pointer gap-1.5 hover:bg-transparent data-[state=open]:bg-accent dark:hover:bg-transparent"
		onclick={header.column.getToggleSortingHandler()}
	>
		<span class="truncate">
			{@render HeaderContent()}
		</span>
		{@render SortIcon()}
	</Button>
{/snippet}

{#if !header.column.getCanSort()}
	<span class="truncate">
		{@render HeaderContent()}
	</span>
{:else if isFavoriteHeader}
	{@render FavoriteSortableHeader()}
{:else}
	{@render StandardSortableHeader()}
{/if}
