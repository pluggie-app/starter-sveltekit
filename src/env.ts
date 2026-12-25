import { defineEnvVars } from "@sveltejs/kit/env";

// Optional here so the build works before .env is filled in; createPluggie names what is missing.
const optional = (value: string | undefined) => value;

export const variables = defineEnvVars({
  PUBLIC_PLUGGIE_URL: { public: true, static: true, schema: optional },
  PUBLIC_PLUGGIE_ENVIRONMENT: { public: true, static: true, schema: optional },
  PUBLIC_PLUGGIE_PUBLISHABLE_KEY: { public: true, static: true, schema: optional },
});
