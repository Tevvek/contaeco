<script lang="ts">
	import './layout.css';
	import favicon from '$lib/assets/favicon.svg';
	import { toast, Toaster } from 'svelte-sonner';
	import type { LayoutData } from './$types';

	let { children, data }: { children: import('svelte').Snippet; data: LayoutData } = $props();

	$effect(() => {
		if (!data.flash) return;

		toast[data.flash.type](data.flash.message);
	});
</script>

<svelte:head><link rel="icon" href={favicon} /></svelte:head>
<Toaster position="top-center" richColors />
{@render children()}
