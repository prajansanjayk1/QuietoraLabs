import { createMiddleware } from "@tanstack/react-start";

/** Supabase keeps a signed-in person under a key of this form. */
const signedIn = () => {
  try {
    return Object.keys(window.localStorage).some((k) => /^sb-.+-auth-token/.test(k));
  } catch {
    return false;
  }
};

/**
 * Sends the sign-in along with every server call. The sign-in library is large and only the
 * admin pages have accounts, so visitors who never signed in don't download it.
 */
export const attachAuth = createMiddleware({ type: "function" }).client(async ({ next }) => {
  if (!signedIn()) return next();
  const { supabase } = await import("@/integrations/supabase/client");
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  return next({ headers: token ? { Authorization: `Bearer ${token}` } : {} });
});
