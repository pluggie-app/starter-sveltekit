import { memoryStorage } from "@pluggie/sdk/client";
import { describe, expect, it, vi } from "vitest";
import { AuthStore, guardTarget } from "./auth.svelte";
import { AUTH, json, mockFetch, signedIn, storageWithSession, testClient, user } from "./testing";

const decided = { ready: true, error: null };

describe("guardTarget", () => {
  it("decides nothing until the session is known", () => {
    expect(guardTarget({ ready: false, user: null, error: null }, "/")).toBeNull();
  });

  it("decides nothing when the stored session could not be read", () => {
    expect(guardTarget({ ready: true, user: null, error: "storage is locked" }, "/")).toBeNull();
  });

  it("sends a signed-out visitor to sign-in, from any page but sign-in", () => {
    expect(guardTarget({ ...decided, user: null }, "/")).toBe("/sign-in");
    expect(guardTarget({ ...decided, user: null }, null)).toBe("/sign-in");
    expect(guardTarget({ ...decided, user: null }, "/sign-in")).toBeNull();
  });

  it("sends a signed-in visitor home from sign-in and leaves the rest alone", () => {
    expect(guardTarget({ ...decided, user }, "/sign-in")).toBe("/");
    expect(guardTarget({ ...decided, user }, "/")).toBeNull();
  });
});

describe("AuthStore", () => {
  it("is ready and signed out when there is no stored session", async () => {
    const store = new AuthStore(testClient(mockFetch(() => undefined)));
    const stop = store.start();
    await vi.waitFor(() => expect(store.ready).toBe(true));
    expect(store.user).toBeNull();
    stop();
  });

  it("starts signed in from a stored session", async () => {
    const store = new AuthStore(
      testClient(
        mockFetch(() => undefined),
        await storageWithSession(),
      ),
    );
    const stop = store.start();
    await vi.waitFor(() => expect(store.ready).toBe(true));
    expect(store.user?.email).toBe("ada@example.com");
    stop();
  });

  it("reports a stored session that cannot be read", async () => {
    const storage = {
      ...memoryStorage(),
      getItem: () => Promise.reject(new Error("storage is locked")),
    };
    const client = testClient(
      mockFetch(() => undefined),
      storage,
    );
    client.auth.ready.catch(() => undefined);
    const store = new AuthStore(client);
    const stop = store.start();
    await vi.waitFor(() => expect(store.ready).toBe(true));
    expect(store.error).toBe("storage is locked");
    expect(store.user).toBeNull();
    stop();
  });

  it("follows sign-in and sign-out", async () => {
    const client = testClient(
      mockFetch((path) =>
        path === `${AUTH}/sign-in`
          ? json(signedIn)
          : path === `${AUTH}/sign-out`
            ? json({})
            : undefined,
      ),
    );
    const store = new AuthStore(client);
    const stop = store.start();
    await vi.waitFor(() => expect(store.ready).toBe(true));
    await client.auth.signIn({ email: "ada@example.com", password: "pw" });
    expect(store.user?.email).toBe("ada@example.com");
    await client.auth.signOut();
    expect(store.user).toBeNull();
    stop();
  });

  it("stops following once stopped", async () => {
    const client = testClient(
      mockFetch((path) => (path === `${AUTH}/sign-in` ? json(signedIn) : undefined)),
    );
    const store = new AuthStore(client);
    const stop = store.start();
    await vi.waitFor(() => expect(store.ready).toBe(true));
    stop();
    await client.auth.signIn({ email: "ada@example.com", password: "pw" });
    expect(store.user).toBeNull();
  });
});
