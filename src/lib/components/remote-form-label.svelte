<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { FieldLabel } from "$lib/components/ui/field";
	import { getRemoteFormField } from "$lib/components/remote-form-field-context.svelte";

	let { children, for: htmlFor, ...restProps }: ComponentProps<typeof FieldLabel> = $props();
	const fieldContext = getRemoteFormField();
</script>

<FieldLabel for={htmlFor ?? fieldContext.id} {...restProps}>
	{@render children?.()}
</FieldLabel>
