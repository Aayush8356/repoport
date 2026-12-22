import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { messageInputSchema, type StoredMessage } from "@/lib/schema";
import { getMessages, saveMessages } from "@/lib/content";
import { isAuthenticated } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json(await getMessages());
}

// Public endpoint used by the contact form.
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const parsed = messageInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  // Honeypot field was filled — quietly pretend it worked.
  if (parsed.data.website) return NextResponse.json({ ok: true });

  const message: StoredMessage = {
    id: randomUUID(),
    name: parsed.data.name,
    email: parsed.data.email,
    message: parsed.data.message,
    createdAt: new Date().toISOString(),
    read: false,
  };

  const messages = await getMessages();
  messages.unshift(message);
  await saveMessages(messages);

  return NextResponse.json({ ok: true }, { status: 201 });
}
