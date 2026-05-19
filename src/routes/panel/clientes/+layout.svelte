<script module lang="ts">
	import { defineBreadcrumb } from '$lib/breadcrumb';

	export const breadcrumb = defineBreadcrumb({ label: 'Clientes', href: '/panel/clientes' });
</script>

<script lang="ts">
	let { children } = $props();
</script>

{@render children()}
