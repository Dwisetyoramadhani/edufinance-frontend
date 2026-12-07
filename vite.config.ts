import tailwindcss from '@tailwindcss/vite';
import adapter from '@sveltejs/adapter-auto';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

const extraAllowedHosts = (process.env.TUNNEL_ALLOWED_HOSTS ?? '')
	.split(',')
	.map((host) => host.trim())
	.filter(Boolean);

const tunnelAllowedHosts = ['.trycloudflare.com', ...extraAllowedHosts];

const trustedOrigins = (process.env.TUNNEL_TRUSTED_ORIGINS ?? '')
	.split(',')
	.map((origin) => origin.trim())
	.filter(Boolean);

export default defineConfig({
	server: {
		host: '127.0.0.1',
		port: 5173,
		allowedHosts: tunnelAllowedHosts
	},
	preview: {
		host: '127.0.0.1',
		port: 4173,
		allowedHosts: tunnelAllowedHosts
	},
	plugins: [
		tailwindcss(),
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},

			// adapter-auto only supports some environments, see https://svelte.dev/docs/kit/adapter-auto for a list.
			// If your environment is not supported, or you settled on a specific environment, switch out the adapter.
			// See https://svelte.dev/docs/kit/adapters for more information about adapters.
			adapter: adapter(),
			...(trustedOrigins.length > 0 ? { csrf: { trustedOrigins } } : {}),
			alias: {
				$features: 'src/features',
				$shared: 'src/shared',
				$styles: 'src/styles'
			}
		})
	]
});
