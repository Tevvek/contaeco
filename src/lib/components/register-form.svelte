<script lang="ts">
	import GalleryVerticalEndIcon from "@lucide/svelte/icons/gallery-vertical-end";
	import type { HTMLAttributes } from "svelte/elements";
	import { register } from "$lib/auth.remote";
	import { registerSchema } from "$lib/auth.schemas";
	import { tick } from "svelte";
	import { toast } from "svelte-sonner";
	import { FieldGroup, Field, FieldDescription } from "$lib/components/ui/field/index.js";
	import RemoteFormError from "$lib/components/remote-form-error.svelte";
	import RemoteFormField from "$lib/components/remote-form-field.svelte";
	import RemoteFormInput from "$lib/components/remote-form-input.svelte";
	import RemoteFormLabel from "$lib/components/remote-form-label.svelte";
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
		{...register.preflight(registerSchema).enhance(async ({ submit }) => {
			formState.submitting = true;
			await tick();

			await submit();

			const issues = register.fields.allIssues();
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
				<h1 class="text-xl font-bold">Crea tu cuenta en ContaECO</h1>
				<FieldDescription>
					¿Ya tienes una cuenta? <a href="/acceder">Accede</a>
				</FieldDescription>
			</div>
			<RemoteFormField id="email-{id}" field={register.fields.email}>
				<RemoteFormLabel>Correo electrónico</RemoteFormLabel>
				<RemoteFormInput type="email" placeholder="tu@email.com" required />
				<RemoteFormError />
			</RemoteFormField>
			<RemoteFormField id="password-{id}" field={register.fields.password}>
				<RemoteFormLabel>Contraseña</RemoteFormLabel>
				<RemoteFormInput type="password" placeholder="******" minlength={6} required />
				<RemoteFormError />
			</RemoteFormField>
			<RemoteFormField id="confirm-password-{id}" field={register.fields.confirmPassword}>
				<RemoteFormLabel>Repetir contraseña</RemoteFormLabel>
				<RemoteFormInput type="password" placeholder="******" minlength={6} required />
				<RemoteFormError />
			</RemoteFormField>
			<Field>
				<FormButton type="submit">Registrarse</FormButton>
			</Field>
		</FieldGroup>
	</form>
	<FieldDescription class="px-6 text-center">
		Al crear una cuenta, aceptas nuestros <a href="##">términos de servicio</a> y nuestra
		<a href="##">política de privacidad</a>.
	</FieldDescription>
</div>
