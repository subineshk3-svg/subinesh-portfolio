import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";

/**
 * Verifies on the server that the current caller has BOTH:
 *  1) A valid authenticated Supabase session
 *  2) An explicit row in public.admin_users (also enforced by PostgreSQL RLS)
 *
 * Never trusts client-side auth checks alone.
 */
export async function requireAdminPage() {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    redirect("/admin/login?setup=required");
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/admin/login");
  }

  const { data: adminRow, error: adminError } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (adminError || !adminRow) {
    redirect("/admin/login?error=unauthorized");
  }

  return { supabase, user };
}

export async function verifyAdminApi() {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return {
      ok: false as const,
      status: 503,
      error: "Supabase backend is not configured.",
    };
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      ok: false as const,
      status: 401,
      error: "Authentication required.",
    };
  }

  const { data: adminRow, error: adminError } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (adminError || !adminRow) {
    return {
      ok: false as const,
      status: 403,
      error: "Forbidden: administrator authorization required.",
    };
  }

  return {
    ok: true as const,
    supabase,
    user,
  };
}
