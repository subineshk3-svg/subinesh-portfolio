import { NextResponse } from "next/server";
import { verifyAdminApi } from "@/lib/supabase/admin-auth";
import { extractStoragePath } from "@/lib/utils";
import { projectSchema } from "@/lib/validation";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await verifyAdminApi();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  if (!id) {
    return NextResponse.json({ error: "Project ID is required." }, { status: 400 });
  }

  try {
    const body = await request.json();
    const parsed = projectSchema.partial().safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Validation failed",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const updatePayload: Record<string, unknown> = { ...parsed.data };
    if (typeof parsed.data.created_at === "string" && parsed.data.created_at) {
      updatePayload.created_at = new Date(parsed.data.created_at).toISOString();
    }

    const { data, error } = await auth.supabase
      .from("projects")
      .update(updatePayload)
      .eq("id", id)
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

    return NextResponse.json({ project: data });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await verifyAdminApi();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  if (!id) {
    return NextResponse.json({ error: "Project ID is required." }, { status: 400 });
  }

  // Load record first so we can remove orphaned storage images safely
  const { data: existing, error: fetchError } = await auth.supabase
    .from("projects")
    .select("id, cover_image, screenshots")
    .eq("id", id)
    .maybeSingle();

  if (fetchError) {
    return NextResponse.json({ error: fetchError.message }, { status: 500 });
  }

  if (!existing) {
    return NextResponse.json({ error: "Project not found." }, { status: 404 });
  }

  const { error: deleteError } = await auth.supabase
    .from("projects")
    .delete()
    .eq("id", id);

  if (deleteError) {
    return NextResponse.json({ error: deleteError.message }, { status: 500 });
  }

  // Collect storage paths owned by this project and remove any not referenced elsewhere
  const urlsToCheck = [
    existing.cover_image,
    ...(Array.isArray(existing.screenshots) ? existing.screenshots : []),
  ].filter(Boolean) as string[];

  if (urlsToCheck.length > 0) {
    const { data: otherProjects } = await auth.supabase
      .from("projects")
      .select("cover_image, screenshots");

    const stillReferenced = new Set<string>();
    for (const p of otherProjects || []) {
      if (p.cover_image) stillReferenced.add(p.cover_image);
      if (Array.isArray(p.screenshots)) {
        p.screenshots.forEach((s: string) => stillReferenced.add(s));
      }
    }

    const pathsToRemove = urlsToCheck
      .filter((u) => !stillReferenced.has(u))
      .map((u) => extractStoragePath(u, "project-assets"))
      .filter((p): p is string => Boolean(p));

    if (pathsToRemove.length > 0) {
      await auth.supabase.storage.from("project-assets").remove(pathsToRemove);
    }
  }

  return NextResponse.json({ success: true });
}
