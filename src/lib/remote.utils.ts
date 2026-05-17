import { command, getRequestEvent, query } from '$app/server';
import { error, type RemoteCommand, type RequestEvent, type RemoteQueryFunction } from '@sveltejs/kit';
import type { GenericSchema, InferInput, InferOutput } from 'valibot';

type MaybePromise<T> = T | Promise<T>;
type AuthenticatedUser = NonNullable<App.Locals['user']>;
type AuthedContext<Data> = {
	event: RequestEvent;
	user: AuthenticatedUser;
	data: Data;
};
type AuthedHandler<Data, Output> = (context: AuthedContext<Data>) => MaybePromise<Output>;

function getAuthenticatedContext<Data>(data: Data): AuthedContext<Data> {
	const event = getRequestEvent();
	const user = event.locals.user;

	if (!user) {
		error(401, 'No autenticado');
	}

	return { event, user, data };
}

export function authedQuery<Output>(handler: AuthedHandler<void, Output>): RemoteQueryFunction<void, Output>;
export function authedQuery<Schema extends GenericSchema, Output>(
	schema: Schema,
	handler: AuthedHandler<InferOutput<Schema>, Output>
): RemoteQueryFunction<InferInput<Schema>, Output, InferOutput<Schema>>;
export function authedQuery<Schema extends GenericSchema, Output>(
	schemaOrHandler: Schema | AuthedHandler<void, Output>,
	handler?: AuthedHandler<InferOutput<Schema>, Output>
) {
	if (handler) {
		return query(schemaOrHandler as Schema, async (data) => {
			return await handler(getAuthenticatedContext(data));
		});
	}

	const queryHandler = schemaOrHandler as AuthedHandler<void, Output>;
	return query(async () => {
		return await queryHandler(getAuthenticatedContext(undefined));
	});
}

export function authedCommand<Output>(handler: AuthedHandler<void, Output>): RemoteCommand<void, Output>;
export function authedCommand<Schema extends GenericSchema, Output>(
	schema: Schema,
	handler: AuthedHandler<InferOutput<Schema>, Output>
): RemoteCommand<InferInput<Schema>, Output>;
export function authedCommand<Schema extends GenericSchema, Output>(
	schemaOrHandler: Schema | AuthedHandler<void, Output>,
	handler?: AuthedHandler<InferOutput<Schema>, Output>
) {
	if (handler) {
		return command(schemaOrHandler as Schema, async (data) => {
			return await handler(getAuthenticatedContext(data));
		});
	}

	const commandHandler = schemaOrHandler as AuthedHandler<void, Output>;
	return command(async () => {
		return await commandHandler(getAuthenticatedContext(undefined));
	});
}
