import { NextResponse } from "next/server";
import { verifyAdminApi } from "@/lib/supabase/admin-auth";
import { projectSchema } from "@/lib/validation";

export async function GET() {
  const auth = await verifyAdminApi();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { data, error } = await auth.supabase
    .from("projects")
    .select("*")
    .order("updated_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ projects: data ?? [] });
}

export async function POST(request: Request) {
  const auth = await verifyAdminApi();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await request.json();
    const parsed = projectSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Validation failed",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const payload = {
      ...parsed.data,
      created_at: parsed.data.created_at
        ? new Date(parsed.data.created_at).toISOString()
        : new Date().toISOString(),
    };

    const { data, error } = await auth.supabase
      .from("projects")
      .insert(payload)
      .select()
      .single();

    if (error) {
      const status = error.code === "23505" ? 409 : 500;
      const message =
        error.code === "23505"
          ? "A project with this slug already exists."
          : error.message;
      return NextResponse.json({ error: message }, { status });
    }

    return NextResponse.json({ project: data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}
