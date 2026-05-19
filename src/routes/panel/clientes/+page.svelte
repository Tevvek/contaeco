<script module lang="ts">
	const TYPE_LABELS: Record<string, string> = {
		company: 'Empresa',
		self_employed: 'Autónomo',
		individual: 'Particular'
	};

	const PAGE_SIZE_OPTIONS = [10, 20, 50];

	function normalize(value: string) {
		return value
			.normalize('NFD')
			.replace(/[\u0300-\u036f]/g, '')
			.toLowerCase();
	}

	function formatClientValue(client: Record<string, unknown>, key: string) {
		const value = client[key];
		if (key === 'type') return TYPE_LABELS[String(value)] ?? value;
		if (key === 'isActive') return value ? 'Sí' : 'No';
		return value ?? '—';
	}

	function clientMatchesSearch(client: Record<string, unknown>, query: string) {
		const q = normalize(query.trim());
		if (!q) return true;
		const type = String(client.type ?? '');
		const typeLabel = normalize(TYPE_LABELS[type] ?? type);
		return [
			client.displayName,
			client.legalName,
			client.taxId,
			client.email,
			client.phone,
			client.city,
			typeLabel
		].some((value) => normalize(String(value ?? '')).includes(q));
	}

	function paginate<T>(items: T[], page: number, perPage: number) {
		const safePerPage = PAGE_SIZE_OPTIONS.includes(perPage) ? perPage : PAGE_SIZE_OPTIONS[0];
		const total = items.length;
		const pageCount = Math.max(1, Math.ceil(total / safePerPage));
		const safePage = Math.min(Math.max(1, page), pageCount);
		return {
			rows: items.slice((safePage - 1) * safePerPage, safePage * safePerPage),
			pagination: { total, page: safePage, perPage: safePerPage, pageCount }
		};
	}
</script>

