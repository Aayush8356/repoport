import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { ZodError } from "zod";
import { isAuthenticated } from "@/lib/auth";
import { getContent, saveContent } from "@/lib/content";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json(await getContent());
}

export async function PUT(request: Request) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const input = await request.json();
    const saved = await saveContent(input);
    revalidatePath("/", "layout");
    return NextResponse.json({ content: saved });
  } catch (error) {
    if (error instanceof ZodError) {
      const first = error.issues[0];
      return NextResponse.json(
        { error: `${first.path.join(".") || "Content"}: ${first.message}` },
        { status: 400 },
      );
    }
    console.error("Failed to save content", error);
    return NextResponse.json({ error: "Could not save your changes." }, { status: 500 });
  }
}
