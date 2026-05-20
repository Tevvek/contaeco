<script lang="ts">
	import ContextMenuController from '$lib/components/context-menu-controller.svelte';
	import type { ClientListClient } from './client-list-context.svelte';

	let {
		active,
		clients,
		onOpen,
		onClose
	}: {
		active: boolean;
		clients: ClientListClient[];
		onOpen: (client: ClientListClient, x: number, y: number) => void;
		onClose: () => void;
	} = $props();

	function clientAtPoint(x: number, y: number) {
		const row = [...document.querySelectorAll<HTMLElement>('[data-client-id]')].find((element) => {
			const rect = element.getBoundingClientRect();
			return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
		});
		const clientId = row?.dataset.clientId;
		return clientId ? (clients.find((client) => client.id === clientId) ?? null) : null;
	}
</script>

<ContextMenuController
	{active}
	getItemAtPoint={clientAtPoint}
	onOpen={(client, x, y) => onOpen(client as ClientListClient, x, y)}
	{onClose}
/>
