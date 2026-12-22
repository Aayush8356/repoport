"use client";

import type { Dispatch, SetStateAction } from "react";
import type { Experience, SiteContent } from "@/lib/schema";
import { createId, moveItem } from "@/lib/utils";
import { Plus } from "@/components/Icons";
import { Field, ItemActions, ListInput } from "./fields";

type Props = {
  content: SiteContent;
  setContent: Dispatch<SetStateAction<SiteContent>>;
};

export function ExperienceEditor({ content, setContent }: Props) {
  const { experienceSection, experience } = content;

  function updateSection(patch: Partial<SiteContent["experienceSection"]>) {
    setContent((current) => ({
      ...current,
      experienceSection: { ...current.experienceSection, ...patch },
    }));
  }

  function updateJob(id: string, patch: Partial<Experience>) {
    setContent((current) => ({
      ...current,
      experience: current.experience.map((job) => (job.id === id ? { ...job, ...patch } : job)),
    }));
  }

  function setJobs(next: Experience[]) {
    setContent((current) => ({ ...current, experience: next }));
  }

  function addJob() {
    const job: Experience = {
      id: createId("experience"),
      role: "Frontend Developer",
      company: "",
      period: "",
      location: "",
      summary: "",
      highlights: [],
      stack: [],
    };
    setJobs([...experience, job]);
  }

  return (
    <>
      <section className="panel">
        <div className="panel__head">
          <div>
            <h2>Section heading</h2>
            <p>The wrapper copy for your experience and toolkit block.</p>
          </div>
        </div>
        <div className="form-grid">
          <Field label="Heading" htmlFor="exp-heading" wide>
            <input id="exp-heading" className="input" value={experienceSection.heading} onChange={(e) => updateSection({ heading: e.target.value })} maxLength={140} />
          </Field>
          <Field label="Heading accent" htmlFor="exp-accent" wide hint="Rendered in italic serif.">
            <input id="exp-accent" className="input" value={experienceSection.headingAccent} onChange={(e) => updateSection({ headingAccent: e.target.value })} maxLength={80} />
          </Field>
          <Field label="Short intro" htmlFor="exp-intro" wide>
            <textarea id="exp-intro" className="textarea" rows={2} value={experienceSection.intro} onChange={(e) => updateSection({ intro: e.target.value })} maxLength={500} />
          </Field>
        </div>
      </section>

      <div className="panel-group-head">
        <h2>Roles</h2>
        <button type="button" className="admin-btn admin-btn--small admin-btn--primary" onClick={addJob} disabled={experience.length >= 10}>
          <Plus /> Add role
        </button>
      </div>

      {experience.length === 0 ? <p className="admin-empty">No roles yet. Add your first one so the timeline isn&apos;t empty.</p> : null}

      {experience.map((job, index) => (
        <section className="panel" key={job.id}>
          <div className="panel__head panel__head--row">
            <div>
              <span className="panel__eyebrow">Role {String(index + 1).padStart(2, "0")}</span>
              <h2>{job.role || "Untitled role"}</h2>
            </div>
            <ItemActions
              index={index}
              total={experience.length}
              itemName={`role ${index + 1}`}
              onMoveUp={() => setJobs(moveItem(experience, index, index - 1))}
              onMoveDown={() => setJobs(moveItem(experience, index, index + 1))}
              onRemove={() => {
                if (window.confirm(`Remove "${job.role || "this role"}"?`)) setJobs(experience.filter((item) => item.id !== job.id));
              }}
            />
          </div>
          <div className="form-grid">
            <Field label="Job title" htmlFor={`job-role-${job.id}`}>
              <input id={`job-role-${job.id}`} className="input" value={job.role} onChange={(e) => updateJob(job.id, { role: e.target.value })} maxLength={80} />
            </Field>
            <Field label="Company" htmlFor={`job-company-${job.id}`}>
              <input id={`job-company-${job.id}`} className="input" value={job.company} onChange={(e) => updateJob(job.id, { company: e.target.value })} placeholder="Wappnet Systems Pvt. Ltd." maxLength={100} />
            </Field>
            <Field label="Period" htmlFor={`job-period-${job.id}`} hint="For example: 2025 — Present">
              <input id={`job-period-${job.id}`} className="input" value={job.period} onChange={(e) => updateJob(job.id, { period: e.target.value })} placeholder="2025 — Present" maxLength={40} />
            </Field>
            <Field label="Location" htmlFor={`job-location-${job.id}`}>
              <input id={`job-location-${job.id}`} className="input" value={job.location} onChange={(e) => updateJob(job.id, { location: e.target.value })} placeholder="India · Remote" maxLength={60} />
            </Field>
            <Field label="Summary" htmlFor={`job-summary-${job.id}`} wide>
              <textarea id={`job-summary-${job.id}`} className="textarea" rows={3} value={job.summary} onChange={(e) => updateJob(job.id, { summary: e.target.value })} maxLength={700} />
            </Field>
            <Field label="Highlights" htmlFor={`job-highlights-${job.id}`} wide hint="One per line. These show as a short list under the summary.">
              <ListInput id={`job-highlights-${job.id}`} mode="lines" rows={4} value={job.highlights} onChange={(highlights) => updateJob(job.id, { highlights })} placeholder={"Built responsive interfaces with React and Next.js\nTurned design files into reusable components"} />
            </Field>
            <Field label="Tech stack" htmlFor={`job-stack-${job.id}`} wide hint="Comma-separated. Each item becomes a small pill.">
              <ListInput id={`job-stack-${job.id}`} mode="commas" rows={2} value={job.stack} onChange={(stack) => updateJob(job.id, { stack })} placeholder="React, Next.js, TypeScript" />
            </Field>
          </div>
        </section>
      ))}
    </>
  );
}
