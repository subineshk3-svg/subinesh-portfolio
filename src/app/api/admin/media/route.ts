import { NextResponse } from "next/server";
import { verifyAdminApi } from "@/lib/supabase/admin-auth";

export async function DELETE(request: Request) {
  const auth = await verifyAdminApi();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await request.json();
    const bucket = body?.bucket;
    const path = body?.path;

    if (
      (bucket !== "project-assets" && bucket !== "profile-assets") ||
      typeof path !== "string" ||
      !path.trim()
    ) {
      return NextResponse.json({ error: "Invalid bucket or path." }, { status: 400 });
    }

    const { error } = await auth.supabase.storage.from(bucket).remove([path]);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}
