import { NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/auth";
import { getMessages, saveMessages } from "@/lib/content";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Context) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json().catch(() => null);
  const read = typeof body?.read === "boolean" ? body.read : null;
  if (read === null) {
    return NextResponse.json({ error: "Expected { read: boolean }." }, { status: 400 });
  }

  const messages = await getMessages();
  const message = messages.find((item) => item.id === id);
  if (!message) return NextResponse.json({ error: "Message not found." }, { status: 404 });

  message.read = read;
  await saveMessages(messages);
  return NextResponse.json({ message });
}

export async function DELETE(_request: Request, { params }: Context) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const messages = await getMessages();
  const next = messages.filter((item) => item.id !== id);
  if (next.length === messages.length) {
    return NextResponse.json({ error: "Message not found." }, { status: 404 });
  }

  await saveMessages(next);
  return NextResponse.json({ ok: true });
}
