import { ENV } from '$shared/config/env';
import type { RequestHandler } from './$types';

const forward: RequestHandler = async ({ request, params, locals, url }) => {
	if (!locals.accessToken) {
		return Response.json({ error: 'Sesi login tidak ditemukan.' }, { status: 401 });
	}

	const backendPath = params.path;
	if (!backendPath.startsWith('api/') && backendPath !== 'auth/login') {
		return Response.json({ error: 'Path backend tidak diizinkan.' }, { status: 404 });
	}

	const headers = new Headers({
		Accept: request.headers.get('accept') ?? 'application/json',
		Authorization: `Bearer ${locals.accessToken}`
	});
	const contentType = request.headers.get('content-type');
	if (contentType) headers.set('Content-Type', contentType);

	try {
		const upstream = await fetch(`${ENV.API_URL}/${backendPath}${url.search}`, {
			method: request.method,
			headers,
			...(request.method === 'GET' || request.method === 'HEAD'
				? {}
				: { body: await request.arrayBuffer() }),
			cache: 'no-store'
		});
		const responseHeaders = new Headers();
		for (const name of ['content-type', 'content-disposition', 'cache-control']) {
			const value = upstream.headers.get(name);
			if (value) responseHeaders.set(name, value);
		}
		return new Response(upstream.body, {
			status: upstream.status,
			headers: responseHeaders
		});
	} catch {
		return Response.json({ error: 'Backend tidak dapat dihubungi.' }, { status: 502 });
	}
};

export const GET = forward;
export const POST = forward;
export const PATCH = forward;
export const DELETE = forward;
