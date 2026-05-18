const clientBreadcrumbLabels = $state<Record<string, string>>({});

export function setClientBreadcrumbLabel(clientId: string, label: string) {
	clientBreadcrumbLabels[clientId] = label;
}

export function getClientBreadcrumbLabel(clientId: string | undefined) {
	return clientId ? clientBreadcrumbLabels[clientId] : undefined;
}
