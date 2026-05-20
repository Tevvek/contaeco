<script module lang="ts">
	import { defineBreadcrumb } from '$lib/breadcrumb';
	export const breadcrumb = defineBreadcrumb({ label: 'Nuevo concepto', href: '/panel/conceptos/nuevo' });
</script>

<script lang="ts">
	import { goto } from '$app/navigation';
	import { Button } from '$lib/components/ui/button';
	import * as Card from '$lib/components/ui/card';
	import * as Field from '$lib/components/ui/field';
	import { Input } from '$lib/components/ui/input';
	import { createConcept } from '$lib/concepts.remote';
	type ConceptType = 'product' | 'service';
	const CONCEPT_TYPE_OPTIONS = [['service', 'Servicio'], ['product', 'Producto']] as const;
	let isSubmitting = $state(false);
	let errorMessage = $state<string | null>(null);
	let form = $state({ type: 'service' as ConceptType, name: '', description: '', unit: 'unidad', unitPrice: '0.00', taxRate: '21.00', reference: '', notes: '', isActive: true });
	async function submitConcept() {
		if (isSubmitting) return;
		isSubmitting = true; errorMessage = null;
		try { await createConcept(form); await goto('/panel/conceptos'); }
		catch (error) { errorMessage = error instanceof Error ? error.message : 'No se ha podido crear el concepto.'; }
		finally { isSubmitting = false; }
	}
</script>

<main class="flex flex-col gap-4 p-4 md:p-6">
	<div class="flex flex-wrap items-center justify-between gap-3"><div><h1 class="text-2xl font-semibold tracking-tight">Concepto nuevo</h1><p class="text-sm text-muted-foreground">Crea un producto o servicio reutilizable en presupuestos y facturas.</p></div><Button variant="outline" onclick={() => goto('/panel/conceptos')}>Cancelar</Button></div>
	<form class="grid gap-4" onsubmit={(event) => { event.preventDefault(); submitConcept(); }}>
		{#if errorMessage}<div class="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">{errorMessage}</div>{/if}
		<Card.Root><Card.Header><Card.Title>Datos principales</Card.Title><Card.Description>Información que se copiará a las líneas de presupuesto o factura.</Card.Description></Card.Header><Card.Content class="grid gap-4 md:grid-cols-2">
			<Field.Field><Field.Label for="type">Tipo</Field.Label><select id="type" class="rounded-md border border-input bg-background py-2 pr-9 pl-3 text-sm" bind:value={form.type}>{#each CONCEPT_TYPE_OPTIONS as [value, label]}<option {value}>{label}</option>{/each}</select></Field.Field>
			<Field.Field><Field.Label for="name">Nombre</Field.Label><Input id="name" bind:value={form.name} required placeholder="Diseño de landing page" /></Field.Field>
			<Field.Field><Field.Label for="reference">Referencia</Field.Label><Input id="reference" bind:value={form.reference} placeholder="WEB-LANDING" /></Field.Field>
			<Field.Field><Field.Label for="unit">Unidad</Field.Label><Input id="unit" bind:value={form.unit} required placeholder="unidad, hora, pack..." /></Field.Field>
			<Field.Field><Field.Label for="unitPrice">Precio unitario</Field.Label><Input id="unitPrice" type="number" step="0.01" min="0" bind:value={form.unitPrice} required /></Field.Field>
			<Field.Field><Field.Label for="taxRate">IVA (%)</Field.Label><Input id="taxRate" type="number" step="0.01" min="0" bind:value={form.taxRate} required /></Field.Field>
			<Field.Field class="md:col-span-2"><Field.Label for="description">Descripción</Field.Label><Input id="description" bind:value={form.description} placeholder="Descripción visible en documentos" /></Field.Field>
			<Field.Field class="md:col-span-2"><Field.Label for="notes">Notas internas</Field.Label><Input id="notes" bind:value={form.notes} placeholder="No aparecerán en facturas" /></Field.Field>
		</Card.Content></Card.Root>
		<div class="flex justify-end gap-2"><Button type="button" variant="outline" onclick={() => goto('/panel/conceptos')}>Cancelar</Button><Button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Guardando...' : 'Crear concepto'}</Button></div>
	</form>
</main>
