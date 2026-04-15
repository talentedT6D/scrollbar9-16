import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Lazily instantiate the Supabase client so that simply importing this module
// during server prerendering does not throw when env vars are not yet
// available. The client is only needed from inside `useEffect`/event handlers
// in client components, so the actual call to `createClient` is deferred
// until the first property access at runtime.
let cached: SupabaseClient | undefined;

function getClient(): SupabaseClient {
  if (cached) return cached;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY environment variable."
    );
  }

  cached = createClient(url, key);
  return cached;
}

export const supabase = new Proxy({} as SupabaseClient, {
  get(_target, prop) {
    const client = getClient();
    const value = Reflect.get(client, prop);
    return typeof value === "function" ? value.bind(client) : value;
  },
});
