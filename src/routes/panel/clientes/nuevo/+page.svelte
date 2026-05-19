<script module lang="ts">
	import { defineBreadcrumb } from '$lib/breadcrumb';

	export const breadcrumb = defineBreadcrumb({ label: 'Nuevo cliente', href: '/panel/clientes/nuevo' });
</script>

<script lang="ts">
	import { goto } from '$app/navigation';
	import { Button } from '$lib/components/ui/button';
	import * as Card from '$lib/components/ui/card';
	import * as Field from '$lib/components/ui/field';
	import { Input } from '$lib/components/ui/input';
	import { createClient } from '$lib/clients.remote';

	type ClientType = 'company' | 'self_employed' | 'individual';

	const CLIENT_TYPE_OPTIONS = [
		['company', 'Empresa'],
		['self_employed', 'Autónomo'],
		['individual', 'Particular']
	] as const;

	let isSubmitting = $state(false);
	let errorMessage = $state<string | null>(null);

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

	async function submitClient() {
		if (isSubmitting) return;

		isSubmitting = true;
		errorMessage = null;

		try {
			await createClient({ ...form, paymentTermsDays: Number(form.paymentTermsDays) });
			await goto('/panel/clientes');
		} catch (error) {
			errorMessage = error instanceof Error ? error.message : 'No se ha podido crear el cliente.';
		} finally {
			isSubmitting = false;
		}
	}
</script>

<main class="flex flex-col gap-4 p-4 md:p-6">
	<div class="flex flex-wrap items-center justify-between gap-3">
		<div>
			<h1 class="text-2xl font-semibold tracking-tight">Cliente nuevo</h1>
			<p class="text-sm text-muted-foreground">
				Crea un cliente habitual para reutilizarlo en presupuestos y facturas.
			</p>
		</div>
		<Button variant="outline" onclick={() => goto('/panel/clientes')}>Cancelar</Button>
	</div>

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
					<select
						id="type"
						class="rounded-md border border-input bg-background py-2 pr-9 pl-3 text-sm"
						bind:value={form.type}
					>
						{#each CLIENT_TYPE_OPTIONS as [value, label]}
							<option {value}>{label}</option>
						{/each}
					</select>
				</Field.Field>

				<Field.Field>
					<Field.Label for="displayName">Nombre visible</Field.Label>
					<Input id="displayName" bind:value={form.displayName} required placeholder="Acme SL" />
					<Field.Description>Nombre que aparecerá en el listado.</Field.Description>
				</Field.Field>

				<Field.Field>
					<Field.Label for="legalName">Nombre fiscal</Field.Label>
					<Input id="legalName" bind:value={form.legalName} required placeholder="Acme Sociedad Limitada" />
				</Field.Field>

				<Field.Field>
					<Field.Label for="taxId">NIF/CIF</Field.Label>
					<Input id="taxId" bind:value={form.taxId} placeholder="B12345678" />
				</Field.Field>
			</Card.Content>
		</Card.Root>

		<Card.Root>
			<Card.Header>
				<Card.Title>Contacto</Card.Title>
				<Card.Description>Datos de contacto y facturación.</Card.Description>
			</Card.Header>
			<Card.Content class="grid gap-4 md:grid-cols-2">
				<Field.Field>
					<Field.Label for="email">Email</Field.Label>
					<Input id="email" type="email" bind:value={form.email} placeholder="cliente@empresa.com" />
				</Field.Field>

				<Field.Field>
					<Field.Label for="billingEmail">Email de facturación</Field.Label>
					<Input id="billingEmail" type="email" bind:value={form.billingEmail} placeholder="facturas@empresa.com" />
				</Field.Field>

				<Field.Field>
					<Field.Label for="phone">Teléfono</Field.Label>
					<Input id="phone" bind:value={form.phone} placeholder="600 000 000" />
				</Field.Field>

				<Field.Field>
					<Field.Label for="website">Web</Field.Label>
					<Input id="website" type="url" bind:value={form.website} placeholder="https://empresa.com" />
				</Field.Field>
			</Card.Content>
		</Card.Root>

		<Card.Root>
			<Card.Header>
				<Card.Title>Dirección</Card.Title>
				<Card.Description>Dirección fiscal o postal del cliente.</Card.Description>
			</Card.Header>
			<Card.Content class="grid gap-4 md:grid-cols-2">
				<Field.Field class="md:col-span-2">
					<Field.Label for="addressLine1">Dirección</Field.Label>
					<Input id="addressLine1" bind:value={form.addressLine1} placeholder="Calle Mayor 1" />
				</Field.Field>

				<Field.Field class="md:col-span-2">
					<Field.Label for="addressLine2">Dirección 2</Field.Label>
					<Input id="addressLine2" bind:value={form.addressLine2} placeholder="2º A" />
				</Field.Field>

				<Field.Field>
					<Field.Label for="postalCode">Código postal</Field.Label>
					<Input id="postalCode" bind:value={form.postalCode} placeholder="28013" />
				</Field.Field>

				<Field.Field>
					<Field.Label for="city">Ciudad</Field.Label>
					<Input id="city" bind:value={form.city} placeholder="Madrid" />
				</Field.Field>

				<Field.Field>
					<Field.Label for="province">Provincia</Field.Label>
					<Input id="province" bind:value={form.province} placeholder="Madrid" />
				</Field.Field>

				<Field.Field>
					<Field.Label for="country">País</Field.Label>
					<Input id="country" bind:value={form.country} required placeholder="ES" />
				</Field.Field>
			</Card.Content>
		</Card.Root>

		<Card.Root>
			<Card.Header>
				<Card.Title>Preferencias</Card.Title>
				<Card.Description>Valores habituales que se podrán reutilizar al facturar.</Card.Description>
			</Card.Header>
			<Card.Content class="grid gap-4 md:grid-cols-2">
				<Field.Field>
					<Field.Label for="paymentTermsDays">Días de pago</Field.Label>
					<Input id="paymentTermsDays" type="number" min="0" bind:value={form.paymentTermsDays} />
				</Field.Field>

				<Field.Field>
					<Field.Label for="invoiceLanguage">Idioma</Field.Label>
					<Input id="invoiceLanguage" bind:value={form.invoiceLanguage} required placeholder="es" />
				</Field.Field>

				<Field.Field>
					<Field.Label for="currency">Moneda</Field.Label>
					<Input id="currency" bind:value={form.currency} required placeholder="EUR" />
				</Field.Field>

				<Field.Field class="md:col-span-2">
					<Field.Label for="notes">Notas internas</Field.Label>
					<Input id="notes" bind:value={form.notes} placeholder="Notas no visibles para el cliente" />
				</Field.Field>
			</Card.Content>
			<Card.Footer class="flex justify-end gap-2">
				<Button type="button" variant="outline" onclick={() => goto('/panel/clientes')}>Cancelar</Button>
				<Button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Guardando...' : 'Guardar cliente'}</Button>
			</Card.Footer>
		</Card.Root>
	</form>
</main>
