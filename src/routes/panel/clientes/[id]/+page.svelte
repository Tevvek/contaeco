<script lang="ts">
	import { page } from '$app/state';
	import { getClientsListData } from '$lib/clients.remote';

	const clientsListDataQuery = getClientsListData();
	const client = $derived(
		clientsListDataQuery.current?.clients.find((client) => client.id === page.params.id) ?? null
	);
</script>

<main class="flex flex-col gap-4 p-4 md:p-6">
	{#if clientsListDataQuery.loading}
		<div class="rounded-lg border p-6 text-sm text-muted-foreground">Cargando cliente...</div>
	{:else if clientsListDataQuery.error}
		<div class="rounded-lg border p-6 text-sm text-destructive">
			No se ha podido cargar el cliente: {clientsListDataQuery.error.message}
		</div>
	{:else if client}
		<h1 class="text-2xl font-semibold tracking-tight">Cliente: {client.displayName}</h1>
	{:else}
		<div class="rounded-lg border p-6 text-sm text-muted-foreground">Cliente no encontrado.</div>
	{/if}
</main>
