<script lang="ts">
	import { resolve } from '$app/paths';
	import ClientsTable from '$lib/components/clients/clients-table.svelte';
	import { Button } from '$lib/components/ui/button';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<main class="flex flex-col gap-4 p-4 md:p-6">
	<div class="flex flex-wrap items-center justify-between gap-3">
		<div>
			<h1 class="text-2xl font-semibold tracking-tight">Clientes</h1>
			<p class="text-sm text-muted-foreground">
				Gestiona clientes habituales para presupuestos y facturas.
			</p>
		</div>
		<Button href={resolve('/panel/clientes/nuevo')}>Añadir cliente</Button>
	</div>

	<ClientsTable initialSearchParams={data.initialSearchParams} />
</main>
