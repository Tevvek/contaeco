<script lang="ts">
	import LoaderCircleIcon from "@lucide/svelte/icons/loader-circle";
	import { tick } from "svelte";
	import { getFormState } from "$lib/components/form-state.svelte";
	import { Button, type ButtonProps } from "$lib/components/ui/button";

	let {
		class: className,
		disabled = false,
		children,
		...restProps
	}: ButtonProps = $props();

	let buttonRef = $state<HTMLButtonElement | HTMLAnchorElement | null>(null);
	let width = $state<number | null>(null);

	const formState = getFormState();
	const loading = $derived(formState?.submitting ?? false);
	const fixedWidth = $derived(width ? `${width}px` : undefined);

	$effect(() => {
		if (!buttonRef || loading || width) return;

		void tick().then(() => {
			if (!buttonRef || loading || width) return;
			width = buttonRef.getBoundingClientRect().width;
		});
	});
</script>

<Button
	bind:ref={buttonRef}
	class={className}
	style={fixedWidth ? `width: ${fixedWidth};` : undefined}
	disabled={disabled || loading}
	{...restProps}
>
	{#if loading}
		<LoaderCircleIcon class="size-4 animate-spin" />
		<span class="sr-only">Enviando</span>
	{:else}
		{@render children?.()}
	{/if}
</Button>
