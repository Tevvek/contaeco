export const CONCEPT_COLUMNS = [
	['name', 'Nombre'],
	['type', 'Tipo'],
	['reference', 'Referencia'],
	['description', 'Descripción'],
	['unit', 'Unidad'],
	['unitPrice', 'Precio'],
	['taxRate', 'IVA'],
	['notes', 'Notas'],
	['isActive', 'Activo']
] as const;

export type ConceptColumnKey = (typeof CONCEPT_COLUMNS)[number][0];

export const CONCEPT_COLUMN_KEYS = CONCEPT_COLUMNS.map(([key]) => key) as ConceptColumnKey[];
export const REQUIRED_CONCEPT_COLUMN_KEYS = ['name'] as const satisfies ConceptColumnKey[];
