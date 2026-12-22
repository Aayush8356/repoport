"use client";

import type { Dispatch, SetStateAction } from "react";
import type { SiteContent, Social } from "@/lib/schema";
import { createId, moveItem } from "@/lib/utils";
import { Plus } from "@/components/Icons";
import { Field, ItemActions } from "./fields";

type Props = {
  content: SiteContent;
  setContent: Dispatch<SetStateAction<SiteContent>>;
};

export function ContactEditor({ content, setContent }: Props) {
  const { contact } = content;

  function updateContact(patch: Partial<SiteContent["contact"]>) {
    setContent((current) => ({ ...current, contact: { ...current.contact, ...patch } }));
  }

  function setSocials(next: Social[]) {
    updateContact({ socials: next });
  }

  return (
    <>
      <section className="panel">
        <div className="panel__head">
          <div>
            <h2>Contact section</h2>
            <p>The bright orange closing section. Messages from the form land in your <strong>Inbox</strong> tab.</p>
          </div>
        </div>
        <div className="form-grid">
          <Field label="Heading" htmlFor="contact-heading" wide>
            <input id="contact-heading" className="input" value={contact.heading} onChange={(e) => updateContact({ heading: e.target.value })} maxLength={100} />
          </Field>
          <Field label="Heading accent" htmlFor="contact-accent" wide hint="Rendered in italic serif, right after the heading.">
            <input id="contact-accent" className="input" value={contact.headingAccent} onChange={(e) => updateContact({ headingAccent: e.target.value })} maxLength={60} />
          </Field>
          <Field label="Closing note" htmlFor="contact-body" wide>
            <textarea id="contact-body" className="textarea" rows={3} value={contact.body} onChange={(e) => updateContact({ body: e.target.value })} maxLength={600} />
          </Field>
          <Field label="Email address" htmlFor="contact-email" wide hint="Shown as a large link and used by the “Reply by email” buttons in your inbox.">
            <input id="contact-email" className="input" type="email" value={contact.email} onChange={(e) => updateContact({ email: e.target.value })} maxLength={160} />
          </Field>
        </div>
      </section>

      <section className="panel">
        <div className="panel__head">
          <div>
            <h2>Social links</h2>
            <p>Only links with a URL appear on the site. Use full URLs, including https://.</p>
          </div>
          <button
            type="button"
            className="admin-btn admin-btn--small"
            onClick={() => setSocials([...contact.socials, { id: createId("social"), label: "LinkedIn", url: "" }])}
            disabled={contact.socials.length >= 8}
          >
            <Plus /> Add link
          </button>
        </div>
        {contact.socials.length === 0 ? <p className="admin-empty">No social links yet.</p> : null}
        {contact.socials.map((social, index) => (
          <div className="inline-row" key={social.id}>
            <input
              className="input"
              value={social.label}
              placeholder="Label (e.g. LinkedIn)"
              aria-label={`Social link ${index + 1} label`}
              onChange={(e) => setSocials(contact.socials.map((item) => (item.id === social.id ? { ...item, label: e.target.value } : item)))}
              maxLength={40}
            />
            <input
              className="input"
              value={social.url}
              placeholder="https://linkedin.com/in/you"
              aria-label={`Social link ${index + 1} URL`}
              onChange={(e) => setSocials(contact.socials.map((item) => (item.id === social.id ? { ...item, url: e.target.value } : item)))}
              maxLength={500}
            />
            <ItemActions
              index={index}
              total={contact.socials.length}
              itemName={`link ${index + 1}`}
              onMoveUp={() => setSocials(moveItem(contact.socials, index, index - 1))}
              onMoveDown={() => setSocials(moveItem(contact.socials, index, index + 1))}
              onRemove={() => setSocials(contact.socials.filter((item) => item.id !== social.id))}
            />
          </div>
        ))}
      </section>
    </>
  );
}
