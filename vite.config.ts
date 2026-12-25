import adapter from "@sveltejs/adapter-static";
import { sveltekit } from "@sveltejs/kit/vite";
import { defineConfig } from "vitest/config";

// SvelteKit 3 reads its config from here. A static single-page app: every route falls back to 200.html.
export default defineConfig({
  plugins: [sveltekit({ adapter: adapter({ fallback: "200.html" }) })],
  test: { environment: "jsdom", include: ["src/**/*.test.ts"] },
});
