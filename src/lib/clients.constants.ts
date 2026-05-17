export const CLIENT_COLUMNS = [
	['displayName', 'Nombre'],
	['type', 'Tipo'],
	['legalName', 'Nombre fiscal'],
	['taxId', 'NIF/CIF'],
	['email', 'Email'],
	['phone', 'Teléfono'],
	['website', 'Web'],
	['addressLine1', 'Dirección'],
	['addressLine2', 'Dirección 2'],
	['postalCode', 'CP'],
	['city', 'Ciudad'],
	['province', 'Provincia'],
	['country', 'País'],
	['billingEmail', 'Email facturación'],
	['paymentTermsDays', 'Días de pago'],
	['invoiceLanguage', 'Idioma'],
	['currency', 'Moneda'],
	['notes', 'Notas'],
	['isActive', 'Activo']
] as const;

export type ClientColumnKey = (typeof CLIENT_COLUMNS)[number][0];

export const CLIENT_COLUMN_KEYS = CLIENT_COLUMNS.map(([key]) => key) as ClientColumnKey[];
export const REQUIRED_CLIENT_COLUMN_KEYS = ['displayName'] as const satisfies ClientColumnKey[];
