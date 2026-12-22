import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import { siteContentSchema, storedMessageSchema, type SiteContent, type StoredMessage } from "./schema";

const dataDir = path.join(process.cwd(), "data");
const contentFile = path.join(dataDir, "content.json");
const messagesFile = path.join(dataDir, "messages.json");

async function readJson<T>(file: string, fallback: T): Promise<T> {
  try {
    return JSON.parse(await fs.readFile(file, "utf8")) as T;
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    if (code === "ENOENT") return fallback;
    throw error;
  }
}

async function writeJson(file: string, value: unknown) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  // Write to a temp file first so a crash can never leave half-written JSON.
  const temp = `${file}.${process.pid}.tmp`;
  await fs.writeFile(temp, `${JSON.stringify(value, null, 2)}\n`, "utf8");
  await fs.rename(temp, file);
}

export async function getContent(): Promise<SiteContent> {
  const raw = await readJson<unknown>(contentFile, null as never);
  if (!raw) throw new Error("Missing data/content.json");
  return siteContentSchema.parse(raw);
}

export async function saveContent(input: unknown): Promise<SiteContent> {
  const content = siteContentSchema.parse(input);
  await writeJson(contentFile, content);
  return content;
}

export async function getMessages(): Promise<StoredMessage[]> {
  const raw = await readJson<unknown>(messagesFile, []);
  const parsed = storedMessageSchema.array().safeParse(raw);
  return parsed.success ? parsed.data : [];
}

export async function saveMessages(messages: StoredMessage[]) {
  await writeJson(messagesFile, messages);
}
