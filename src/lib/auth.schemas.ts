import * as v from 'valibot';

export const passwordSchema = v.pipe(
	v.string(),
	v.minLength(6, 'La contraseña debe tener al menos 6 caracteres')
);

export const loginSchema = v.object({
	email: v.pipe(v.string(), v.email('Introduce un correo electrónico válido')),
	password: passwordSchema
});

export const registerSchema = v.object({
	email: v.pipe(v.string(), v.email('Introduce un correo electrónico válido')),
	password: passwordSchema,
	confirmPassword: passwordSchema
});
