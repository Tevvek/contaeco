<script lang="ts">
	import ActionsMenu from '$lib/components/actions-menu.svelte';
	import type { ActionMenuEntry } from '$lib/components/actions-menu';
	import type { ClientListClient } from './client-list-context.svelte';

	let {
		client,
		onView,
		onEdit,
		onDelete,
		onArchive,
		onReactivate,
		onClose
	}: {
		client: ClientListClient;
		onView: (client: ClientListClient) => void;
		onEdit: (client: ClientListClient) => void;
		onDelete: (client: ClientListClient) => void;
		onArchive: (client: ClientListClient) => void;
		onReactivate: (client: ClientListClient) => void;
		onClose?: () => void;
	} = $props();

	const actions = $derived.by<ActionMenuEntry[]>(() => [
		{ label: 'Ver cliente', onSelect: () => onView(client) },
		{ label: 'Editar cliente', onSelect: () => onEdit(client) },
		{ label: 'Crear factura', disabled: true },
		{ label: 'Crear presupuesto', disabled: true },
		{
			label: 'Enviar email',
			disabled: !client.email,
			onSelect: () => {
				if (!client.email) return;
				window.location.href = `mailto:${client.email}`;
			}
		},
		{ type: 'separator' },
		client.canBeDeleted
			? { label: 'Eliminar cliente', variant: 'destructive', onSelect: () => onDelete(client) }
			: {
					label: client.isActive ? 'Archivar cliente' : 'Reactivar cliente',
					variant: 'destructive',
					onSelect: () => (client.isActive ? onArchive(client) : onReactivate(client))
				}
	]);
</script>

<ActionsMenu items={actions} onSelect={onClose} />
