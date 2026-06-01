<script lang="ts" generics="TData extends { id: string }">
	import { cn } from '$lib/utils';
	import { getDataTable } from './context.svelte';
	import type { DataTableActionItem } from './types';

	let { row }: { row: TData } = $props();

	const dataTable = getDataTable<TData>();
	const groups = $derived(dataTable.getRowActionGroups(row));

	function selectItem(item: DataTableActionItem) {
		dataTable.runRowAction(item);
	}
</script>

{#snippet ActionsSeparator()}
	<div class="-mx-1 my-1 h-px bg-muted" role="separator"></div>
{/snippet}

{#each groups as group, groupIndex (groupIndex)}
	{#if groupIndex > 0}
		{@render ActionsSeparator()}
	{/if}
	{#each group as item (item.label)}
		<button
			type="button"
			class={cn(
				'flex w-full cursor-default items-center rounded-sm px-2 py-1.5 text-sm outline-hidden hover:bg-accent hover:text-accent-foreground disabled:text-muted-foreground disabled:opacity-50 disabled:hover:bg-transparent disabled:hover:text-muted-foreground',
				item.variant === 'destructive' &&
					'text-destructive hover:bg-destructive/10 hover:text-destructive'
			)}
			role="menuitem"
			disabled={item.disabled}
			onclick={() => selectItem(item)}
		>
			{item.label}
		</button>
	{/each}
{/each}
