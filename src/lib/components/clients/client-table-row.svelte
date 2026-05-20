<script lang="ts">
	import { CLIENT_COLUMNS } from '$lib/clients.constants';
	import { buttonVariants } from '$lib/components/ui/button';
	import * as DropdownMenu from '$lib/components/ui/dropdown-menu';
	import * as Table from '$lib/components/ui/table';
	import ClientActionsMenu from './client-actions-menu.svelte';
	import { getClientListContext, type ClientListClient } from './client-list-context.svelte';

	let { client }: { client: ClientListClient } = $props();
	const list = getClientListContext();
</script>

<tr
	data-client-id={client.id}
	class="cursor-pointer border-b transition-colors {list.actionMenuClientId === client.id || list.contextMenu?.client.id === client.id ? 'relative z-50 bg-background shadow-sm' : ''} {list.hoveredRowId === client.id && list.hoveredActionsRowId !== client.id && list.actionMenuClientId !== client.id && list.contextMenu?.client.id !== client.id ? 'bg-muted/50' : ''}"
	oncontextmenu={(event) => list.openContextMenu(client, event)}
	onmouseenter={() => (list.hoveredRowId = client.id)}
	onmouseleave={() => {
		list.hoveredRowId = null;
		list.hoveredActionsRowId = null;
	}}
	onclick={() => list.viewClient(client)}
>
	{#each CLIENT_COLUMNS as [key]}
		{#if list.visible[key]}<Table.Cell class="whitespace-nowrap">{list.formatValue(client, key)}</Table.Cell>{/if}
	{/each}
	<Table.Cell
		class="text-right"
		onmouseenter={() => (list.hoveredActionsRowId = client.id)}
		onmouseleave={() => (list.hoveredActionsRowId = null)}
		onclick={(event) => event.stopPropagation()}
	>
		<DropdownMenu.Root
			open={list.actionMenuClientId === client.id && !list.contextMenu}
			onOpenChange={(open) => {
				if (open) list.openActionMenu(client.id);
				else list.closeActionMenu(client.id);
			}}
		>
			<DropdownMenu.Trigger
				class={buttonVariants({ variant: 'ghost', size: 'icon' })}
				aria-label={`Acciones para ${client.displayName}`}
			>
				⋮
			</DropdownMenu.Trigger>
			<DropdownMenu.Content align="end" sideOffset={6} class="w-56">
				<ClientActionsMenu
					{client}
					onView={list.viewClient}
					onEdit={list.editClient}
					onDelete={(client) => (list.pendingDelete = client)}
					onArchive={(client) => (list.pendingArchive = client)}
					onReactivate={(client) => (list.pendingArchive = client)}
					onClose={() => list.closeActionMenu(client.id)}
				/>
			</DropdownMenu.Content>
		</DropdownMenu.Root>
	</Table.Cell>
</tr>
