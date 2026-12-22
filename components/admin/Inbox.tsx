"use client";

import { useState, type Dispatch, type SetStateAction } from "react";
import type { StoredMessage } from "@/lib/schema";
import { formatDate } from "@/lib/utils";
import { ArrowUpRight, Trash } from "@/components/Icons";

type Props = {
  messages: StoredMessage[];
  setMessages: Dispatch<SetStateAction<StoredMessage[]>>;
  onRefresh: () => Promise<void>;
  refreshing: boolean;
};

export function Inbox({ messages, setMessages, onRefresh, refreshing }: Props) {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const unread = messages.filter((message) => !message.read).length;

  async function setRead(id: string, read: boolean) {
    setBusyId(id);
    setError("");
    try {
      const response = await fetch(`/api/messages/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ read }),
      });
      if (response.status === 401) {
        window.location.assign("/admin/login");
        return;
      }
      if (!response.ok) throw new Error("Could not update that message.");
      setMessages((current) => current.map((message) => (message.id === id ? { ...message, read } : message)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update that message.");
    } finally {
      setBusyId(null);
    }
  }

  async function deleteMessage(message: StoredMessage) {
    if (!window.confirm(`Delete the message from ${message.name}? This can't be undone.`)) return;
    setBusyId(message.id);
    setError("");
    try {
      const response = await fetch(`/api/messages/${message.id}`, { method: "DELETE" });
      if (response.status === 401) {
        window.location.assign("/admin/login");
        return;
      }
      if (!response.ok) throw new Error("Could not delete that message.");
      setMessages((current) => current.filter((item) => item.id !== message.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete that message.");
    } finally {
      setBusyId(null);
    }
  }

  async function markAllRead() {
    const pending = messages.filter((message) => !message.read);
    if (pending.length === 0) return;
    setError("");
    try {
      const results = await Promise.all(
        pending.map((message) =>
          fetch(`/api/messages/${message.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ read: true }),
          }),
        ),
      );
      if (results.some((result) => result.status === 401)) {
        window.location.assign("/admin/login");
        return;
      }
      if (results.some((result) => !result.ok)) throw new Error("Some messages could not be updated.");
      setMessages((current) => current.map((message) => ({ ...message, read: true })));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update messages.");
      await onRefresh();
    }
  }

  return (
    <>
      <section className="panel">
        <div className="panel__head panel__head--row">
          <div>
            <h2>Inbox</h2>
            <p>
              {messages.length === 0
                ? "Messages sent through your contact form will show up here."
                : `${messages.length} ${messages.length === 1 ? "message" : "messages"} · ${unread} unread. New notes arrive here, not in your email.`}
            </p>
          </div>
          <div className="inline-actions inline-actions--tight">
            <button type="button" className="admin-btn admin-btn--small" onClick={onRefresh} disabled={refreshing}>
              {refreshing ? "Refreshing…" : "Refresh"}
            </button>
            {unread > 0 ? (
              <button type="button" className="admin-btn admin-btn--small" onClick={markAllRead}>
                Mark all read
              </button>
            ) : null}
          </div>
        </div>

        {error ? (
          <p className="admin-error" role="alert">
            {error}
          </p>
        ) : null}

        {messages.length === 0 ? (
          <div className="inbox-empty">
            <span className="inbox-empty__icon" aria-hidden="true">
              <ArrowUpRight />
            </span>
            <h3>Nothing here yet.</h3>
            <p>When someone uses the form on your site, their note lands right here.</p>
          </div>
        ) : (
          <div className="message-list">
            {messages.map((message) => (
              <article className={`message${message.read ? "" : " is-unread"}`} key={message.id}>
                <div className="message__head">
                  <div className="message__who">
                    <span className="message__dot" aria-hidden="true" />
                    <div>
                      <h3>{message.name}</h3>
                      <a href={`mailto:${message.email}`}>{message.email}</a>
                    </div>
                  </div>
                  <time dateTime={message.createdAt}>{formatDate(message.createdAt)}</time>
                </div>

                <p className="message__body">{message.message}</p>

                <div className="message__actions">
                  <a
                    className="admin-btn admin-btn--small admin-btn--dark"
                    href={`mailto:${message.email}?subject=${encodeURIComponent("Re: your message")}`}
                  >
                    Reply by email <ArrowUpRight />
                  </a>
                  <button
                    type="button"
                    className="admin-btn admin-btn--small admin-btn--ghost"
                    onClick={() => setRead(message.id, !message.read)}
                    disabled={busyId === message.id}
                  >
                    {message.read ? "Mark as unread" : "Mark as read"}
                  </button>
                  <button
                    type="button"
                    className="admin-btn admin-btn--small admin-btn--danger"
                    onClick={() => deleteMessage(message)}
                    disabled={busyId === message.id}
                  >
                    <Trash /> Delete
                  </button>
                  <span className={`message__state${message.read ? "" : " is-unread"}`}>
                    {message.read ? "Read" : "New"}
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
