<script lang="ts" generics="TData extends { id: string }">
	import EllipsisVerticalIcon from '@lucide/svelte/icons/ellipsis-vertical';
	import { buttonVariants } from '$lib/components/ui/button';
	import * as DropdownMenu from '$lib/components/ui/dropdown-menu';
	import DataTableActionsMenu from './data-table-actions-menu.svelte';
	import { getDataTable } from './context.svelte';

	let { row }: { row: TData } = $props();

	const dataTable = getDataTable<TData>();
</script>

<DropdownMenu.Root
	open={dataTable.isRowActionMenuOpen(row)}
	onOpenChange={(open) => {
		if (open) dataTable.openRowActionMenu(row);
		else dataTable.closeRowActionMenu(row);
	}}
>
	<DropdownMenu.Trigger class={buttonVariants({ variant: 'ghost', size: 'icon-sm' })}>
		<EllipsisVerticalIcon class="size-4" />
	</DropdownMenu.Trigger>
	<DropdownMenu.Content align="end" sideOffset={6} class="w-56">
		<DataTableActionsMenu {row} />
	</DropdownMenu.Content>
</DropdownMenu.Root>
