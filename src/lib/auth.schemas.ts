import * as v from 'valibot';

export const passwordSchema = v.pipe(
	v.string(),
	v.minLength(6, 'La contraseña debe tener al menos 6 caracteres')
);

export const redirectToSchema = v.optional(v.string());

export const loginSchema = v.object({
	email: v.pipe(v.string(), v.email('Introduce un correo electrónico válido')),
	password: passwordSchema,
	redirectTo: redirectToSchema
});

export const registerSchema = v.object({
	email: v.pipe(v.string(), v.email('Introduce un correo electrónico válido')),
	password: passwordSchema,
	confirmPassword: passwordSchema
});
