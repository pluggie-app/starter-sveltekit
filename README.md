# starter-sveltekit

A SvelteKit app on Pluggie, in TypeScript (Svelte 5 runes). This is the `sveltekit` kit: the SDK
installed and wired, email and password sign-in working, a basic `pluggie.yaml` and the folder
structure, nothing else. It is a static single-page app (`adapter-static` with a fallback page). The
signed-in page lists, adds and live-updates a `todos` collection to show the wiring; delete
`src/routes/+page.svelte`'s todo list and start your app.

## Five minutes

1. Create the app: `git clone https://github.com/pluggie-app/starter-sveltekit my-app` (or
   `pluggie init my-app --kit sveltekit`), then `cd my-app && npm install`.
2. Create the collections: `pluggie config apply -f pluggie.yaml`. It makes `todos`, readable and
   writable by the signed-in owner only.
3. Mint a publishable key for the environment: `pluggie tokens create --scope delivery`. It starts
   with `plg_pk_` and is safe in a page.
4. `cp .env.example .env` and fill in `PUBLIC_PLUGGIE_ENVIRONMENT` and `PUBLIC_PLUGGIE_PUBLISHABLE_KEY`.
5. `npm run dev`, open the page, sign up and add a todo.

`npm run build` builds the static site into `build/`; `npm run typecheck` type-checks; `npm test` runs the
tests.

## Where to go next

- `client.push.register({ token, platform })`: register a device for push notifications.
- `client.collection(name).upload(file, { field, entryId })`: store a file and attach it to an entry.
- `client.services.*`: the service operations an end user may call (chat, subscriptions, analytics, ai).
- The [demo apps](https://github.com/pluggie-app/demos), built on this kit, show whole products.

## Folder structure

```
.env.example              the three PUBLIC_PLUGGIE_* variables; copy to .env
pluggie.yaml              the collections, applied with `pluggie config apply`
vite.config.ts            SvelteKit 3 config (static adapter) and Vitest
src/
  app.html                the page shell
  app.css
  lib/
    pluggie.ts            the one place the client is created, from the environment
    auth.svelte.ts        AuthStore (a rune store following auth.onChange) and the guardTarget rule
    errors.ts             the text shown for a thrown error
    *.test.ts             Vitest with a mocked fetch; testing.ts holds the helpers
  routes/
    +layout.ts            single-page app: no server rendering
    +layout.svelte        creates the client in the browser and holds the guard
    sign-in/+page.svelte  sign in, sign up with the confirm code, and the MFA step when asked for
    +page.svelte          the example page: list, create and subscribe
```

## API reference

On your Pluggie site (`https://pluggie.app`, or your own origin): [`/docs/api`](https://pluggie.app/docs/api) and `/docs/api/<service id>`; OpenAPI at `/api-reference/openapi/all.json`; Postman at `/api-reference/postman/all.postman_collection.json` with `/api-reference/postman/pluggie.postman_environment.json` (set `baseUrl` and `token` to your own).

## License

MIT
