import { randomUUID } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/auth";

export const dynamic = "force-dynamic";

const uploadsDir = path.join(process.cwd(), "public", "uploads");
const IMAGE_TYPES: Record<string, string> = {
  "image/png": ".png",
  "image/jpeg": ".jpg",
  "image/webp": ".webp",
  "image/avif": ".avif",
};

export async function POST(request: Request) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  const kind = form?.get("kind");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file received." }, { status: 400 });
  }

  let extension: string;
  let maxBytes: number;

  if (kind === "resume") {
    const looksLikePdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
    if (!looksLikePdf) {
      return NextResponse.json({ error: "Résumé must be a PDF file." }, { status: 400 });
    }
    extension = ".pdf";
    maxBytes = 8 * 1024 * 1024;
  } else if (kind === "image") {
    extension = IMAGE_TYPES[file.type] ?? "";
    if (!extension) {
      return NextResponse.json(
        { error: "Use a PNG, JPG, WebP, or AVIF image." },
        { status: 400 },
      );
    }
    maxBytes = 6 * 1024 * 1024;
  } else {
    return NextResponse.json({ error: "Unknown upload type." }, { status: 400 });
  }

  if (file.size > maxBytes) {
    return NextResponse.json(
      { error: `That file is too large (max ${Math.round(maxBytes / 1024 / 1024)} MB).` },
      { status: 400 },
    );
  }

  const filename =
    kind === "resume" ? `resume-${Date.now()}.pdf` : `${kind}-${randomUUID().slice(0, 8)}${extension}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  // A real PDF starts with "%PDF"; reject renamed files.
  if (kind === "resume" && buffer.subarray(0, 4).toString() !== "%PDF") {
    return NextResponse.json({ error: "That file doesn't look like a valid PDF." }, { status: 400 });
  }

  await fs.mkdir(uploadsDir, { recursive: true });
  await fs.writeFile(path.join(uploadsDir, filename), buffer);

  return NextResponse.json({ url: `/uploads/${filename}` });
}
