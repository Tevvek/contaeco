<script lang="ts">
	import { tick } from 'svelte';
	import { AlertDialog } from 'bits-ui';
	import LoaderCircleIcon from '@lucide/svelte/icons/loader-circle';
	import { Button, buttonVariants } from '$lib/components/ui/button';
	import { getClientListContext } from './client-list-context.svelte';

	const list = getClientListContext();

	let deleteActionButtonRef = $state<HTMLButtonElement | HTMLAnchorElement | null>(null);
	let archiveActionButtonRef = $state<HTMLButtonElement | HTMLAnchorElement | null>(null);
	let deleteActionButtonWidth = $state<number | null>(null);
	let archiveActionButtonWidth = $state<number | null>(null);
	let archiveActionButtonWidthLabel = $state<string | null>(null);

	const deleteActionButtonStyle = $derived(deleteActionButtonWidth ? `width: ${deleteActionButtonWidth}px;` : undefined);
	const archiveActionButtonStyle = $derived(archiveActionButtonWidth ? `width: ${archiveActionButtonWidth}px;` : undefined);

	$effect(() => {
		if (!list.pendingDelete || list.actionPending || deleteActionButtonWidth || !deleteActionButtonRef) return;

		void tick().then(() => {
			if (!list.pendingDelete || list.actionPending || deleteActionButtonWidth || !deleteActionButtonRef) return;
			deleteActionButtonWidth = deleteActionButtonRef.getBoundingClientRect().width;
		});
	});

	$effect(() => {
		if (!list.pendingArchive || list.actionPending || !archiveActionButtonRef) return;
		if (archiveActionButtonWidth && archiveActionButtonWidthLabel === list.archiveActionLabel) return;
		archiveActionButtonWidth = null;
		archiveActionButtonWidthLabel = list.archiveActionLabel;

		void tick().then(() => {
			if (!list.pendingArchive || list.actionPending || !archiveActionButtonRef) return;
			archiveActionButtonWidth = archiveActionButtonRef.getBoundingClientRect().width;
		});
	});
</script>

<AlertDialog.Root open={!!list.pendingDelete} onOpenChange={(open) => { if (!open && !list.actionPending) list.pendingDelete = null; }}>
	<AlertDialog.Portal>
		<AlertDialog.Overlay class="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm" onclick={() => { if (!list.actionPending) list.pendingDelete = null; }} />
		<AlertDialog.Content class="fixed top-1/2 left-1/2 z-50 grid w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 gap-4 rounded-lg border bg-background p-6 shadow-lg">
			<AlertDialog.Title class="text-lg font-semibold">Eliminar cliente</AlertDialog.Title>
			<AlertDialog.Description class="text-sm text-muted-foreground">
				Estás a punto de eliminar a {list.pendingDelete?.displayName}. No hay facturas ni presupuestos pendientes para este cliente, por lo que podemos eliminarlo. Si quieres usarlo de nuevo más adelante, tendrás que crearlo otra vez.
			</AlertDialog.Description>
			<div class="flex justify-end gap-2">
				<AlertDialog.Cancel class={buttonVariants({ variant: 'outline' })} disabled={!!list.actionPending}>Cancelar</AlertDialog.Cancel>
				<Button
					bind:ref={deleteActionButtonRef}
					style={deleteActionButtonStyle}
					variant="destructive"
					disabled={!!list.actionPending}
					onclick={list.confirmDelete}
				>
					{#if list.actionPending === 'delete'}
						<LoaderCircleIcon class="size-4 animate-spin" />
						<span class="sr-only">Eliminando</span>
					{:else}
						Eliminar cliente
					{/if}
				</Button>
			</div>
		</AlertDialog.Content>
	</AlertDialog.Portal>
</AlertDialog.Root>

<AlertDialog.Root open={!!list.pendingArchive} onOpenChange={(open) => { if (!open && !list.actionPending) list.pendingArchive = null; }}>
	<AlertDialog.Portal>
		<AlertDialog.Overlay class="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm" onclick={() => { if (!list.actionPending) list.pendingArchive = null; }} />
		<AlertDialog.Content class="fixed top-1/2 left-1/2 z-50 grid w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 gap-4 rounded-lg border bg-background p-6 shadow-lg">
			<AlertDialog.Title class="text-lg font-semibold">
				{list.pendingArchive?.isActive ? 'Archivar cliente' : 'Reactivar cliente'}
			</AlertDialog.Title>
			<AlertDialog.Description class="text-sm text-muted-foreground">
				No podemos eliminar a {list.pendingArchive?.displayName} porque ya tiene presupuestos o facturas asociados. Lo más seguro es {list.pendingArchive?.isActive ? 'archivarlo para esconderlo de los listados habituales' : 'reactivarlo para volver a usarlo'} sin perder su historial.
			</AlertDialog.Description>
			<div class="flex justify-end gap-2">
				<AlertDialog.Cancel class={buttonVariants({ variant: 'outline' })} disabled={!!list.actionPending}>Cancelar</AlertDialog.Cancel>
				<Button
					bind:ref={archiveActionButtonRef}
					style={archiveActionButtonStyle}
					variant="destructive"
					disabled={!!list.actionPending}
					onclick={list.confirmArchiveOrReactivate}
				>
					{#if list.actionPending === 'archive' || list.actionPending === 'reactivate'}
						<LoaderCircleIcon class="size-4 animate-spin" />
						<span class="sr-only">Procesando</span>
					{:else}
						{list.archiveActionLabel}
					{/if}
				</Button>
			</div>
		</AlertDialog.Content>
	</AlertDialog.Portal>
</AlertDialog.Root>