<script lang="ts">
	import { tick, untrack } from 'svelte';
	import { useSearchParams } from 'runed/kit';
	import { goto } from '$app/navigation';
	import { Button, buttonVariants } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { AlertDialog } from 'bits-ui';
	import { toast } from 'svelte-sonner';
	import LoaderCircleIcon from '@lucide/svelte/icons/loader-circle';
	import * as DropdownMenu from '$lib/components/ui/dropdown-menu';
	import * as Table from '$lib/components/ui/table';
	import {
		CLIENT_COLUMNS,
		CLIENT_COLUMN_KEYS,
		REQUIRED_CLIENT_COLUMN_KEYS,
		type ClientColumnKey
	} from '$lib/clients.constants';
	import { archiveClient, deleteClient, getClientsListData, reactivateClient, saveClientColumns } from '$lib/clients.remote';
	import { CLIENTS_SEARCH_PARAMS_SCHEMA } from '$lib/clients.search-params';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
	const params = useSearchParams(CLIENTS_SEARCH_PARAMS_SCHEMA, { pushHistory: false, noScroll: true });

	type ClientsListData = Awaited<ReturnType<ReturnType<typeof getClientsListData>['run']>>;
	type Client = ClientsListData['clients'][number];
	const clientsListDataQuery = getClientsListData();

	let localVisibleColumns = $state<ClientColumnKey[] | null>(null);
	let columnsOpen = $state(false);
	let hoveredRowId = $state<string | null>(null);
	let hoveredActionsRowId = $state<string | null>(null);
	let actionMenuClientId = $state<string | null>(null);
	let clientPendingDelete = $state<Client | null>(null);
	let clientPendingArchive = $state<Client | null>(null);
	let clientActionPending = $state<'delete' | 'archive' | 'reactivate' | null>(null);
	let deleteActionButtonRef = $state<HTMLButtonElement | HTMLAnchorElement | null>(null);
	let archiveActionButtonRef = $state<HTMLButtonElement | HTMLAnchorElement | null>(null);
	let deleteActionButtonWidth = $state<number | null>(null);
	let archiveActionButtonWidth = $state<number | null>(null);
	let archiveActionButtonWidthLabel = $state<string | null>(null);
	let uiParams = $state({ ...untrack(() => data.initialSearchParams) });

	const visibleColumns: ClientColumnKey[] = $derived(localVisibleColumns ?? (clientsListDataQuery.current?.visibleColumns as ClientColumnKey[] | null | undefined) ?? CLIENT_COLUMN_KEYS);
	const visible = $derived(
		Object.fromEntries(CLIENT_COLUMNS.map(([key]) => [key, visibleColumns.includes(key)])) as Record<string, boolean>
	);
	const archiveActionLabel = $derived(clientPendingArchive?.isActive ? 'Archivar cliente' : 'Reactivar cliente');
	const deleteActionButtonStyle = $derived(deleteActionButtonWidth ? `width: ${deleteActionButtonWidth}px;` : undefined);
	const archiveActionButtonStyle = $derived(archiveActionButtonWidth ? `width: ${archiveActionButtonWidth}px;` : undefined);

	$effect(() => {
		if (!clientPendingDelete || clientActionPending || deleteActionButtonWidth || !deleteActionButtonRef) return;

		void tick().then(() => {
			if (!clientPendingDelete || clientActionPending || deleteActionButtonWidth || !deleteActionButtonRef) return;
			deleteActionButtonWidth = deleteActionButtonRef.getBoundingClientRect().width;
		});
	});

	$effect(() => {
		if (!clientPendingArchive || clientActionPending || !archiveActionButtonRef) return;
		if (archiveActionButtonWidth && archiveActionButtonWidthLabel === archiveActionLabel) return;
		archiveActionButtonWidth = null;
		archiveActionButtonWidthLabel = archiveActionLabel;

		void tick().then(() => {
			if (!clientPendingArchive || clientActionPending || !archiveActionButtonRef) return;
			archiveActionButtonWidth = archiveActionButtonRef.getBoundingClientRect().width;
		});
	});

	function clientMatchesFilters(client: Client) {
		const matchesSearch = clientMatchesSearch(client, uiParams.buscar);
		const matchesType = uiParams.tipo === 'todos' || client.type === uiParams.tipo;
		const matchesState = uiParams.estado === 'todos' || String(client.isActive) === uiParams.estado;
		return matchesSearch && matchesType && matchesState;
	}

	const rows = $derived(clientsListDataQuery.current?.clients ?? []);
	const filteredResult = $derived(
		paginate(rows.filter(clientMatchesFilters), uiParams.pagina, uiParams.porPagina)
	);
	const tableRows = $derived(filteredResult.rows);

	function setParam<Key extends keyof typeof uiParams>(key: Key, value: (typeof uiParams)[Key]) {
		uiParams[key] = value;
		if (key === 'buscar') params.buscar = String(value);
		if (key === 'tipo') params.tipo = String(value);
		if (key === 'estado') params.estado = String(value);
		if (key === 'pagina') params.pagina = Number(value);
		if (key === 'porPagina') params.porPagina = Number(value);
	}
	function resetPage() {
		setParam('pagina', 1);
	}
	function isRequiredColumn(key: ClientColumnKey) {
		return (REQUIRED_CLIENT_COLUMN_KEYS as readonly ClientColumnKey[]).includes(key);
	}
	async function toggleColumn(key: ClientColumnKey, checked: boolean) {
		if (isRequiredColumn(key)) return;
		const next: ClientColumnKey[] = checked
			? CLIENT_COLUMN_KEYS.filter((columnKey) => columnKey === key || visibleColumns.includes(columnKey))
			: visibleColumns.filter((columnKey) => columnKey !== key);
		localVisibleColumns = next;
		await saveClientColumns(next);
	}

	function canDeleteClient(client: Client) {
		return client.canBeDeleted;
	}
	function clientToastLabel(client: Client) {
		return client.displayName || client.legalName || client.taxId || client.id || 'Cliente';
	}
	async function confirmDeleteClient() {
		if (!clientPendingDelete || clientActionPending) return;
		const clientLabel = clientToastLabel(clientPendingDelete);
		clientActionPending = 'delete';
		try {
			await deleteClient(clientPendingDelete.id);
			toast.success(`Cliente eliminado: ${clientLabel}`);
			clientPendingDelete = null;
		} catch (error) {
			toast.error(error instanceof Error ? error.message : `No se puede eliminar: ${clientLabel}`);
		} finally {
			clientActionPending = null;
		}
	}
	async function confirmArchiveClient() {
		if (!clientPendingArchive || clientActionPending) return;
		const clientLabel = clientToastLabel(clientPendingArchive);
		clientActionPending = 'archive';
		try {
			await archiveClient(clientPendingArchive.id);
			toast.success(`Cliente archivado: ${clientLabel}`);
			clientPendingArchive = null;
		} catch (error) {
			toast.error(error instanceof Error ? error.message : `No se puede archivar: ${clientLabel}`);
		} finally {
			clientActionPending = null;
		}
	}
	async function confirmReactivateClient() {
		if (!clientPendingArchive || clientActionPending) return;
		const clientLabel = clientToastLabel(clientPendingArchive);
		clientActionPending = 'reactivate';
		try {
			await reactivateClient(clientPendingArchive.id);
			toast.success(`Cliente reactivado: ${clientLabel}`);
			clientPendingArchive = null;
		} catch (error) {
			toast.error(error instanceof Error ? error.message : `No se puede reactivar: ${clientLabel}`);
		} finally {
			clientActionPending = null;
		}
	}
	async function confirmArchiveOrReactivateClient() {
		if (!clientPendingArchive) return;
		if (clientPendingArchive.isActive) await confirmArchiveClient();
		else await confirmReactivateClient();
	}
