<script module lang="ts">
	import type { ClientListClient } from './client-list-context.svelte';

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

	function clientToastLabel(client: {
		displayName?: string | null;
		legalName?: string | null;
		taxId?: string | null;
		id?: string | null;
	}) {
		return client.displayName || client.legalName || client.taxId || client.id || 'Cliente';
	}

	function clampMenuPosition(clientX: number, clientY: number, viewportWidth: number, viewportHeight: number) {
		const menuWidth = 224;
		const menuHeight = 260;
		const viewportPadding = 8;
		return {
			x: Math.min(Math.max(clientX, viewportPadding), viewportWidth - menuWidth - viewportPadding),
			y: Math.min(Math.max(clientY, viewportPadding), viewportHeight - menuHeight - viewportPadding)
		};
	}

	function clientMatchesFilters(client: ClientListClient, query: string, type: string, state: string) {
		const matchesSearch = clientMatchesSearch(client, query);
		const matchesType = type === 'todos' || client.type === type;
		const matchesState = state === 'todos' || String(client.isActive) === state;
		return matchesSearch && matchesType && matchesState;
	}
</script>

<script lang="ts">
	import { goto } from '$app/navigation';
	import { untrack } from 'svelte';
	import { useSearchParams } from 'runed/kit';
	import { toast } from 'svelte-sonner';
	import { Button } from '$lib/components/ui/button';
	import {
		CLIENT_COLUMNS,
		CLIENT_COLUMN_KEYS,
		REQUIRED_CLIENT_COLUMN_KEYS,
		type ClientColumnKey
	} from '$lib/clients.constants';
	import { archiveClient, deleteClient, getClientsListData, reactivateClient, saveClientColumns } from '$lib/clients.remote';
	import { CLIENTS_SEARCH_PARAMS_SCHEMA } from '$lib/clients.search-params';
	import {
		setClientListContext,
		type ClientActionPending,
		type ClientContextMenuState,
		type ClientListSearchParams
	} from './client-list-context.svelte';
	import ClientsActionDialogs from './clients-action-dialogs.svelte';
	import ClientsMenus from './clients-menus.svelte';
	import ClientsPagination from './clients-pagination.svelte';
	import ClientsTable from './clients-table.svelte';
	import ClientsToolbar from './clients-toolbar.svelte';

	let { initialSearchParams }: { initialSearchParams: ClientListSearchParams } = $props();
	const params = useSearchParams(CLIENTS_SEARCH_PARAMS_SCHEMA, { pushHistory: false, noScroll: true });

	type ClientsListData = Awaited<ReturnType<ReturnType<typeof getClientsListData>['run']>>;
	type Client = ClientsListData['clients'][number] & ClientListClient;

	const clientsListDataQuery = getClientsListData();

	let localVisibleColumns = $state<ClientColumnKey[] | null>(null);
	let columnsOpen = $state(false);
	let hoveredRowId = $state<string | null>(null);
	let hoveredActionsRowId = $state<string | null>(null);
	let actionMenuClientId = $state<string | null>(null);
	let contextMenu = $state<ClientContextMenuState | null>(null);
	let clientPendingDelete = $state<Client | null>(null);
	let clientPendingArchive = $state<Client | null>(null);
	let clientActionPending = $state<ClientActionPending>(null);
	let uiParams = $state({ ...untrack(() => initialSearchParams) });

	const visibleColumns: ClientColumnKey[] = $derived(localVisibleColumns ?? (clientsListDataQuery.current?.visibleColumns as ClientColumnKey[] | null | undefined) ?? CLIENT_COLUMN_KEYS);
	const visible = $derived(
		Object.fromEntries(CLIENT_COLUMNS.map(([key]) => [key, visibleColumns.includes(key)])) as Record<string, boolean>
	);
	const rows = $derived((clientsListDataQuery.current?.clients ?? []) as Client[]);
	const filteredResult = $derived(
		paginate(
			rows.filter((client) => clientMatchesFilters(client, uiParams.buscar, uiParams.tipo, uiParams.estado)),
			uiParams.pagina,
			uiParams.porPagina
		)
	);
	const tableRows = $derived(filteredResult.rows);
	const archiveActionLabel = $derived(clientPendingArchive?.isActive ? 'Archivar cliente' : 'Reactivar cliente');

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
	function openClientContextMenuAt(client: ClientListClient, clientX: number, clientY: number) {
		const { x, y } = clampMenuPosition(clientX, clientY, window.innerWidth, window.innerHeight);
		actionMenuClientId = null;
		contextMenu = { client, x, y };
	}
	function openClientContextMenu(client: ClientListClient, event: MouseEvent) {
		event.preventDefault();
		openClientContextMenuAt(client, event.clientX, event.clientY);
	}
	function closeClientMenus() {
		actionMenuClientId = null;
		contextMenu = null;
	}
	function viewClient(client: ClientListClient) {
		goto(`/panel/clientes/${client.id}`);
	}
	function editClient(client: ClientListClient) {
		goto(`/panel/clientes/${client.id}?editar=true`);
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

	setClientListContext({
		get clients() { return rows; },
		get tableRows() { return tableRows; },
		get visibleColumns() { return visibleColumns; },
		get visible() { return visible; },
		get columnsOpen() { return columnsOpen; },
		set columnsOpen(value) { columnsOpen = value; },
		get hoveredRowId() { return hoveredRowId; },
		set hoveredRowId(value) { hoveredRowId = value; },
		get hoveredActionsRowId() { return hoveredActionsRowId; },
		set hoveredActionsRowId(value) { hoveredActionsRowId = value; },
		get actionMenuClientId() { return actionMenuClientId; },
		get contextMenu() { return contextMenu; },
		get pagination() { return filteredResult.pagination; },
		get uiParams() { return uiParams; },
		get pendingDelete() { return clientPendingDelete; },
		set pendingDelete(value) { clientPendingDelete = value as Client | null; },
		get pendingArchive() { return clientPendingArchive; },
		set pendingArchive(value) { clientPendingArchive = value as Client | null; },
		get actionPending() { return clientActionPending; },
		set actionPending(value) { clientActionPending = value; },
		get archiveActionLabel() { return archiveActionLabel; },
		setParam,
		resetPage,
		isRequiredColumn,
		toggleColumn,
		formatValue: formatClientValue,
		openActionMenu(clientId) {
			contextMenu = null;
			actionMenuClientId = clientId;
		},
		closeActionMenu(clientId) {
			if (actionMenuClientId === clientId) actionMenuClientId = null;
		},
		openContextMenu: openClientContextMenu,
		openContextMenuAt: openClientContextMenuAt,
		closeMenus: closeClientMenus,
		viewClient,
		editClient,
		confirmDelete: confirmDeleteClient,
		confirmArchive: confirmArchiveClient,
		confirmReactivate: confirmReactivateClient,
		confirmArchiveOrReactivate: confirmArchiveOrReactivateClient
	});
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

	<ClientsToolbar />

	{#if clientsListDataQuery.loading}
		<div class="rounded-lg border p-6 text-sm text-muted-foreground">Cargando clientes...</div>
	{:else if clientsListDataQuery.error}
		<div class="rounded-lg border p-6 text-sm text-destructive">
			No se han podido cargar los clientes: {clientsListDataQuery.error.message}
		</div>
	{:else if clientsListDataQuery.current}
		<ClientsMenus />
		<ClientsTable />
		<ClientsPagination />
	{/if}

	<ClientsActionDialogs />
</main>
