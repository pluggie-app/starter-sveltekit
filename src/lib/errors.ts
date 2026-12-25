/** The text to show for anything thrown: a `PluggieError` carries a readable message. */
export const messageOf = (error: unknown): string =>
  error instanceof Error ? error.message : "Something went wrong";
