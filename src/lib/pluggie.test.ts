import { describe, expect, it, vi } from "vitest";
import { memoryStorage } from "@pluggie/sdk/client";
import { createPluggie } from "./pluggie";
import { AUTH, ENVIRONMENT, URL_BASE, json, signedIn } from "./testing";

const env = {
  PUBLIC_PLUGGIE_URL: URL_BASE,
  PUBLIC_PLUGGIE_ENVIRONMENT: ENVIRONMENT,
  PUBLIC_PLUGGIE_PUBLISHABLE_KEY: "plg_pk_test",
};

describe("createPluggie", () => {
  it("names every missing variable", () => {
    expect(() => createPluggie({ PUBLIC_PLUGGIE_URL: URL_BASE }, memoryStorage())).toThrow(
      "Missing PUBLIC_PLUGGIE_ENVIRONMENT, PUBLIC_PLUGGIE_PUBLISHABLE_KEY",
    );
  });

  it("refuses a key that is not publishable", () => {
    expect(() =>
      createPluggie({ ...env, PUBLIC_PLUGGIE_PUBLISHABLE_KEY: "plg_sk_secret" }, memoryStorage()),
    ).toThrow(TypeError);
  });

  it("signs in against the environment's Auth issuer", async () => {
    const fetchMock = vi.fn<typeof fetch>(async () => json(signedIn));
    vi.stubGlobal("fetch", fetchMock);
    try {
      const client = createPluggie(env, memoryStorage());
      const result = await client.auth.signIn({ email: "ada@example.com", password: "pw" });
      expect(result.status).toBe("signed_in");
      expect(String(fetchMock.mock.calls[0]?.[0])).toBe(`${URL_BASE}${AUTH}/sign-in`);
      expect(client.auth.user?.email).toBe("ada@example.com");
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
