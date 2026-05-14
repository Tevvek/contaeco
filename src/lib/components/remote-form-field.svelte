<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import type { Snippet } from "svelte";
	import type { RemoteFormField, RemoteFormFieldValue } from "@sveltejs/kit";
	import { Field } from "$lib/components/ui/field";
	import { RemoteFieldState, setRemoteFormField } from "$lib/components/remote-form-field-context.svelte";

	const generatedId = $props.id();

	let {
		field,
		id = generatedId,
		children,
		...restProps
	}: HTMLAttributes<HTMLDivElement> & {
		field: RemoteFormField<RemoteFormFieldValue>;
		id?: string;
		children?: Snippet;
	} = $props();

	// svelte-ignore state_referenced_locally
	const remoteField = new RemoteFieldState(field, id);
	setRemoteFormField(remoteField);
</script>

<Field {...restProps}>
	{@render children?.()}
</Field>
