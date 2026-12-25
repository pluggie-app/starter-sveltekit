import {
  createPluggieClient,
  localStorageAdapter,
  type PluggieClient,
  type SessionStorage,
} from "@pluggie/sdk/client";

export interface PluggieEnv {
  PUBLIC_PLUGGIE_URL?: string;
  PUBLIC_PLUGGIE_ENVIRONMENT?: string;
  PUBLIC_PLUGGIE_PUBLISHABLE_KEY?: string;
}

const REQUIRED = [
  "PUBLIC_PLUGGIE_URL",
  "PUBLIC_PLUGGIE_ENVIRONMENT",
  "PUBLIC_PLUGGIE_PUBLISHABLE_KEY",
] as const;

/** The one place the client is made, from the `PUBLIC_PLUGGIE_*` variables. Call it in the browser only; the session survives a reload in localStorage. */
export function createPluggie(
  env: PluggieEnv,
  storage: SessionStorage = localStorageAdapter(),
): PluggieClient {
  const missing = REQUIRED.filter((name) => !env[name]);
  if (missing.length > 0)
    throw new Error(`Missing ${missing.join(", ")}: copy .env.example to .env and fill them in`);
  return createPluggieClient({
    url: env.PUBLIC_PLUGGIE_URL ?? "",
    environment: env.PUBLIC_PLUGGIE_ENVIRONMENT ?? "",
    publishableKey: env.PUBLIC_PLUGGIE_PUBLISHABLE_KEY ?? "",
    storage,
  });
}
