<script lang="ts">
	import type { HTMLInputAttributes } from "svelte/elements";
	import { getRemoteFormField } from "$lib/components/remote-form-field-context.svelte";
	import { cn, type WithElementRef } from "$lib/utils";

	type FieldAs = (type: string) => Record<string, unknown>;

	let {
		ref = $bindable(null),
		class: className,
		id,
		type = "text",
		...restProps
	}: WithElementRef<HTMLInputAttributes> = $props();

	const fieldContext = getRemoteFormField();
	const inputType = $derived(type ?? "text");
	const fieldProps = $derived((fieldContext.field.as as FieldAs)(inputType));
</script>

<input
	bind:this={ref}
	id={id ?? fieldContext.id}
	data-slot="input"
	class={cn(
		"selection:bg-primary selection:text-primary-foreground border-input hover:bg-input/30 dark:bg-input/30 flex h-9 w-full min-w-0 rounded-md border bg-transparent px-3 py-1 text-sm shadow-xs transition-[color,box-shadow] outline-none disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
		"focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]",
		"aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
		className
	)}
	{...fieldProps}
	{...restProps}
/>
