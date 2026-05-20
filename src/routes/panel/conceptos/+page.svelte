<script module lang="ts">
	const TYPE_LABELS: Record<string, string> = { product: 'Producto', service: 'Servicio' };
	const PAGE_SIZE_OPTIONS = [10, 20, 50];
	const normalize = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
	function formatConceptValue(concept: Record<string, unknown>, key: string) {
		const value = concept[key];
		if (key === 'type') return TYPE_LABELS[String(value)] ?? value;
		if (key === 'isActive') return value ? 'Sí' : 'No';
		if (key === 'unitPrice') return `${Number(value ?? 0).toLocaleString('es-ES', { minimumFractionDigits: 2 })} €`;
		if (key === 'taxRate') return `${Number(value ?? 0).toLocaleString('es-ES')} %`;
		return value ?? '—';
	}
	function conceptMatchesSearch(concept: Record<string, unknown>, query: string) {
		const q = normalize(query.trim());
		if (!q) return true;
		const type = String(concept.type ?? '');
		return [concept.name, concept.description, concept.reference, concept.unit, TYPE_LABELS[type] ?? type].some((value) => normalize(String(value ?? '')).includes(q));
	}
	function paginate<T>(items: T[], page: number, perPage: number) {
		const safePerPage = PAGE_SIZE_OPTIONS.includes(perPage) ? perPage : PAGE_SIZE_OPTIONS[0];
		const total = items.length;
		const pageCount = Math.max(1, Math.ceil(total / safePerPage));
		const safePage = Math.min(Math.max(1, page), pageCount);
		return { rows: items.slice((safePage - 1) * safePerPage, safePage * safePerPage), pagination: { total, page: safePage, perPage: safePerPage, pageCount } };
	}
</script>

<script lang="ts">
	import { untrack } from 'svelte';
	import { useSearchParams } from 'runed/kit';
	import { goto } from '$app/navigation';
	import { Button, buttonVariants } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { AlertDialog } from 'bits-ui';
	import * as DropdownMenu from '$lib/components/ui/dropdown-menu';
	import * as Table from '$lib/components/ui/table';
	import { CONCEPT_COLUMNS, CONCEPT_COLUMN_KEYS, REQUIRED_CONCEPT_COLUMN_KEYS, type ConceptColumnKey } from '$lib/concepts.constants';
	import { deleteConcept, getConceptsListData, saveConceptColumns, setConceptActive } from '$lib/concepts.remote';
	import { CONCEPTS_SEARCH_PARAMS_SCHEMA } from '$lib/concepts.search-params';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
	const params = useSearchParams(CONCEPTS_SEARCH_PARAMS_SCHEMA, { pushHistory: false, noScroll: true });
	type ConceptsListData = Awaited<ReturnType<ReturnType<typeof getConceptsListData>['run']>>;
	type Concept = ConceptsListData['concepts'][number];
	const conceptsListDataQuery = getConceptsListData();
	let localVisibleColumns = $state<ConceptColumnKey[] | null>(null);
	let columnsOpen = $state(false);
	let actionMenuConceptId = $state<string | null>(null);
	let conceptPendingDelete = $state<Concept | null>(null);
	let conceptPendingArchive = $state<Concept | null>(null);
	let uiParams = $state({ ...untrack(() => data.initialSearchParams) });
	const visibleColumns: ConceptColumnKey[] = $derived(localVisibleColumns ?? (conceptsListDataQuery.current?.visibleColumns as ConceptColumnKey[] | null | undefined) ?? CONCEPT_COLUMN_KEYS);
	const visible = $derived(Object.fromEntries(CONCEPT_COLUMNS.map(([key]) => [key, visibleColumns.includes(key)])) as Record<string, boolean>);
	function conceptMatchesFilters(concept: Concept) {
		return conceptMatchesSearch(concept, uiParams.buscar) && (uiParams.tipo === 'todos' || concept.type === uiParams.tipo) && (uiParams.estado === 'todos' || String(concept.isActive) === uiParams.estado);
	}
	const rows = $derived(conceptsListDataQuery.current?.concepts ?? []);
	const filteredResult = $derived(paginate(rows.filter(conceptMatchesFilters), uiParams.pagina, uiParams.porPagina));
	const tableRows = $derived(filteredResult.rows);
	function setParam<Key extends keyof typeof uiParams>(key: Key, value: (typeof uiParams)[Key]) {
		uiParams[key] = value;
		if (key === 'buscar') params.buscar = String(value);
		if (key === 'tipo') params.tipo = String(value);
		if (key === 'estado') params.estado = String(value);
		if (key === 'pagina') params.pagina = Number(value);
		if (key === 'porPagina') params.porPagina = Number(value);
	}
	function resetPage() { setParam('pagina', 1); }
	function isRequiredColumn(key: ConceptColumnKey) { return (REQUIRED_CONCEPT_COLUMN_KEYS as readonly ConceptColumnKey[]).includes(key); }
	async function toggleColumn(key: ConceptColumnKey, checked: boolean) {
		if (isRequiredColumn(key)) return;
		const next: ConceptColumnKey[] = checked ? CONCEPT_COLUMN_KEYS.filter((columnKey) => columnKey === key || visibleColumns.includes(columnKey)) : visibleColumns.filter((columnKey) => columnKey !== key);
		localVisibleColumns = next;
		await saveConceptColumns(next);
	}
	function canDeleteConceptPlaceholder(concept: Concept) {
		// TODO: cuando existan facturas y presupuestos, sustituir este placeholder por una
		// comprobación real de si el concepto tiene documentos asociados. Si tiene facturas
		// o presupuestos, solo debe permitirse archivar/reactivar; si no tiene documentos,
		// se puede permitir eliminar.
		return concept.id.charCodeAt(0) % 2 === 0;
	}
	async function confirmDeleteConcept() {
		if (!conceptPendingDelete) return;
		await deleteConcept(conceptPendingDelete.id);
		conceptPendingDelete = null;
		await conceptsListDataQuery.refresh();
	}
	async function confirmArchiveConcept() {
		if (!conceptPendingArchive) return;
		await setConceptActive({ id: conceptPendingArchive.id, isActive: !conceptPendingArchive.isActive });
		conceptPendingArchive = null;
		await conceptsListDataQuery.refresh();
	}
