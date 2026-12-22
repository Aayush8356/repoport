"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { SiteContent, StoredMessage } from "@/lib/schema";
import { ArrowUpRight, Asterisk } from "@/components/Icons";
import { AboutEditor } from "./AboutEditor";
import { ContactEditor } from "./ContactEditor";
import { ExperienceEditor } from "./ExperienceEditor";
import { Inbox } from "./Inbox";
import { ProfileEditor } from "./ProfileEditor";
import { ProjectsEditor } from "./ProjectsEditor";
import { SkillsEditor } from "./SkillsEditor";

type TabId = "profile" | "about" | "projects" | "experience" | "skills" | "contact" | "inbox";

const tabs: { id: TabId; label: string; hint: string }[] = [
  { id: "profile", label: "Profile & hero", hint: "Identity and résumé" },
  { id: "about", label: "About", hint: "Story, portrait, principles" },
  { id: "projects", label: "Projects", hint: "Selected work" },
  { id: "experience", label: "Experience", hint: "Roles and timeline" },
  { id: "skills", label: "Skills", hint: "Toolkit groups" },
  { id: "contact", label: "Contact", hint: "Email and social links" },
  { id: "inbox", label: "Inbox", hint: "Messages from your form" },
];

type Props = {
  initialContent: SiteContent;
  initialMessages: StoredMessage[];
};

type Toast = { type: "success" | "error"; message: string } | null;

export function AdminDashboard({ initialContent, initialMessages }: Props) {
  const router = useRouter();
  const [tab, setTab] = useState<TabId>("profile");
  const [content, setContent] = useState<SiteContent>(initialContent);
  const [savedJson, setSavedJson] = useState(() => JSON.stringify(initialContent));
  const [messages, setMessages] = useState<StoredMessage[]>(initialMessages);
  const [saving, setSaving] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [toast, setToast] = useState<Toast>(null);
  const toastTimer = useRef<number | null>(null);

  const dirty = JSON.stringify(content) !== savedJson;
  const unread = messages.filter((message) => !message.read).length;
  const activeTab = tabs.find((item) => item.id === tab) ?? tabs[0];

  const showToast = useCallback((next: Toast) => {
    setToast(next);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    if (next) toastTimer.current = window.setTimeout(() => setToast(null), 4500);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const refreshMessages = useCallback(async () => {
    setRefreshing(true);
    try {
      const response = await fetch("/api/messages", { cache: "no-store" });
      if (response.status === 401) {
        window.location.assign("/admin/login");
        return;
      }
      if (response.ok) setMessages(await response.json());
    } catch {
      // Keep showing what we already have; the user can press Refresh again.
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (tab === "inbox") void refreshMessages();
  }, [tab, refreshMessages]);

  function selectTab(next: TabId) {
    setTab(next);
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  async function save() {
    if (saving) return;
    setSaving(true);
    try {
      const response = await fetch("/api/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(content),
      });
      if (response.status === 401) {
        window.location.assign("/admin/login");
        return;
      }
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "Could not save your changes.");

      const saved = result.content as SiteContent;
      setContent(saved);
      setSavedJson(JSON.stringify(saved));
      showToast({ type: "success", message: "Saved — your portfolio is live." });
      router.refresh();
    } catch (error) {
      showToast({ type: "error", message: error instanceof Error ? error.message : "Could not save your changes." });
    } finally {
      setSaving(false);
    }
  }

  async function logout() {
    if (dirty && !window.confirm("You have unsaved changes. Log out anyway?")) return;
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      window.location.assign("/admin/login");
    }
  }

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <a className="admin-brand" href="/" target="_blank" rel="noreferrer" aria-label="Open portfolio in a new tab">
          <span className="admin-brand__mark" aria-hidden="true">
            <Asterisk />
          </span>
          <span>
            <strong>{content.meta.name}</strong>
            <small>Content studio</small>
          </span>
        </a>

        <nav className="admin-nav" aria-label="Admin sections">
          <p className="admin-sidebar__label">Manage content</p>
          {tabs.map((item, index) => (
            <button
              key={item.id}
              type="button"
              className={`admin-nav__btn${tab === item.id ? " is-active" : ""}`}
              onClick={() => selectTab(item.id)}
              aria-current={tab === item.id ? "page" : undefined}
            >
              <span className="admin-nav__num">{String(index + 1).padStart(2, "0")}</span>
              <span className="admin-nav__text">
                {item.label}
                <small>{item.hint}</small>
              </span>
              {item.id === "inbox" && unread > 0 ? <span className="admin-nav__badge">{unread}</span> : null}
            </button>
          ))}
        </nav>

        <div className="admin-sidebar__foot">
          <p className="admin-sidebar__note">Changes go live as soon as you hit save.</p>
          <a className="admin-side-link" href="/" target="_blank" rel="noreferrer">
            View portfolio <ArrowUpRight />
          </a>
          <button type="button" className="admin-side-link admin-side-link--button" onClick={logout}>
            Log out
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div>
            <p className="admin-eyebrow">Content studio / {activeTab.label}</p>
            <h1>{activeTab.label}</h1>
          </div>
          <div className="admin-topbar__actions">
            <span className={`admin-status${dirty ? " is-dirty" : ""}`}>
              <i aria-hidden="true" />
              {saving ? "Saving…" : dirty ? "Unsaved changes" : "All changes saved"}
            </span>
            <button type="button" className="admin-btn admin-btn--primary admin-save" onClick={save} disabled={saving || !dirty}>
              {saving ? "Saving…" : dirty ? "Save changes" : "Saved"}
            </button>
          </div>
        </header>

        <div
          className="admin-content"
          role="tabpanel"
          id={`panel-${tab}`}
          aria-label={activeTab.label}
        >
          {tab === "profile" ? <ProfileEditor content={content} setContent={setContent} /> : null}
          {tab === "about" ? <AboutEditor content={content} setContent={setContent} /> : null}
          {tab === "projects" ? <ProjectsEditor content={content} setContent={setContent} /> : null}
          {tab === "experience" ? <ExperienceEditor content={content} setContent={setContent} /> : null}
          {tab === "skills" ? <SkillsEditor content={content} setContent={setContent} /> : null}
          {tab === "contact" ? <ContactEditor content={content} setContent={setContent} /> : null}
          {tab === "inbox" ? (
            <Inbox messages={messages} setMessages={setMessages} onRefresh={refreshMessages} refreshing={refreshing} />
          ) : null}
        </div>
      </main>

      {toast ? (
        <div className={`admin-toast admin-toast--${toast.type}`} role={toast.type === "error" ? "alert" : "status"}>
          <i aria-hidden="true" />
          <span>{toast.message}</span>
          {toast.type === "error" ? (
            <button type="button" onClick={() => showToast(null)} aria-label="Dismiss message">
              ×
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
