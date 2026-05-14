<script lang="ts">
	import { logout } from "$lib/auth.remote";
	import FormButton from "$lib/components/form-button.svelte";
	import { FormState, setFormState } from "$lib/components/form-state.svelte";
	import * as Card from "$lib/components/ui/card";
	import { tick } from "svelte";

	const formState = setFormState(new FormState());
</script>

<main class="flex flex-col gap-6 p-4 md:p-6">
	<div>
		<h1 class="text-2xl font-semibold tracking-tight">Ajustes</h1>
		<p class="text-muted-foreground">Gestiona la configuración de tu cuenta.</p>
	</div>

	<Card.Root class="border-destructive/40 max-w-xl">
		<Card.Header>
			<Card.Title>Zona de peligro</Card.Title>
			<Card.Description>
				Cerrar sesión terminará tu sesión actual y te llevará a la pantalla de acceso.
			</Card.Description>
		</Card.Header>
		<Card.Footer>
			<form
				{...logout.enhance(async ({ submit }) => {
					formState.submitting = true;
					await tick();
					await submit();
					formState.submitting = false;
				})}
			>
				<FormButton type="submit" variant="destructive">Cerrar sesión</FormButton>
			</form>
		</Card.Footer>
	</Card.Root>
</main>