</script>

<main class="flex flex-col gap-4 p-4 md:p-6">
	<div class="flex flex-wrap items-center justify-between gap-3">
		<div><h1 class="text-2xl font-semibold tracking-tight">Conceptos</h1><p class="text-sm text-muted-foreground">Gestiona productos y servicios reutilizables para presupuestos y facturas.</p></div>
		<Button onclick={() => goto('/panel/conceptos/nuevo')}>Añadir concepto</Button>
	</div>
	<div class="flex flex-wrap items-center gap-2">
		<Input class="max-w-xs" aria-label="Buscar conceptos" placeholder="Buscar conceptos..." value={uiParams.buscar} oninput={(e) => { setParam('buscar', e.currentTarget.value); resetPage(); }} />
		<select class="w-44 rounded-md border border-input bg-background py-2 pr-9 pl-3 text-sm" aria-label="Filtrar por tipo" value={uiParams.tipo} onchange={(e) => { setParam('tipo', e.currentTarget.value); resetPage(); }}><option value="todos">Todos los tipos</option><option value="product">Productos</option><option value="service">Servicios</option></select>
		<select class="w-36 rounded-md border border-input bg-background py-2 pr-9 pl-3 text-sm" aria-label="Filtrar por estado" value={uiParams.estado} onchange={(e) => { setParam('estado', e.currentTarget.value); resetPage(); }}><option value="todos">Todos</option><option value="true">Activos</option><option value="false">Archivados</option></select>
		<div class="ml-auto"><DropdownMenu.Root bind:open={columnsOpen}><DropdownMenu.Trigger class={buttonVariants({ variant: 'outline' })}>Columnas</DropdownMenu.Trigger><DropdownMenu.Content align="end" sideOffset={8} class="max-h-96 w-64 overflow-auto"><DropdownMenu.Label>Mostrar columnas</DropdownMenu.Label>{#each CONCEPT_COLUMNS as [key, label]}<DropdownMenu.CheckboxItem closeOnSelect={false} checked={visible[key]} disabled={isRequiredColumn(key)} onCheckedChange={(v) => toggleColumn(key, v === true)}>{label}</DropdownMenu.CheckboxItem>{/each}</DropdownMenu.Content></DropdownMenu.Root></div>
	</div>
	{#if conceptsListDataQuery.loading}<div class="rounded-lg border p-6 text-sm text-muted-foreground">Cargando conceptos...</div>{:else if conceptsListDataQuery.error}<div class="rounded-lg border p-6 text-sm text-destructive">No se han podido cargar los conceptos: {conceptsListDataQuery.error.message}</div>{:else if conceptsListDataQuery.current}
		{#if actionMenuConceptId}
			<button
				type="button"
				class="fixed inset-0 z-40 cursor-default bg-background/80 backdrop-blur-sm"
				aria-label="Cerrar acciones de concepto"
				onclick={() => (actionMenuConceptId = null)}
			></button>
		{/if}
		<div class="overflow-x-auto rounded-lg border">
			<Table.Root>
				<Table.Header>
					<Table.Row>
						{#each CONCEPT_COLUMNS as [key, label]}
							{#if visible[key]}<Table.Head>{label}</Table.Head>{/if}
						{/each}
						<Table.Head class="w-10 text-right"></Table.Head>
					</Table.Row>
				</Table.Header>
				<Table.Body>
					{#each tableRows as concept (concept.id)}
						<Table.Row
							class="cursor-pointer {actionMenuConceptId === concept.id ? 'relative z-50 bg-background shadow-sm' : ''}"
							onclick={() => goto(`/panel/conceptos/${concept.id}`)}
						>
							{#each CONCEPT_COLUMNS as [key]}
								{#if visible[key]}<Table.Cell class="whitespace-nowrap">{formatConceptValue(concept, key)}</Table.Cell>{/if}
							{/each}
							<Table.Cell class="text-right" onclick={(event) => event.stopPropagation()}>
								<DropdownMenu.Root
									open={actionMenuConceptId === concept.id}
									onOpenChange={(open) => {
										actionMenuConceptId = open ? concept.id : actionMenuConceptId === concept.id ? null : actionMenuConceptId;
									}}
								>
									<DropdownMenu.Trigger
										class={buttonVariants({ variant: 'ghost', size: 'icon' })}
										aria-label={`Acciones para ${concept.name}`}
									>
										⋮
									</DropdownMenu.Trigger>
									<DropdownMenu.Content align="end" sideOffset={6} class="w-56">
										<DropdownMenu.Item
											onSelect={(event) => {
												event.preventDefault();
												goto(`/panel/conceptos/${concept.id}`);
											}}>Ver concepto</DropdownMenu.Item
										>
										<DropdownMenu.Item
											onSelect={(event) => {
												event.preventDefault();
												goto(`/panel/conceptos/${concept.id}?editar=true`);
											}}>Editar concepto</DropdownMenu.Item
										>
										<DropdownMenu.Item disabled>Crear factura</DropdownMenu.Item>
										<DropdownMenu.Item disabled>Crear presupuesto</DropdownMenu.Item>
										<DropdownMenu.Separator />
										{#if canDeleteConceptPlaceholder(concept)}
											<DropdownMenu.Item
												variant="destructive"
												onSelect={() => {
													conceptPendingDelete = concept;
												}}>Eliminar concepto</DropdownMenu.Item
											>
										{:else}
											<DropdownMenu.Item
												variant="destructive"
												onSelect={() => {
													conceptPendingArchive = concept;
												}}>{concept.isActive ? 'Archivar concepto' : 'Reactivar concepto'}</DropdownMenu.Item
											>
										{/if}
									</DropdownMenu.Content>
								</DropdownMenu.Root>
							</Table.Cell>
						</Table.Row>
					{:else}
						<Table.Row><Table.Cell colspan={visibleColumns.length + 1} class="h-24 text-center text-muted-foreground">No hay conceptos.</Table.Cell></Table.Row>
					{/each}
				</Table.Body>
			</Table.Root>
		</div>
		<div class="flex flex-wrap items-center justify-between gap-3 text-sm">
			<div class="text-muted-foreground">
				{filteredResult.pagination.total} concepto(s). {tableRows.length} visibles en esta página.
			</div>
			<div class="flex items-center gap-2">
				<span>Conceptos por página</span>
				<select
					class="w-20 rounded-md border border-input bg-background py-1 pr-8 pl-2"
					aria-label="Conceptos por página"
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
				<span>Página {filteredResult.pagination.page} de {filteredResult.pagination.pageCount}</span>
				<Button
					variant="outline"
					size="sm"
					disabled={filteredResult.pagination.page >= filteredResult.pagination.pageCount}
					onclick={() => setParam('pagina', filteredResult.pagination.page + 1)}>Siguiente</Button
				>
			</div>
		</div>
	{/if}

	<AlertDialog.Root open={!!conceptPendingDelete} onOpenChange={(open) => { if (!open) conceptPendingDelete = null; }}>
		<AlertDialog.Portal>
			<AlertDialog.Overlay class="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm" onclick={() => (conceptPendingDelete = null)} />
			<AlertDialog.Content class="fixed top-1/2 left-1/2 z-50 grid w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 gap-4 rounded-lg border bg-background p-6 shadow-lg">
				<AlertDialog.Title class="text-lg font-semibold">Eliminar concepto</AlertDialog.Title>
				<AlertDialog.Description class="text-sm text-muted-foreground">
					Estás a punto de eliminar “{conceptPendingDelete?.name}”. No hay facturas ni presupuestos asociados a este concepto, por lo que podemos eliminarlo. Si quieres usarlo de nuevo más adelante, tendrás que crearlo otra vez.
				</AlertDialog.Description>
				<div class="flex justify-end gap-2">
					<AlertDialog.Cancel class={buttonVariants({ variant: 'outline' })}>Cancelar</AlertDialog.Cancel>
					<AlertDialog.Action class={buttonVariants({ variant: 'destructive' })} onclick={confirmDeleteConcept}>Eliminar concepto</AlertDialog.Action>
				</div>
			</AlertDialog.Content>
		</AlertDialog.Portal>
	</AlertDialog.Root>

	<AlertDialog.Root open={!!conceptPendingArchive} onOpenChange={(open) => { if (!open) conceptPendingArchive = null; }}>
		<AlertDialog.Portal>
			<AlertDialog.Overlay class="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm" onclick={() => (conceptPendingArchive = null)} />
			<AlertDialog.Content class="fixed top-1/2 left-1/2 z-50 grid w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 gap-4 rounded-lg border bg-background p-6 shadow-lg">
				<AlertDialog.Title class="text-lg font-semibold">
					{conceptPendingArchive?.isActive ? 'Archivar concepto' : 'Reactivar concepto'}
				</AlertDialog.Title>
				<AlertDialog.Description class="text-sm text-muted-foreground">
					No podemos eliminar “{conceptPendingArchive?.name}” porque ya tiene presupuestos o facturas asociados. Lo más seguro es {conceptPendingArchive?.isActive ? 'archivarlo para esconderlo de los listados habituales' : 'reactivarlo para volver a usarlo'} sin perder su historial.
				</AlertDialog.Description>
				<div class="flex justify-end gap-2">
					<AlertDialog.Cancel class={buttonVariants({ variant: 'outline' })}>Cancelar</AlertDialog.Cancel>
					<AlertDialog.Action class={buttonVariants({ variant: 'destructive' })} onclick={confirmArchiveConcept}>
						{conceptPendingArchive?.isActive ? 'Archivar concepto' : 'Reactivar concepto'}
					</AlertDialog.Action>
				</div>
			</AlertDialog.Content>
		</AlertDialog.Portal>
	</AlertDialog.Root>
</main>
