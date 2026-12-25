import { createPluggieClient, memoryStorage, type PluggieClient } from "@pluggie/sdk/client";
import { vi } from "vitest";

export const ENVIRONMENT = "env_test";
export const URL_BASE = "http://localhost:3300";

export const user = {
  id: "u1",
  email: "ada@example.com",
  emailVerified: true,
  name: null,
  status: "active",
  providers: ["password"],
  mfa: false,
  lastSignInAt: null,
  createdAt: "2026-01-01T00:00:00Z",
};

export const signedIn = {
  status: "signed_in",
  accessToken: "access",
  tokenType: "Bearer",
  expiresIn: 3600,
  refreshToken: "refresh",
  refreshExpiresAt: "2999-01-01T00:00:00Z",
  user,
};

export const json = (body: unknown, status = 200): Response =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

export type Handler = (path: string, init: RequestInit | undefined) => Response | undefined;

/** A fetch that answers by path; an unhandled path fails the test loudly. A feed request stays open until aborted. */
export function mockFetch(handler: Handler) {
  return vi.fn<typeof fetch>(async (input, init) => {
    const url = new URL(input instanceof Request ? input.url : String(input));
    const answer = handler(url.pathname, init);
    if (answer !== undefined) return answer;
    if (url.pathname === "/api/v1/changes/stream") {
      return new Response(
        new ReadableStream({
          start(controller) {
            init?.signal?.addEventListener("abort", () => controller.close());
          },
        }),
      );
    }
    throw new Error(`Unexpected request: ${init?.method ?? "GET"} ${url.pathname}`);
  });
}

export function testClient(fetchMock: typeof fetch, storage = memoryStorage()): PluggieClient {
  return createPluggieClient({
    url: URL_BASE,
    environment: ENVIRONMENT,
    publishableKey: "plg_pk_test",
    storage,
    fetch: fetchMock,
  });
}

/** A storage that already holds a signed-in session, as after a reload. */
export async function storageWithSession() {
  const storage = memoryStorage();
  await storage.setItem(
    `pluggie.session.${ENVIRONMENT}`,
    JSON.stringify({
      accessToken: signedIn.accessToken,
      refreshToken: signedIn.refreshToken,
      expiresAt: Date.now() + 3_600_000,
      refreshExpiresAt: signedIn.refreshExpiresAt,
      user,
    }),
  );
  return storage;
}

export const AUTH = `/api/v1/_svc/auth/id/${ENVIRONMENT}`;