</script>

<main class="flex flex-col gap-4 p-4 md:p-6">
	<div class="flex flex-wrap items-center justify-between gap-3">
		<div>
			<h1 class="text-2xl font-semibold tracking-tight">Clientes</h1>
			<p class="text-sm text-muted-foreground">
				Gestiona clientes habituales para presupuestos y facturas.
			</p>
		</div>
		<Button onclick={() => goto('/panel/clientes/nuevo')}>Añadir cliente</Button>
	</div>

	<div class="flex flex-wrap items-center gap-2">
		<Input
			class="max-w-xs"
			aria-label="Buscar clientes"
			placeholder="Buscar clientes..."
			value={uiParams.buscar}
			oninput={(e) => {
				setParam('buscar', e.currentTarget.value);
				resetPage();
			}}
		/>
		<select
			class="w-44 rounded-md border border-input bg-background py-2 pr-9 pl-3 text-sm"
			aria-label="Filtrar por tipo de cliente"
			value={uiParams.tipo}
			onchange={(e) => {
				setParam('tipo', e.currentTarget.value);
				resetPage();
			}}
		>
			<option value="todos">Todos los tipos</option><option value="company">Empresas</option><option
				value="self_employed">Autónomos</option
			><option value="individual">Particulares</option>
		</select>
		<select
			class="w-36 rounded-md border border-input bg-background py-2 pr-9 pl-3 text-sm"
			aria-label="Filtrar por estado"
			value={uiParams.estado}
			onchange={(e) => {
				setParam('estado', e.currentTarget.value);
				resetPage();
			}}
		>
			<option value="todos">Todos</option><option value="true">Activos</option><option value="false"
				>Archivados</option
			>
		</select>
		<div class="ml-auto">
			<DropdownMenu.Root bind:open={columnsOpen}>
				<DropdownMenu.Trigger class={buttonVariants({ variant: 'outline' })}>Columnas</DropdownMenu.Trigger>
				<DropdownMenu.Content align="end" sideOffset={8} class="max-h-96 w-64 overflow-auto">
					<DropdownMenu.Label class="bg-popover sticky -top-1 z-20 -mx-1 -mt-1 border-b px-3 pt-3 pb-2 shadow-sm">Mostrar columnas</DropdownMenu.Label>
					{#each CLIENT_COLUMNS as [key, label]}
						<DropdownMenu.CheckboxItem
							closeOnSelect={false}
							checked={visible[key]}
							disabled={isRequiredColumn(key)}
							onCheckedChange={(v) => toggleColumn(key, v === true)}
							>{label}</DropdownMenu.CheckboxItem
						>
					{/each}
				</DropdownMenu.Content>
			</DropdownMenu.Root>
		</div>
	</div>

	{#if clientsListDataQuery.loading}
		<div class="rounded-lg border p-6 text-sm text-muted-foreground">Cargando clientes...</div>
	{:else if clientsListDataQuery.error}
		<div class="rounded-lg border p-6 text-sm text-destructive">
			No se han podido cargar los clientes: {clientsListDataQuery.error.message}
		</div>
	{:else if clientsListDataQuery.current}
		{#if actionMenuClientId}
			<button
				type="button"
				class="fixed inset-0 z-40 cursor-default bg-background/80 backdrop-blur-sm"
				aria-label="Cerrar acciones de cliente"
				onclick={() => (actionMenuClientId = null)}
			></button>
		{/if}
		<div class="overflow-x-auto rounded-lg border">
			<Table.Root>
				<Table.Header
					><tr class="border-b transition-colors">{#each CLIENT_COLUMNS as [key, label]}{#if visible[key]}<Table.Head
									>{label}</Table.Head
								>{/if}{/each}<Table.Head class="w-10 text-right"></Table.Head></tr
					></Table.Header
				>
				<Table.Body>
					{#each tableRows as client (client.id)}
						<tr
							class="cursor-pointer border-b transition-colors {actionMenuClientId === client.id ? 'relative z-50 bg-background shadow-sm' : ''} {hoveredRowId === client.id && hoveredActionsRowId !== client.id && actionMenuClientId !== client.id ? 'bg-muted/50' : ''}"
							onmouseenter={() => (hoveredRowId = client.id)}
							onmouseleave={() => {
								hoveredRowId = null;
								hoveredActionsRowId = null;
							}}
							onclick={() => goto(`/panel/clientes/${client.id}`)}
						>
							{#each CLIENT_COLUMNS as [key]}
								{#if visible[key]}<Table.Cell class="whitespace-nowrap"
										>{formatClientValue(client, key)}</Table.Cell
									>{/if}
							{/each}
							<Table.Cell
								class="text-right"
								onmouseenter={() => (hoveredActionsRowId = client.id)}
								onmouseleave={() => (hoveredActionsRowId = null)}
								onclick={(event) => event.stopPropagation()}
							>
								<DropdownMenu.Root
									open={actionMenuClientId === client.id}
									onOpenChange={(open) => {
										actionMenuClientId = open ? client.id : actionMenuClientId === client.id ? null : actionMenuClientId;
									}}
								>
									<DropdownMenu.Trigger
										class={buttonVariants({ variant: 'ghost', size: 'icon' })}
										aria-label={`Acciones para ${client.displayName}`}
									>
										⋮
									</DropdownMenu.Trigger>
									<DropdownMenu.Content align="end" sideOffset={6} class="w-56">
										<DropdownMenu.Item
											onSelect={(event) => {
												event.preventDefault();
												goto(`/panel/clientes/${client.id}`);
											}}>Ver cliente</DropdownMenu.Item
										>
										<DropdownMenu.Item
											onSelect={(event) => {
												event.preventDefault();
												goto(`/panel/clientes/${client.id}?editar=true`);
											}}>Editar cliente</DropdownMenu.Item
										>
										<DropdownMenu.Item disabled>Crear factura</DropdownMenu.Item>
										<DropdownMenu.Item disabled>Crear presupuesto</DropdownMenu.Item>
										<DropdownMenu.Item
											disabled={!client.email}
											onSelect={(event) => {
												if (!client.email) return;
												event.preventDefault();
												window.location.href = `mailto:${client.email}`;
											}}>Enviar email</DropdownMenu.Item
										>
										<DropdownMenu.Separator />
										{#if canDeleteClient(client)}
											<DropdownMenu.Item
												variant="destructive"
												onSelect={() => {
													clientPendingDelete = client;
												}}>Eliminar cliente</DropdownMenu.Item
											>
										{:else}
											<DropdownMenu.Item
												variant="destructive"
												onSelect={() => {
													clientPendingArchive = client;
												}}>{client.isActive ? 'Archivar cliente' : 'Reactivar cliente'}</DropdownMenu.Item
											>
										{/if}
									</DropdownMenu.Content>
								</DropdownMenu.Root>
							</Table.Cell>
						</tr>
					{:else}
						<Table.Row>
							<Table.Cell colspan={visibleColumns.length} class="py-8 text-center text-muted-foreground">
								No hay clientes que coincidan con los filtros.
							</Table.Cell>
						</Table.Row>
					{/each}
				</Table.Body>
			</Table.Root>
		</div>

		<div class="flex flex-wrap items-center justify-between gap-3 text-sm">
			<div class="text-muted-foreground">
				{filteredResult.pagination.total} cliente(s). {tableRows.length} visibles en esta página.
			</div>
			<div class="flex items-center gap-2">
				<span>Clientes por página</span>
				<select
					class="w-20 rounded-md border border-input bg-background py-1 pr-8 pl-2"
					aria-label="Clientes por página"
					value={uiParams.porPagina}
					onchange={(e) => {
						setParam('porPagina', Number(e.currentTarget.value));
						resetPage();
					}}
					>{#each PAGE_SIZE_OPTIONS as option}<option value={option}>{option}</option>{/each}</select
				>
				<Button
					variant="outline"
					size="sm"
					disabled={filteredResult.pagination.page <= 1}
					onclick={() => setParam('pagina', filteredResult.pagination.page - 1)}>Anterior</Button
				>
				<span>Página {filteredResult.pagination.page} de {filteredResult.pagination.pageCount}</span
				>
				<Button
					variant="outline"
					size="sm"
					disabled={filteredResult.pagination.page >= filteredResult.pagination.pageCount}
					onclick={() => setParam('pagina', filteredResult.pagination.page + 1)}>Siguiente</Button
				>
			</div>
		</div>
	{/if}

	<AlertDialog.Root open={!!clientPendingDelete} onOpenChange={(open) => { if (!open && !clientActionPending) clientPendingDelete = null; }}>
		<AlertDialog.Portal>
			<AlertDialog.Overlay class="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm" onclick={() => { if (!clientActionPending) clientPendingDelete = null; }} />
			<AlertDialog.Content class="fixed top-1/2 left-1/2 z-50 grid w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 gap-4 rounded-lg border bg-background p-6 shadow-lg">
				<AlertDialog.Title class="text-lg font-semibold">Eliminar cliente</AlertDialog.Title>
				<AlertDialog.Description class="text-sm text-muted-foreground">
					Estás a punto de eliminar a {clientPendingDelete?.displayName}. No hay facturas ni presupuestos pendientes para este cliente, por lo que podemos eliminarlo. Si quieres usarlo de nuevo más adelante, tendrás que crearlo otra vez.
				</AlertDialog.Description>
				<div class="flex justify-end gap-2">
					<AlertDialog.Cancel class={buttonVariants({ variant: 'outline' })} disabled={!!clientActionPending}>Cancelar</AlertDialog.Cancel>
					<Button
						bind:ref={deleteActionButtonRef}
						style={deleteActionButtonStyle}
						variant="destructive"
						disabled={!!clientActionPending}
						onclick={confirmDeleteClient}
					>
						{#if clientActionPending === 'delete'}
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

	<AlertDialog.Root open={!!clientPendingArchive} onOpenChange={(open) => { if (!open && !clientActionPending) clientPendingArchive = null; }}>
		<AlertDialog.Portal>
			<AlertDialog.Overlay class="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm" onclick={() => { if (!clientActionPending) clientPendingArchive = null; }} />
			<AlertDialog.Content class="fixed top-1/2 left-1/2 z-50 grid w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 gap-4 rounded-lg border bg-background p-6 shadow-lg">
				<AlertDialog.Title class="text-lg font-semibold">
					{clientPendingArchive?.isActive ? 'Archivar cliente' : 'Reactivar cliente'}
				</AlertDialog.Title>
				<AlertDialog.Description class="text-sm text-muted-foreground">
					No podemos eliminar a {clientPendingArchive?.displayName} porque ya tiene presupuestos o facturas asociados. Lo más seguro es {clientPendingArchive?.isActive ? 'archivarlo para esconderlo de los listados habituales' : 'reactivarlo para volver a usarlo'} sin perder su historial.
				</AlertDialog.Description>
				<div class="flex justify-end gap-2">
					<AlertDialog.Cancel class={buttonVariants({ variant: 'outline' })} disabled={!!clientActionPending}>Cancelar</AlertDialog.Cancel>
					<Button
						bind:ref={archiveActionButtonRef}
						style={archiveActionButtonStyle}
						variant="destructive"
						disabled={!!clientActionPending}
						onclick={confirmArchiveOrReactivateClient}
					>
						{#if clientActionPending === 'archive' || clientActionPending === 'reactivate'}
							<LoaderCircleIcon class="size-4 animate-spin" />
							<span class="sr-only">Procesando</span>
						{:else}
							{archiveActionLabel}
						{/if}
					</Button>
				</div>
			</AlertDialog.Content>
		</AlertDialog.Portal>
	</AlertDialog.Root>
</main>
