<script lang="ts">
	import { getClientListContext } from './client-list-context.svelte';
	import ClientContextMenu from './client-context-menu.svelte';
	import ClientContextMenuController from './client-context-menu-controller.svelte';

	const list = getClientListContext();
</script>

<ClientContextMenuController
	active={!!list.actionMenuClientId || !!list.contextMenu}
	clients={list.clients}
	onOpen={list.openContextMenuAt}
	onClose={list.closeMenus}
/>
{#if list.actionMenuClientId || list.contextMenu}
	<button
		type="button"
		class="fixed inset-0 z-40 cursor-default bg-background/80 backdrop-blur-sm"
		aria-label="Cerrar acciones de cliente"
		onclick={list.closeMenus}
	></button>
{/if}
{#if list.contextMenu}
	<ClientContextMenu
		client={list.contextMenu.client}
		x={list.contextMenu.x}
		y={list.contextMenu.y}
		onView={list.viewClient}
		onEdit={list.editClient}
		onDelete={(client) => (list.pendingDelete = client)}
		onArchive={(client) => (list.pendingArchive = client)}
		onReactivate={(client) => (list.pendingArchive = client)}
		onClose={() => (list.closeMenus())}
	/>
{/if}
