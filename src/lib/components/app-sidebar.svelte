<script lang="ts">
	import DashboardIcon from "@tabler/icons-svelte/icons/dashboard";
	import HelpIcon from "@tabler/icons-svelte/icons/help";
	import InnerShadowTopIcon from "@tabler/icons-svelte/icons/inner-shadow-top";
	import SearchIcon from "@tabler/icons-svelte/icons/search";
	import SettingsIcon from "@tabler/icons-svelte/icons/settings";
	import NavMain from "./nav-main.svelte";
	import NavSecondary from "./nav-secondary.svelte";
	import NavUser from "./nav-user.svelte";
	import * as Sidebar from "$lib/components/ui/sidebar/index.js";
	import type { ComponentProps } from "svelte";

	const data = {
		user: {
			name: "Usuario",
			email: "user@user.com",
			avatar: "",
		},
		navMain: [
			{
				title: "Panel",
				url: "/panel",
				icon: DashboardIcon,
			},
		],
		navSecondary: [
			{
				title: "Configuración",
				url: "#",
				icon: SettingsIcon,
			},
			{
				title: "Ayuda",
				url: "#",
				icon: HelpIcon,
			},
			{
				title: "Buscar",
				url: "#",
				icon: SearchIcon,
			},
		],
	};

	let { ...restProps }: ComponentProps<typeof Sidebar.Root> = $props();
</script>

<Sidebar.Root collapsible="offcanvas" {...restProps}>
	<Sidebar.Header>
		<Sidebar.Menu>
			<Sidebar.MenuItem>
				<Sidebar.MenuButton class="data-[slot=sidebar-menu-button]:!p-1.5">
					{#snippet child({ props })}
						<a href="/panel" {...props}>
							<InnerShadowTopIcon class="!size-5" />
							<span class="text-base font-semibold">ContaECO</span>
						</a>
					{/snippet}
				</Sidebar.MenuButton>
			</Sidebar.MenuItem>
		</Sidebar.Menu>
	</Sidebar.Header>
	<Sidebar.Content>
		<NavMain items={data.navMain} />
		<NavSecondary items={data.navSecondary} class="mt-auto" />
	</Sidebar.Content>
	<Sidebar.Footer>
		<NavUser user={data.user} />
	</Sidebar.Footer>
</Sidebar.Root>
