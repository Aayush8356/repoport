import { redirect } from "next/navigation";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { isAuthenticated } from "@/lib/auth";
import { getContent, getMessages } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  if (!(await isAuthenticated())) redirect("/admin/login");

  const [content, messages] = await Promise.all([getContent(), getMessages()]);
  return <AdminDashboard initialContent={content} initialMessages={messages} />;
}
