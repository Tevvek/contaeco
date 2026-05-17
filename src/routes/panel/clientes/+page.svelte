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
	import { useSearchParams, createSearchParamsSchema } from 'runed/kit';
	import { goto } from '$app/navigation';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import * as DropdownMenu from '$lib/components/ui/dropdown-menu';
	import * as Table from '$lib/components/ui/table';
	import {
		CLIENT_COLUMNS,
		CLIENT_COLUMN_KEYS,
		REQUIRED_CLIENT_COLUMN_KEYS,
		type ClientColumnKey
	} from '$lib/clients.constants';
	import { getClientsListData, saveClientColumns } from '$lib/clients.remote';

	const schema = createSearchParamsSchema({
		buscar: { type: 'string', default: '' },
		tipo: { type: 'string', default: 'todos' },
		estado: { type: 'string', default: 'todos' },
		pagina: { type: 'number', default: 1 },
		porPagina: { type: 'number', default: 10 }
	});
	const params = useSearchParams(schema, { pushHistory: false, noScroll: true });

	type ClientsListData = Awaited<ReturnType<ReturnType<typeof getClientsListData>['run']>>;
	type Client = ClientsListData['clients'][number];
	const clientsListDataQuery = getClientsListData();

	let localVisibleColumns = $state<ClientColumnKey[] | null>(null);
	let columnsOpen = $state(false);
	let hoveredRowId = $state<string | null>(null);
	let hoveredActionsRowId = $state<string | null>(null);
	let actionMenuClientId = $state<string | null>(null);

	const visibleColumns: ClientColumnKey[] = $derived(localVisibleColumns ?? (clientsListDataQuery.current?.visibleColumns as ClientColumnKey[] | null | undefined) ?? CLIENT_COLUMN_KEYS);
	const visible = $derived(
		Object.fromEntries(CLIENT_COLUMNS.map(([key]) => [key, visibleColumns.includes(key)])) as Record<string, boolean>
	);

	function clientMatchesFilters(client: Client) {
		const matchesSearch = clientMatchesSearch(client, params.buscar);
		const matchesType = params.tipo === 'todos' || client.type === params.tipo;
		const matchesState = params.estado === 'todos' || String(client.isActive) === params.estado;
		return matchesSearch && matchesType && matchesState;
	}

	const rows = $derived(clientsListDataQuery.current?.clients ?? []);
	const filteredResult = $derived(
		paginate(rows.filter(clientMatchesFilters), params.pagina, params.porPagina)
	);
	const tableRows = $derived(filteredResult.rows);

	function resetPage() {
		params.pagina = 1;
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
			value={params.buscar}
			oninput={(e) => {
				params.buscar = e.currentTarget.value;
				resetPage();
			}}
		/>
		<select
			class="w-44 rounded-md border border-input bg-background py-2 pr-9 pl-3 text-sm"
			aria-label="Filtrar por tipo de cliente"
			value={params.tipo}
			onchange={(e) => {
				params.tipo = e.currentTarget.value;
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
			value={params.estado}
			onchange={(e) => {
				params.estado = e.currentTarget.value;
				resetPage();
			}}
		>
			<option value="todos">Todos</option><option value="true">Activos</option><option value="false"
				>Archivados</option
			>
		</select>
		<div class="ml-auto">
			<DropdownMenu.Root bind:open={columnsOpen}>
				<DropdownMenu.Trigger><Button variant="outline">Columnas</Button></DropdownMenu.Trigger>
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
				class="fixed inset-0 z-40 cursor-default bg-background/70 backdrop-blur-[1px]"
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
									<DropdownMenu.Trigger>
										<Button variant="ghost" size="icon" aria-label={`Acciones para ${client.displayName}`}>
											⋮
										</Button>
									</DropdownMenu.Trigger>
									<DropdownMenu.Content align="end" sideOffset={6} class="w-56">
										<DropdownMenu.Item disabled>Ver detalle</DropdownMenu.Item>
										<DropdownMenu.Item disabled>Editar cliente</DropdownMenu.Item>
										<DropdownMenu.Item disabled>Crear factura</DropdownMenu.Item>
										<DropdownMenu.Item disabled>Crear presupuesto</DropdownMenu.Item>
										<DropdownMenu.Item disabled>Copiar NIF/CIF</DropdownMenu.Item>
										<DropdownMenu.Item disabled>Copiar email</DropdownMenu.Item>
										<DropdownMenu.Separator />
										<DropdownMenu.Item disabled>
											{client.isActive ? 'Archivar cliente' : 'Reactivar cliente'}
										</DropdownMenu.Item>
										<DropdownMenu.Item disabled variant="destructive">
											Eliminar cliente
										</DropdownMenu.Item>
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
					bind:value={params.porPagina}
					onchange={resetPage}
					>{#each PAGE_SIZE_OPTIONS as option}<option value={option}>{option}</option>{/each}</select
				>
				<Button
					variant="outline"
					size="sm"
					disabled={filteredResult.pagination.page <= 1}
					onclick={() => (params.pagina = filteredResult.pagination.page - 1)}>Anterior</Button
				>
				<span>Página {filteredResult.pagination.page} de {filteredResult.pagination.pageCount}</span
				>
				<Button
					variant="outline"
					size="sm"
					disabled={filteredResult.pagination.page >= filteredResult.pagination.pageCount}
					onclick={() => (params.pagina = filteredResult.pagination.page + 1)}>Siguiente</Button
				>
			</div>
		</div>
	{/if}
</main>
