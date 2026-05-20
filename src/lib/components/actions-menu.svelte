<script lang="ts">
	import type { ActionMenuEntry, ActionMenuItem } from '$lib/components/actions-menu';

	let { items, onSelect }: { items: ActionMenuEntry[]; onSelect?: () => void } = $props();

	function isSeparator(item: ActionMenuEntry): item is { type: 'separator' } {
		return item.type === 'separator';
	}

	function selectItem(item: ActionMenuItem) {
		if (item.disabled) return;
		item.onSelect?.();
		onSelect?.();
	}
</script>

{#each items as item}
	{#if isSeparator(item)}
		<div class="-mx-1 my-1 h-px bg-muted" role="separator"></div>
	{:else}
		<button
			type="button"
			class="flex w-full cursor-default items-center rounded-sm px-2 py-1.5 text-sm outline-hidden hover:bg-accent hover:text-accent-foreground disabled:text-muted-foreground disabled:opacity-50 disabled:hover:bg-transparent disabled:hover:text-muted-foreground {item.variant === 'destructive' ? 'text-destructive hover:bg-destructive/10 hover:text-destructive' : ''}"
			role="menuitem"
			disabled={item.disabled}
			onclick={() => selectItem(item)}
		>
			{item.label}
		</button>
	{/if}
{/each}
