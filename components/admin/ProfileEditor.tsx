"use client";

import type { Dispatch, SetStateAction } from "react";
import type { SiteContent } from "@/lib/schema";
import { ArrowUpRight } from "@/components/Icons";
import { Field, UploadButton } from "./fields";

type Props = {
  content: SiteContent;
  setContent: Dispatch<SetStateAction<SiteContent>>;
};

export function ProfileEditor({ content, setContent }: Props) {
  const { meta, hero } = content;

  function setMeta(patch: Partial<SiteContent["meta"]>) {
    setContent((current) => ({ ...current, meta: { ...current.meta, ...patch } }));
  }

  function setHero(patch: Partial<SiteContent["hero"]>) {
    setContent((current) => ({ ...current, hero: { ...current.hero, ...patch } }));
  }

  return (
    <>
      <section className="panel">
        <div className="panel__head">
          <div>
            <h2>Identity</h2>
            <p>Your name, role and the small details that show up in the header, footer and type specimen card.</p>
          </div>
        </div>
        <div className="form-grid">
          <Field label="Full name" htmlFor="meta-name">
            <input id="meta-name" className="input" value={meta.name} onChange={(e) => setMeta({ name: e.target.value })} maxLength={80} />
          </Field>
          <Field label="Role" htmlFor="meta-role">
            <input id="meta-role" className="input" value={meta.role} onChange={(e) => setMeta({ role: e.target.value })} maxLength={80} />
          </Field>
          <Field label="Experience label" htmlFor="meta-experience" hint="Shown on the specimen card and in the about caption.">
            <input id="meta-experience" className="input" value={meta.experience} onChange={(e) => setMeta({ experience: e.target.value })} maxLength={40} />
          </Field>
          <Field label="Stack tag" htmlFor="meta-stack" hint="A short stack label for the dark specimen card.">
            <input id="meta-stack" className="input" value={meta.stackTag} onChange={(e) => setMeta({ stackTag: e.target.value })} maxLength={60} />
          </Field>
        </div>
      </section>

      <section className="panel">
        <div className="panel__head">
          <div>
            <h2>Hero section</h2>
            <p>The first thing visitors read. Keep the headline short — the second line renders in italic serif.</p>
          </div>
        </div>
        <div className="form-grid">
          <Field label="Eyebrow" htmlFor="hero-eyebrow" wide hint="The small uppercase line above your headline.">
            <input id="hero-eyebrow" className="input" value={hero.eyebrow} onChange={(e) => setHero({ eyebrow: e.target.value })} maxLength={100} />
          </Field>
          <Field label="Headline — line one" htmlFor="hero-headline" hint="Sans-serif, bold.">
            <input id="hero-headline" className="input" value={hero.headline} onChange={(e) => setHero({ headline: e.target.value })} maxLength={80} />
          </Field>
          <Field label="Headline — line two" htmlFor="hero-accent" hint="Italic serif accent. Leave empty for a one-line headline.">
            <input id="hero-accent" className="input" value={hero.headlineAccent} onChange={(e) => setHero({ headlineAccent: e.target.value })} maxLength={80} />
          </Field>
          <Field label="Short summary" htmlFor="hero-summary" wide hint={`${hero.summary.length}/2500 characters — aim for 2–3 sentences.`}>
            <textarea id="hero-summary" className="textarea" rows={4} value={hero.summary} onChange={(e) => setHero({ summary: e.target.value })} maxLength={2500} />
          </Field>
          <Field label="Availability / location line" htmlFor="hero-availability" wide hint="Shown along the bottom edge of the hero.">
            <input id="hero-availability" className="input" value={hero.availability} onChange={(e) => setHero({ availability: e.target.value })} maxLength={100} />
          </Field>
        </div>
      </section>

      <section className="panel">
        <div className="panel__head">
          <div>
            <h2>Résumé</h2>
            <p>Upload a PDF to replace the starter résumé. It powers both the preview dialog and the download button.</p>
          </div>
        </div>
        <div className="form-grid">
          <Field label="Résumé URL" htmlFor="hero-resume" wide hint="You can also paste a link to a PDF hosted elsewhere.">
            <input
              id="hero-resume"
              className="input"
              value={hero.resumeUrl}
              onChange={(e) => setHero({ resumeUrl: e.target.value })}
              placeholder="/uploads/resume.pdf"
              maxLength={500}
            />
          </Field>
        </div>
        <div className="inline-actions">
          <UploadButton kind="resume" accept="application/pdf,.pdf" label="Upload new PDF" onUploaded={(url) => setHero({ resumeUrl: url })} />
          {hero.resumeUrl ? (
            <a className="admin-link" href={hero.resumeUrl} target="_blank" rel="noreferrer">
              Preview current PDF <ArrowUpRight />
            </a>
          ) : null}
        </div>
        <p className="panel__note">Uploading updates the URL field straight away. Hit <strong>Save changes</strong> to publish it.</p>
      </section>
    </>
  );
}
