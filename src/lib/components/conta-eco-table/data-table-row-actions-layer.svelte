<script lang="ts" generics="TData extends { id: string }">
	import DataTableActionsMenu from './data-table-actions-menu.svelte';
	import DataTableContextActionsMenu from './data-table-context-actions-menu.svelte';
	import DataTableContextMenuController from './data-table-context-menu-controller.svelte';
	import { getDataTable } from './context.svelte';

	const dataTable = getDataTable<TData>();
	const contextMenu = $derived(dataTable.rowActionContextMenu);
	const visibleRows = $derived(dataTable.table.getRowModel().rows.map((row) => row.original));
</script>

{#if dataTable.hasRowActions}
	<DataTableContextMenuController
		active={dataTable.isRowActionLayerOpen}
		rows={visibleRows}
		onOpen={(row, x, y) => dataTable.openRowActionContextMenuAt(row, x, y)}
		onClose={() => dataTable.closeRowActionMenus()}
	/>
	{#if dataTable.isRowActionLayerOpen}
		<button
			type="button"
			class="fixed inset-0 z-40 cursor-default bg-background/80 backdrop-blur-sm"
			aria-label="Cerrar acciones"
			onclick={() => dataTable.closeRowActionMenus()}
		></button>
	{/if}
	{#if contextMenu}
		<DataTableContextActionsMenu x={contextMenu.x} y={contextMenu.y}>
			<DataTableActionsMenu row={contextMenu.row} />
		</DataTableContextActionsMenu>
	{/if}
{/if}
