<script lang="ts">
	import ContextActionsMenu from '$lib/components/context-actions-menu.svelte';
	import ClientActionsMenu from './client-actions-menu.svelte';
	import type { ClientListClient } from './client-list-context.svelte';

	let {
		client,
		x,
		y,
		onView,
		onEdit,
		onDelete,
		onArchive,
		onReactivate,
		onClose
	}: {
		client: ClientListClient;
		x: number;
		y: number;
		onView: (client: ClientListClient) => void;
		onEdit: (client: ClientListClient) => void;
		onDelete: (client: ClientListClient) => void;
		onArchive: (client: ClientListClient) => void;
		onReactivate: (client: ClientListClient) => void;
		onClose: () => void;
	} = $props();
</script>

<ContextActionsMenu {x} {y}>
	<ClientActionsMenu
		{client}
		{onView}
		{onEdit}
		{onDelete}
		{onArchive}
		{onReactivate}
		onClose={onClose}
	/>
</ContextActionsMenu>
