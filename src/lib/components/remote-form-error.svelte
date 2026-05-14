<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { FieldError } from "$lib/components/ui/field";
	import { getRemoteFormField } from "$lib/components/remote-form-field-context.svelte";

	let { errors, ...restProps }: ComponentProps<typeof FieldError> = $props();
	const fieldContext = getRemoteFormField();
</script>

<FieldError errors={errors ?? fieldContext.field.issues()} {...restProps} />
