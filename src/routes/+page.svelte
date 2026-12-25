<script lang="ts">
  import { z } from "zod";
  import { getAuth } from "#lib/auth.svelte";
  import { messageOf } from "#lib/errors";

  const Todo = z.object({ id: z.string(), title: z.string(), done: z.boolean().nullish() });

  const auth = getAuth();
  const todos = auth.client.collection("todos", Todo);
  let items = $state.raw<z.infer<typeof Todo>[]>([]);
  let title = $state("");
  let error = $state<string | null>(null);

  // The signed-in home: lists, adds and toggles `todos`, and stays live through `subscribe`. Delete it to start your app.
  $effect(() => {
    let active = true;
    const fail = (cause: unknown) => active && (error = messageOf(cause));
    const load = () => void todos.list().then((page) => active && (items = page.items), fail);
    load();
    const stop = todos.subscribe(load, { onError: fail });
    return () => {
      active = false;
      stop();
    };
  });

  const guard = (work: Promise<unknown>) => work.catch((cause: unknown) => (error = messageOf(cause)));

  async function add(event: SubmitEvent) {
    event.preventDefault();
    await guard(todos.create({ title, done: false }).then(() => (title = "")));
  }
</script>

<main>
  <header>
    <span>{auth.user?.email}</span>
    <button type="button" onclick={() => guard(auth.client.auth.signOut())}>Sign out</button>
  </header>
  <h1>Todos</h1>
  <form onsubmit={add}>
    <input aria-label="New todo" required maxlength={300} bind:value={title} />
    <button type="submit">Add</button>
  </form>
  {#if error !== null}<p role="alert">{error}</p>{/if}
  <ul>
    {#each items as todo (todo.id)}
      <li>
        <label>
          <input type="checkbox" checked={todo.done === true} onchange={(e) => guard(todos.update(todo.id, { done: e.currentTarget.checked }))} />
          {todo.title}
        </label>
      </li>
    {/each}
  </ul>
</main>
