<script lang="ts">
	import LoaderCircleIcon from "@lucide/svelte/icons/loader-circle";
	import { Button, type ButtonProps } from "$lib/components/ui/button";

	let {
		class: className,
		disabled = false,
		loading = false,
		children,
		...restProps
	}: ButtonProps & { loading?: boolean } = $props();
</script>

<Button class={className} disabled={disabled || loading} {...restProps}>
	{#if loading}
		<LoaderCircleIcon class="size-4 animate-spin" />
		<span class="sr-only">Enviando</span>
	{:else}
		{@render children?.()}
	{/if}
</Button>
