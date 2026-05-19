<script module lang="ts">
	import { defineBreadcrumb } from '$lib/breadcrumb';
	import { getClient } from '$lib/clients.remote';

	export const breadcrumb = defineBreadcrumb(async (page, href) => {
		const client = await getClient(page.params.id ?? '');
		return {
			label: client?.displayName || client?.legalName || client?.taxId || page.params.id || 'Cliente',
			href
		};
	});
</script>

<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { Button } from '$lib/components/ui/button';
	import * as Card from '$lib/components/ui/card';
	import * as Field from '$lib/components/ui/field';
	import { Input } from '$lib/components/ui/input';
	import { updateClient } from '$lib/clients.remote';

	type ClientType = 'company' | 'self_employed' | 'individual';

	const CLIENT_TYPE_OPTIONS = [
		['company', 'Empresa'],
		['self_employed', 'Autónomo'],
		['individual', 'Particular']
	] as const;

	const clientQuery = getClient(page.params.id ?? '');
	const client = $derived(clientQuery.current ?? null);
	const isEditing = $derived(page.url.searchParams.get('editar') === 'true');

	let isSubmitting = $state(false);
	let errorMessage = $state<string | null>(null);
	let loadedClientId = $state<string | null>(null);

	let form = $state({
		type: 'company' as ClientType,
		displayName: '',
		legalName: '',
		taxId: '',
		email: '',
		phone: '',
		website: '',
		addressLine1: '',
		addressLine2: '',
		postalCode: '',
		city: '',
		province: '',
		country: 'ES',
		billingEmail: '',
		paymentTermsDays: 30,
		invoiceLanguage: 'es',
		currency: 'EUR',
		notes: ''
	});

	$effect(() => {
		if (!client) return;
		if (loadedClientId === client.id) return;
		loadedClientId = client.id;
		form = {
			type: client.type,
			displayName: client.displayName,
			legalName: client.legalName,
			taxId: client.taxId ?? '',
			email: client.email ?? '',
			phone: client.phone ?? '',
			website: client.website ?? '',
			addressLine1: client.addressLine1 ?? '',
			addressLine2: client.addressLine2 ?? '',
			postalCode: client.postalCode ?? '',
			city: client.city ?? '',
			province: client.province ?? '',
			country: client.country,
			billingEmail: client.billingEmail ?? '',
			paymentTermsDays: client.paymentTermsDays ?? 0,
			invoiceLanguage: client.invoiceLanguage ?? 'es',
			currency: client.currency,
			notes: client.notes ?? ''
		};
	});

	async function submitClient() {
		if (!client || isSubmitting || !isEditing) return;

		isSubmitting = true;
		errorMessage = null;

		try {
			const updatedClient = { ...form, paymentTermsDays: Number(form.paymentTermsDays) };
			await updateClient({
				id: client.id,
				client: updatedClient
			});
			await goto(`/panel/clientes/${client.id}`);
		} catch (error) {
			errorMessage = error instanceof Error ? error.message : 'No se ha podido guardar el cliente.';
		} finally {
			isSubmitting = false;
		}
	}
</script>

