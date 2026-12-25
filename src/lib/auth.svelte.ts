import { getContext, setContext } from "svelte";
import type { AuthUser, PluggieClient } from "@pluggie/sdk/client";
import { messageOf } from "./errors";

export const SIGN_IN_ROUTE = "/sign-in";
export const HOME_ROUTE = "/";

/** Follows `client.auth.onChange` and holds the client and the signed-in user for the pages below. */
export class AuthStore {
  readonly client: PluggieClient;
  /** False until the stored session is loaded. */
  ready = $state(false);
  user = $state.raw<AuthUser | null>(null);
  /** Set when the stored session could not be read. */
  error = $state<string | null>(null);

  constructor(client: PluggieClient) {
    this.client = client;
  }

  /** Starts following the session; returns the function that stops. */
  start(): () => void {
    let active = true;
    const stop = this.client.auth.onChange((user) => {
      if (active) this.user = user;
    });
    this.client.auth.ready.then(
      () => {
        if (!active) return;
        this.user = this.client.auth.user;
        this.ready = true;
      },
      (cause: unknown) => {
        if (!active) return;
        this.error = messageOf(cause);
        this.ready = true;
      },
    );
    return () => {
      active = false;
      stop();
    };
  }
}

/** The guard: where to send the visitor, or null to stay. Nothing is decided until the session is known. */
export function guardTarget(
  auth: Pick<AuthStore, "ready" | "user" | "error">,
  routeId: string | null,
): typeof SIGN_IN_ROUTE | typeof HOME_ROUTE | null {
  if (!auth.ready || auth.error !== null) return null;
  const onSignIn = routeId === SIGN_IN_ROUTE;
  if (auth.user === null) return onSignIn ? null : SIGN_IN_ROUTE;
  return onSignIn ? HOME_ROUTE : null;
}

const KEY = Symbol("pluggie.auth");

export const setAuth = (auth: AuthStore): AuthStore => setContext(KEY, auth);

export function getAuth(): AuthStore {
  const auth = getContext<AuthStore | undefined>(KEY);
  if (auth === undefined) throw new Error("getAuth must be called below the root layout");
  return auth;
}
