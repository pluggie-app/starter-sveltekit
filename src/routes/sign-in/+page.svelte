<script lang="ts">
  import type { SignUpResult } from "@pluggie/sdk/client";
  import { getAuth } from "#lib/auth.svelte";
  import { messageOf } from "#lib/errors";

  type Step =
    | { kind: "credentials" }
    | { kind: "confirm"; verificationId: string }
    | { kind: "mfa"; mfaToken: string };

  const { client } = getAuth();
  let mode = $state<"sign-in" | "sign-up">("sign-in");
  let step = $state<Step>({ kind: "credentials" });
  let email = $state("");
  let password = $state("");
  let code = $state("");
  let error = $state<string | null>(null);
  let busy = $state(false);

  const label = $derived(
    { credentials: mode === "sign-up" ? "Create account" : "Sign in", confirm: "Confirm email", mfa: "Verify code" }[step.kind],
  );

  function send(): Promise<SignUpResult> {
    if (step.kind === "mfa") return client.auth.completeMfa({ mfaToken: step.mfaToken, code });
    if (step.kind === "confirm") return client.auth.confirmSignUp({ verificationId: step.verificationId, code });
    return mode === "sign-up" ? client.auth.signUp({ email, password }) : client.auth.signIn({ email, password });
  }

  async function submit(event: SubmitEvent) {
    event.preventDefault();
    busy = true;
    error = null;
    try {
      const result = await send();
      code = "";
      // A signed-in result needs nothing here: auth.onChange lets the layout guard send you home.
      if (result.status === "mfa_required") step = { kind: "mfa", mfaToken: result.mfaToken };
      else if (result.status === "verification_sent") step = { kind: "confirm", verificationId: result.verificationId };
    } catch (cause) {
      error = messageOf(cause);
    } finally {
      busy = false;
    }
  }
</script>

<main>
  <h1>{label}</h1>
  <form class="stacked" onsubmit={submit}>
    {#if step.kind === "credentials"}
      <label>
        Email
        <input type="email" autocomplete="email" required bind:value={email} />
      </label>
      <label>
        Password
        <input type="password" autocomplete={mode === "sign-up" ? "new-password" : "current-password"} required bind:value={password} />
      </label>
    {:else}
      <label>
        {step.kind === "mfa" ? "Authenticator code" : "Code from your email"}
        <input autocomplete="one-time-code" inputmode="numeric" required bind:value={code} />
      </label>
    {/if}
    {#if error !== null}<p role="alert">{error}</p>{/if}
    <button type="submit" disabled={busy}>{label}</button>
  </form>
  {#if step.kind === "credentials"}
    <button type="button" onclick={() => (mode = mode === "sign-in" ? "sign-up" : "sign-in")}>
      {mode === "sign-in" ? "Need an account? Sign up" : "Have an account? Sign in"}
    </button>
  {/if}
</main>
