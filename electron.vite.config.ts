import { resolve } from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, externalizeDepsPlugin } from "electron-vite";
import topLevelAwait from "vite-plugin-top-level-await";
import wasm from "vite-plugin-wasm";

// Shared alias configuration
const aliases = {
	"@/app": resolve(__dirname, "app"),
	"@/lib": resolve(__dirname, "lib"),
	"@/resources": resolve(__dirname, "resources"),
};

export default defineConfig({
	main: {
		build: {
			rollupOptions: {
				input: {
					main: resolve(__dirname, "lib/main/main.ts"),
				},
			},
		},
		resolve: {
			alias: aliases,
		},
		plugins: [externalizeDepsPlugin()],
	},
	preload: {
		build: {
			rollupOptions: {
				input: {
					preload: resolve(__dirname, "lib/preload/preload.ts"),
				},
			},
		},
		resolve: {
			alias: aliases,
		},
		plugins: [externalizeDepsPlugin()],
	},
	renderer: {
		root: "./app",
		build: {
			rollupOptions: {
				input: {
					index: resolve(__dirname, "app/index.html"),
				},
			},
		},
		resolve: {
			alias: aliases,
		},
		plugins: [tailwindcss(), react(), wasm(), topLevelAwait()],
	},
});
