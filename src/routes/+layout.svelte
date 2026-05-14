<script lang="ts">
	import './layout.css';
	import favicon from '$lib/assets/favicon.svg';
	import { Toaster } from 'sonner-svelte';
	import EmptyToastIcon from '$lib/components/empty-toast-icon.svelte';

	let { children } = $props();
</script>

<svelte:head><link rel="icon" href={favicon} /></svelte:head>
<Toaster
	position="top-center"
	richColors={true}
	hotkey={['altKey', 'KeyT']}
	offset="32px"
	visibleToasts={3}
	expand={false}
	theme="dark"
	dir="auto"
	invert={false}
	duration={4000}
	gap={14}
	closeButton={false}
	toastOptions={{}}
	portal="body"
	class=""
	style=""
	loadingIcon={EmptyToastIcon}
/>
{@render children()}
