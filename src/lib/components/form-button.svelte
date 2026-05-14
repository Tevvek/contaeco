<script lang="ts">
	import LoaderCircleIcon from "@lucide/svelte/icons/loader-circle";
	import { getFormState } from "$lib/components/form-state.svelte";
	import { Button, type ButtonProps } from "$lib/components/ui/button";

	let {
		class: className,
		disabled = false,
		children,
		...restProps
	}: ButtonProps = $props();

	const formState = getFormState();
	const loading = $derived(formState?.submitting ?? false);
</script>

<Button class={className} disabled={disabled || loading} {...restProps}>
	{#if loading}
		<LoaderCircleIcon class="size-4 animate-spin" />
		<span class="sr-only">Enviando</span>
	{:else}
		{@render children?.()}
	{/if}
</Button>
