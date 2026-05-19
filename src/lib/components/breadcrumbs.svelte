<script lang="ts">
	import ChevronRightIcon from '@lucide/svelte/icons/chevron-right';
	import { createBreadcrumbs } from '$lib/breadcrumbs.svelte';

	const getBreadcrumbs = createBreadcrumbs();
	const breadcrumbs = $derived(await getBreadcrumbs());
</script>

<nav aria-label="Miga de pan" class="flex min-w-0 items-center gap-1 text-base font-medium">
	{#each breadcrumbs as item, index}
		{#if index > 0}
			<ChevronRightIcon class="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
		{/if}
		{#if item.href && index < breadcrumbs.length - 1}
			<a class="truncate text-muted-foreground transition-colors hover:text-foreground" href={item.href}>
				{item.label}
			</a>
		{:else}
			<span class="truncate" aria-current={index === breadcrumbs.length - 1 ? 'page' : undefined}>{item.label}</span>
		{/if}
	{/each}
</nav>
