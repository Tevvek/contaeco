<script module lang="ts">
	import { defineBreadcrumb } from '$lib/breadcrumb';
	import { getConcept } from '$lib/concepts.remote';
	export const breadcrumb = defineBreadcrumb(async (page, href) => {
		const concept = await getConcept(page.params.id ?? '');
		return { label: concept?.name || concept?.reference || page.params.id || 'Concepto', href };
	});
</script>

<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { Button } from '$lib/components/ui/button';
	import * as Card from '$lib/components/ui/card';
	import * as Field from '$lib/components/ui/field';
	import { Input } from '$lib/components/ui/input';
	import { updateConcept } from '$lib/concepts.remote';
	type ConceptType = 'product' | 'service';
	const CONCEPT_TYPE_OPTIONS = [['service', 'Servicio'], ['product', 'Producto']] as const;
	const conceptQuery = getConcept(page.params.id ?? '');
	const concept = $derived(conceptQuery.current ?? null);
	const isEditing = $derived(page.url.searchParams.get('editar') === 'true');
	let isSubmitting = $state(false);
	let errorMessage = $state<string | null>(null);
	let loadedConceptId = $state<string | null>(null);
	let form = $state({ type: 'service' as ConceptType, name: '', description: '', unit: 'unidad', unitPrice: '0.00', taxRate: '21.00', reference: '', notes: '', isActive: true });
	$effect(() => {
		if (!concept || loadedConceptId === concept.id) return;
		loadedConceptId = concept.id;
		form = { type: concept.type, name: concept.name, description: concept.description ?? '', unit: concept.unit, unitPrice: concept.unitPrice, taxRate: concept.taxRate, reference: concept.reference ?? '', notes: concept.notes ?? '', isActive: concept.isActive };
	});
	async function submitConcept() {
		if (!concept || isSubmitting || !isEditing) return;
		isSubmitting = true; errorMessage = null;
		try { await updateConcept({ id: concept.id, concept: form }); await goto(`/panel/conceptos/${concept.id}`); }
		catch (error) { errorMessage = error instanceof Error ? error.message : 'No se ha podido guardar el concepto.'; }
		finally { isSubmitting = false; }
	}
</script>

<main class="flex flex-col gap-4 p-4 md:p-6">
	{#if conceptQuery.loading}<div class="rounded-lg border p-6 text-sm text-muted-foreground">Cargando concepto...</div>{:else if conceptQuery.error}<div class="rounded-lg border p-6 text-sm text-destructive">No se ha podido cargar el concepto: {conceptQuery.error.message}</div>{:else if concept}
		<div class="flex flex-wrap items-center justify-between gap-3"><div><h1 class="text-2xl font-semibold tracking-tight">{isEditing ? 'Editar concepto' : `Concepto: ${concept.name}`}</h1><p class="text-sm text-muted-foreground">{isEditing ? 'Modifica el producto o servicio.' : 'Consulta los datos guardados del concepto.'}</p></div><Button variant="outline" onclick={() => goto('/panel/conceptos')}>Volver al listado</Button></div>
		{#if isEditing}<div class="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-700 dark:text-amber-300">Estás en modo edición. <button class="underline underline-offset-4" type="button" onclick={() => goto(`/panel/conceptos/${concept.id}`)}>Volver al modo lectura</button>.</div>{:else}<div class="rounded-lg border border-blue-500/30 bg-blue-500/10 p-3 text-sm text-blue-700 dark:text-blue-300">Estás en modo lectura. <button class="underline underline-offset-4" type="button" onclick={() => goto(`/panel/conceptos/${concept.id}?editar=true`)}>Entrar en modo edición</button>.</div>{/if}
		<form class="grid gap-4" onsubmit={(event) => { event.preventDefault(); submitConcept(); }}>
			{#if errorMessage}<div class="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">{errorMessage}</div>{/if}
			<Card.Root><Card.Header><Card.Title>Datos principales</Card.Title><Card.Description>Información reutilizable en documentos.</Card.Description></Card.Header><Card.Content class="grid gap-4 md:grid-cols-2">
				<Field.Field><Field.Label for="type">Tipo</Field.Label><select id="type" class="rounded-md border border-input bg-background py-2 pr-9 pl-3 text-sm disabled:opacity-50" bind:value={form.type} disabled={!isEditing}>{#each CONCEPT_TYPE_OPTIONS as [value, label]}<option {value}>{label}</option>{/each}</select></Field.Field>
				<Field.Field><Field.Label for="name">Nombre</Field.Label><Input id="name" bind:value={form.name} disabled={!isEditing} required /></Field.Field>
				<Field.Field><Field.Label for="reference">Referencia</Field.Label><Input id="reference" bind:value={form.reference} disabled={!isEditing} /></Field.Field>
				<Field.Field><Field.Label for="unit">Unidad</Field.Label><Input id="unit" bind:value={form.unit} disabled={!isEditing} required /></Field.Field>
				<Field.Field><Field.Label for="unitPrice">Precio unitario</Field.Label><Input id="unitPrice" type="number" step="0.01" min="0" bind:value={form.unitPrice} disabled={!isEditing} required /></Field.Field>
				<Field.Field><Field.Label for="taxRate">IVA (%)</Field.Label><Input id="taxRate" type="number" step="0.01" min="0" bind:value={form.taxRate} disabled={!isEditing} required /></Field.Field>
				<Field.Field class="md:col-span-2"><Field.Label for="description">Descripción</Field.Label><Input id="description" bind:value={form.description} disabled={!isEditing} /></Field.Field>
				<Field.Field class="md:col-span-2"><Field.Label for="notes">Notas internas</Field.Label><Input id="notes" bind:value={form.notes} disabled={!isEditing} /></Field.Field>
			</Card.Content></Card.Root>
			{#if isEditing}<div class="flex justify-end gap-2"><Button type="button" variant="outline" onclick={() => goto(`/panel/conceptos/${concept.id}`)}>Cancelar</Button><Button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Guardando...' : 'Guardar cambios'}</Button></div>{/if}
		</form>
	{:else}<div class="rounded-lg border p-6 text-sm text-muted-foreground">Concepto no encontrado.</div>{/if}
</main>
