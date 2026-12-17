// temporary: verifies the coverage report from reusable-workflows@v2 (do not merge)
import { fileURLToPath } from 'node:url';
import type { ConfigEnv, UserConfig } from 'vite';
import { mergeConfig, defineConfig, configDefaults } from 'vitest/config';
import viteConfig from './vite.config';

export default defineConfig(async (env: ConfigEnv) => {
	const base: UserConfig =
		typeof viteConfig === 'function'
			? await viteConfig(env)
			: await Promise.resolve(viteConfig);

	return mergeConfig(base, {
		test: {
			environment: 'jsdom',
			exclude: [
				...configDefaults.exclude,
				'e2e/**',
			],
			coverage: {
				// without `include` Vitest only reports files imported by tests,
				// so untested files would be invisible instead of 0%
				include: [
					'src/**/*.{js,ts,vue}',
				],
				exclude: [
					'**/*.d.ts',
					'**/*.{test,spec,config}.*',
					'**/{__tests__,tests,test,e2e,gen,gen-wire,locale}/**',
				],
			},
			root: fileURLToPath(new URL('./', import.meta.url)),
			server: {
				deps: {
					// [Claude] @webitel packages ship raw .ts source under node_modules;
					// [Claude] inline them so Vite transforms the types instead of Node's loader
					inline: [
						/@webitel\//,
					],
				},
			},
		},
	});
});