<main class="flex flex-col gap-4 p-4 md:p-6">
	{#if clientQuery.loading}
		<div class="rounded-lg border p-6 text-sm text-muted-foreground">Cargando cliente...</div>
	{:else if clientQuery.error}
		<div class="rounded-lg border p-6 text-sm text-destructive">
			No se ha podido cargar el cliente: {clientQuery.error.message}
		</div>
	{:else if client}
		<div class="flex flex-wrap items-center justify-between gap-3">
			<div>
				<h1 class="text-2xl font-semibold tracking-tight">
					{isEditing ? 'Editar cliente' : `Cliente: ${client.displayName}`}
				</h1>
				<p class="text-sm text-muted-foreground">
					{isEditing ? 'Modifica los datos del cliente.' : 'Consulta los datos guardados del cliente.'}
				</p>
			</div>
			<Button variant="outline" onclick={() => goto('/panel/clientes')}>Volver al listado</Button>
		</div>

		{#if isEditing}
			<div class="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-700 dark:text-amber-300">
				Estás en modo edición. Puedes modificar la información del cliente. Si no quieres hacer cambios,
				<button class="underline underline-offset-4" type="button" onclick={() => goto(`/panel/clientes/${client.id}`)}>
					vuelve al modo lectura
				</button>.
			</div>
		{:else}
			<div class="rounded-lg border border-blue-500/30 bg-blue-500/10 p-3 text-sm text-blue-700 dark:text-blue-300">
				Estás en modo lectura para evitar cambios accidentales. Si necesitas modificar la información,
				<button class="underline underline-offset-4" type="button" onclick={() => goto(`/panel/clientes/${client.id}?editar=true`)}>
					entra en modo edición
				</button>.
			</div>
		{/if}

		<form class="grid gap-4" onsubmit={(event) => { event.preventDefault(); submitClient(); }}>
			{#if errorMessage}
				<div class="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
					{errorMessage}
				</div>
			{/if}

			<Card.Root>
				<Card.Header>
					<Card.Title>Datos principales</Card.Title>
					<Card.Description>Información mínima para identificar y facturar al cliente.</Card.Description>
				</Card.Header>
				<Card.Content class="grid gap-4 md:grid-cols-2">
					<Field.Field>
						<Field.Label for="type">Tipo</Field.Label>
						<select id="type" class="rounded-md border border-input bg-background py-2 pr-9 pl-3 text-sm disabled:opacity-50" bind:value={form.type} disabled={!isEditing}>
							{#each CLIENT_TYPE_OPTIONS as [value, label]}
								<option {value}>{label}</option>
							{/each}
						</select>
					</Field.Field>

					<Field.Field>
						<Field.Label for="displayName">Nombre visible</Field.Label>
						<Input id="displayName" bind:value={form.displayName} disabled={!isEditing} required />
					</Field.Field>

					<Field.Field>
						<Field.Label for="legalName">Nombre fiscal</Field.Label>
						<Input id="legalName" bind:value={form.legalName} disabled={!isEditing} required />
					</Field.Field>

					<Field.Field>
						<Field.Label for="taxId">NIF/CIF</Field.Label>
						<Input id="taxId" bind:value={form.taxId} disabled={!isEditing} />
					</Field.Field>
				</Card.Content>
			</Card.Root>

			<Card.Root>
				<Card.Header>
					<Card.Title>Contacto</Card.Title>
					<Card.Description>Datos de contacto y facturación.</Card.Description>
				</Card.Header>
				<Card.Content class="grid gap-4 md:grid-cols-2">
					<Field.Field><Field.Label for="email">Email</Field.Label><Input id="email" type="email" bind:value={form.email} disabled={!isEditing} /></Field.Field>
					<Field.Field><Field.Label for="billingEmail">Email de facturación</Field.Label><Input id="billingEmail" type="email" bind:value={form.billingEmail} disabled={!isEditing} /></Field.Field>
					<Field.Field><Field.Label for="phone">Teléfono</Field.Label><Input id="phone" bind:value={form.phone} disabled={!isEditing} /></Field.Field>
					<Field.Field><Field.Label for="website">Web</Field.Label><Input id="website" type="url" bind:value={form.website} disabled={!isEditing} /></Field.Field>
				</Card.Content>
			</Card.Root>

			<Card.Root>
				<Card.Header>
					<Card.Title>Dirección</Card.Title>
					<Card.Description>Dirección fiscal o postal del cliente.</Card.Description>
				</Card.Header>
				<Card.Content class="grid gap-4 md:grid-cols-2">
					<Field.Field class="md:col-span-2"><Field.Label for="addressLine1">Dirección</Field.Label><Input id="addressLine1" bind:value={form.addressLine1} disabled={!isEditing} /></Field.Field>
					<Field.Field class="md:col-span-2"><Field.Label for="addressLine2">Dirección 2</Field.Label><Input id="addressLine2" bind:value={form.addressLine2} disabled={!isEditing} /></Field.Field>
					<Field.Field><Field.Label for="postalCode">Código postal</Field.Label><Input id="postalCode" bind:value={form.postalCode} disabled={!isEditing} /></Field.Field>
					<Field.Field><Field.Label for="city">Ciudad</Field.Label><Input id="city" bind:value={form.city} disabled={!isEditing} /></Field.Field>
					<Field.Field><Field.Label for="province">Provincia</Field.Label><Input id="province" bind:value={form.province} disabled={!isEditing} /></Field.Field>
					<Field.Field><Field.Label for="country">País</Field.Label><Input id="country" bind:value={form.country} disabled={!isEditing} required /></Field.Field>
				</Card.Content>
			</Card.Root>

			<Card.Root>
				<Card.Header>
					<Card.Title>Preferencias</Card.Title>
					<Card.Description>Valores habituales que se podrán reutilizar al facturar.</Card.Description>
				</Card.Header>
				<Card.Content class="grid gap-4 md:grid-cols-2">
					<Field.Field><Field.Label for="paymentTermsDays">Días de pago</Field.Label><Input id="paymentTermsDays" type="number" min="0" bind:value={form.paymentTermsDays} disabled={!isEditing} /></Field.Field>
					<Field.Field><Field.Label for="invoiceLanguage">Idioma</Field.Label><Input id="invoiceLanguage" bind:value={form.invoiceLanguage} disabled={!isEditing} required /></Field.Field>
					<Field.Field><Field.Label for="currency">Moneda</Field.Label><Input id="currency" bind:value={form.currency} disabled={!isEditing} required /></Field.Field>
					<Field.Field class="md:col-span-2"><Field.Label for="notes">Notas internas</Field.Label><Input id="notes" bind:value={form.notes} disabled={!isEditing} /></Field.Field>
				</Card.Content>
				<Card.Footer class="flex justify-end gap-2">
					{#if isEditing}
						<Button type="button" variant="outline" onclick={() => goto(`/panel/clientes/${client.id}`)}>Cancelar</Button>
						<Button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Guardando...' : 'Guardar cambios'}</Button>
					{:else}
						<Button type="button" onclick={() => goto(`/panel/clientes/${client.id}?editar=true`)}>Editar cliente</Button>
					{/if}
				</Card.Footer>
			</Card.Root>
		</form>
	{:else}
		<div class="rounded-lg border p-6 text-sm text-muted-foreground">Cliente no encontrado.</div>
	{/if}
</main>
