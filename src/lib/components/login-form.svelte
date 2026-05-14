<script lang="ts">
	import GalleryVerticalEndIcon from "@lucide/svelte/icons/gallery-vertical-end";
	import type { HTMLAttributes } from "svelte/elements";
	import { login } from "$lib/auth.remote";
	import { loginSchema } from "$lib/auth.schemas";
	import { tick } from "svelte";
	import { toast } from "svelte-sonner";
	import { FieldGroup, Field, FieldLabel, FieldDescription } from "$lib/components/ui/field/index.js";
	import { Input } from "$lib/components/ui/input/index.js";
	import FormButton from "$lib/components/form-button.svelte";
	import { FormState, setFormState } from "$lib/components/form-state.svelte";
	import { cn, type WithElementRef } from "$lib/utils.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: WithElementRef<HTMLAttributes<HTMLDivElement>> = $props();

	const id = $props.id();
	const formState = setFormState(new FormState());
</script>

<div class={cn("flex flex-col gap-6", className)} bind:this={ref} {...restProps}>
	<form
		{...login.preflight(loginSchema).enhance(async ({ submit }) => {
			formState.submitting = true;
			await tick();

			await submit();

			const issues = login.fields.allIssues();
			const generalIssue = issues?.find((issue) => issue.path.length === 0);

			if (generalIssue) {
				formState.submitting = false;
				toast.error(generalIssue.message);
			}
		})}
	>
		<FieldGroup>
			<div class="flex flex-col items-center gap-2 text-center">
				<a href="/" class="flex flex-col items-center gap-2 font-medium">
					<div class="flex size-8 items-center justify-center rounded-md">
						<GalleryVerticalEndIcon class="size-6" />
					</div>
					<span class="sr-only">ContaECO</span>
				</a>
				<h1 class="text-xl font-bold">Accede a ContaECO</h1>
				<FieldDescription>
					¿No tienes una cuenta? <a href="/registro">Regístrate</a>
				</FieldDescription>
			</div>
			<Field>
				<FieldLabel for="email-{id}">Correo electrónico</FieldLabel>
				<Input id="email-{id}" {...login.fields.email.as('email')} placeholder="tu@email.com" required />
			</Field>
			<Field>
				<FieldLabel for="password-{id}">Contraseña</FieldLabel>
				<Input id="password-{id}" {...login.fields.password.as('password')} placeholder="******" minlength={6} required />
			</Field>
			<Field>
				<FormButton type="submit">Acceder</FormButton>
			</Field>
		</FieldGroup>
	</form>
	<FieldDescription class="px-6 text-center">
		Al continuar, aceptas nuestros <a href="##">términos de servicio</a> y nuestra
		<a href="##">política de privacidad</a>.
	</FieldDescription>
</div>
