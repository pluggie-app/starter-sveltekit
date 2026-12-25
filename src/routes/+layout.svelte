<script lang="ts">
  import { browser } from "$app/env";
  import { goto } from "$app/navigation";
  import { resolve } from "$app/paths";
  import { page } from "$app/state";
  import * as publicEnv from "$app/env/public";
  import { AuthStore, guardTarget, setAuth } from "#lib/auth.svelte";
  import { messageOf } from "#lib/errors";
  import { createPluggie } from "#lib/pluggie";
  import "../app.css";

  let { children } = $props();

  // The client exists only in the browser. The namespace import keeps the build working before .env is filled in.
  function setup(): { auth: AuthStore | null; setupError: string | null } {
    if (!browser) return { auth: null, setupError: null };
    try {
      return { auth: setAuth(new AuthStore(createPluggie({ ...publicEnv }))), setupError: null };
    } catch (cause) {
      return { auth: null, setupError: messageOf(cause) };
    }
  }
  const { auth, setupError } = setup();

  const target = $derived(auth === null ? null : guardTarget(auth, page.route.id));

  $effect(() => auth?.start());
  $effect(() => {
    if (target !== null) void goto(resolve(target), { replaceState: true });
  });
</script>

{#if setupError !== null}
  <main><p role="alert">{setupError}</p></main>
{:else if auth === null || !auth.ready}
  <main><p>Loading…</p></main>
{:else if auth.error !== null}
  <main><p role="alert">{auth.error}</p></main>
{:else if target === null}
  {@render children()}
{/if}
