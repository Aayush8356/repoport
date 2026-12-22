"use client";

import type { Dispatch, SetStateAction } from "react";
import type { SiteContent } from "@/lib/schema";
import { moveItem } from "@/lib/utils";
import { Plus } from "@/components/Icons";
import { Field, ItemActions, UploadButton } from "./fields";

type Props = {
  content: SiteContent;
  setContent: Dispatch<SetStateAction<SiteContent>>;
};

export function AboutEditor({ content, setContent }: Props) {
  const { about } = content;

  function updateAbout(patch: Partial<SiteContent["about"]>) {
    setContent((current) => ({ ...current, about: { ...current.about, ...patch } }));
  }

  return (
    <>
      <section className="panel">
        <div className="panel__head">
          <div>
            <h2>Heading &amp; introduction</h2>
            <p>The dark about section. The heading accent renders in italic serif, and the first paragraph is styled as a lead.</p>
          </div>
        </div>
        <div className="form-grid">
          <Field label="Heading" htmlFor="about-heading" wide>
            <input id="about-heading" className="input" value={about.heading} onChange={(e) => updateAbout({ heading: e.target.value })} maxLength={140} />
          </Field>
          <Field label="Heading accent" htmlFor="about-accent" wide hint="Rendered in italic serif at the end of your heading.">
            <input id="about-accent" className="input" value={about.headingAccent} onChange={(e) => updateAbout({ headingAccent: e.target.value })} maxLength={80} />
          </Field>
        </div>

        <div className="subsection">
          <div className="subsection__head">
            <h3>Paragraphs</h3>
            <button
              type="button"
              className="admin-btn admin-btn--small"
              onClick={() => updateAbout({ body: [...about.body, ""] })}
              disabled={about.body.length >= 8}
            >
              <Plus /> Add paragraph
            </button>
          </div>
          {about.body.map((paragraph, index) => (
            <div className="stack-row" key={index}>
              <textarea
                className="textarea"
                rows={3}
                value={paragraph}
                aria-label={`Paragraph ${index + 1}`}
                placeholder="Write a paragraph about yourself…"
                onChange={(e) =>
                  updateAbout({ body: about.body.map((item, i) => (i === index ? e.target.value : item)) })
                }
              />
              <ItemActions
                index={index}
                total={about.body.length}
                itemName={`paragraph ${index + 1}`}
                onMoveUp={() => updateAbout({ body: moveItem(about.body, index, index - 1) })}
                onMoveDown={() => updateAbout({ body: moveItem(about.body, index, index + 1) })}
                onRemove={() => updateAbout({ body: about.body.filter((_, i) => i !== index) })}
              />
            </div>
          ))}
        </div>
      </section>

      <section className="panel">
        <div className="panel__head">
          <div>
            <h2>Portrait</h2>
            <p>A photo works best at a 4:5 ratio. Leave it empty to show your initials on a butter-yellow card.</p>
          </div>
        </div>
        <div className="media-field">
          <div className="media-preview media-preview--portrait">
            {about.portrait ? <img src={about.portrait} alt="About portrait preview" /> : <span>No portrait yet</span>}
          </div>
          <div className="media-field__controls">
            <Field label="Image URL" htmlFor="about-portrait">
              <input
                id="about-portrait"
                className="input"
                value={about.portrait}
                onChange={(e) => updateAbout({ portrait: e.target.value })}
                placeholder="/uploads/portrait.jpg"
                maxLength={500}
              />
            </Field>
            <div className="inline-actions">
              <UploadButton kind="image" accept="image/png,image/jpeg,image/webp,image/avif" label="Upload portrait" onUploaded={(url) => updateAbout({ portrait: url })} />
              {about.portrait ? (
                <button type="button" className="admin-btn admin-btn--small admin-btn--ghost" onClick={() => updateAbout({ portrait: "" })}>
                  Remove
                </button>
              ) : null}
            </div>
            <p className="admin-field__hint">PNG, JPG, WebP or AVIF up to 6 MB.</p>
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="panel__head">
          <div>
            <h2>Quick facts</h2>
            <p>The small labelled list under your portrait. Three or four entries is the sweet spot.</p>
          </div>
          <button
            type="button"
            className="admin-btn admin-btn--small"
            onClick={() => updateAbout({ facts: [...about.facts, { label: "New fact", value: "" }] })}
            disabled={about.facts.length >= 8}
          >
            <Plus /> Add fact
          </button>
        </div>
        {about.facts.length === 0 ? <p className="admin-empty">No facts yet. Add one to fill out the left column.</p> : null}
        {about.facts.map((fact, index) => (
          <div className="inline-row" key={index}>
            <input
              className="input"
              value={fact.label}
              placeholder="Label"
              aria-label={`Fact ${index + 1} label`}
              onChange={(e) =>
                updateAbout({ facts: about.facts.map((item, i) => (i === index ? { ...item, label: e.target.value } : item)) })
              }
              maxLength={40}
            />
            <input
              className="input"
              value={fact.value}
              placeholder="Value"
              aria-label={`Fact ${index + 1} value`}
              onChange={(e) =>
                updateAbout({ facts: about.facts.map((item, i) => (i === index ? { ...item, value: e.target.value } : item)) })
              }
              maxLength={120}
            />
            <ItemActions
              index={index}
              total={about.facts.length}
              itemName={`fact ${index + 1}`}
              onMoveUp={() => updateAbout({ facts: moveItem(about.facts, index, index - 1) })}
              onMoveDown={() => updateAbout({ facts: moveItem(about.facts, index, index + 1) })}
              onRemove={() => updateAbout({ facts: about.facts.filter((_, i) => i !== index) })}
            />
          </div>
        ))}
      </section>

      <section className="panel">
        <div className="panel__head">
          <div>
            <h2>How you work</h2>
            <p>A few principles that give people a feel for your approach. Numbering is automatic.</p>
          </div>
          <button
            type="button"
            className="admin-btn admin-btn--small"
            onClick={() => updateAbout({ principles: [...about.principles, { title: "", text: "" }] })}
            disabled={about.principles.length >= 6}
          >
            <Plus /> Add principle
          </button>
        </div>
        {about.principles.map((principle, index) => (
          <div className="stack-row stack-row--boxed" key={index}>
            <div className="stack-row__body">
              <Field label={`Principle ${index + 1} title`} htmlFor={`principle-title-${index}`}>
                <input
                  id={`principle-title-${index}`}
                  className="input"
                  value={principle.title}
                  placeholder="Start with the user's next step"
                  onChange={(e) =>
                    updateAbout({
                      principles: about.principles.map((item, i) => (i === index ? { ...item, title: e.target.value } : item)),
                    })
                  }
                  maxLength={80}
                />
              </Field>
              <Field label="Description" htmlFor={`principle-text-${index}`}>
                <textarea
                  id={`principle-text-${index}`}
                  className="textarea"
                  rows={2}
                  value={principle.text}
                  placeholder="One or two sentences on what this looks like in practice."
                  onChange={(e) =>
                    updateAbout({
                      principles: about.principles.map((item, i) => (i === index ? { ...item, text: e.target.value } : item)),
                    })
                  }
                  maxLength={400}
                />
              </Field>
            </div>
            <ItemActions
              index={index}
              total={about.principles.length}
              itemName={`principle ${index + 1}`}
              onMoveUp={() => updateAbout({ principles: moveItem(about.principles, index, index - 1) })}
              onMoveDown={() => updateAbout({ principles: moveItem(about.principles, index, index + 1) })}
              onRemove={() => updateAbout({ principles: about.principles.filter((_, i) => i !== index) })}
            />
          </div>
        ))}
      </section>
    </>
  );
}
