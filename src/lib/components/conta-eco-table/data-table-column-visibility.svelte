<script lang="ts" generics="TData extends { id: string }">
	import { buttonVariants } from '$lib/components/ui/button';
	import * as DropdownMenu from '$lib/components/ui/dropdown-menu';
	import { getDataTable } from './context.svelte';

	const dataTable = getDataTable<TData>();
	let open = $state(false);
</script>

{#snippet ColumnVisibilityTrigger()}
	<DropdownMenu.Trigger
		class={buttonVariants({ variant: 'outline' })}
		disabled={!dataTable.isColumnVisibilityReady}
	>
		{dataTable.columnVisibilityTriggerLabel}
	</DropdownMenu.Trigger>
{/snippet}

{#snippet ColumnVisibilityItem(column: (typeof dataTable.columnVisibilityItems)[number])}
	<DropdownMenu.CheckboxItem
		closeOnSelect={false}
		checked={dataTable.isColumnVisible(column.id)}
		disabled={dataTable.isRequiredColumn(column.id)}
		onCheckedChange={(value) => dataTable.setColumnVisible(column.id, value === true)}
	>
		{column.label}
	</DropdownMenu.CheckboxItem>
{/snippet}

{#snippet ColumnVisibilityMenu()}
	<DropdownMenu.Content align="end" sideOffset={8} class="max-h-96 w-64 overflow-auto">
		<DropdownMenu.Label
			class="sticky -top-1 z-20 -mx-1 -mt-1 border-b bg-popover px-3 pt-3 pb-2 shadow-sm"
		>
			{dataTable.columnVisibilityMenuLabel}
		</DropdownMenu.Label>
		{#each dataTable.columnVisibilityItems as column (column.id)}
			{@render ColumnVisibilityItem(column)}
		{/each}
	</DropdownMenu.Content>
{/snippet}

{#if dataTable.hasColumnVisibilityControls}
	<DropdownMenu.Root bind:open>
		{@render ColumnVisibilityTrigger()}
		{@render ColumnVisibilityMenu()}
	</DropdownMenu.Root>
{/if}
