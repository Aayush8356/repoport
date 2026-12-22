"use client";

import { useState, type Dispatch, type SetStateAction } from "react";
import type { Project, SiteContent } from "@/lib/schema";
import { createId, isHexColor, moveItem } from "@/lib/utils";
import { ArrowUpRight, Asterisk, ChevronDown, ChevronUp, Plus, Trash } from "@/components/Icons";
import { Field, ListInput, UploadButton } from "./fields";

type Props = {
  content: SiteContent;
  setContent: Dispatch<SetStateAction<SiteContent>>;
};

export function ProjectsEditor({ content, setContent }: Props) {
  const { projects } = content;
  const [selectedId, setSelectedId] = useState(projects[0]?.id ?? "");
  const selected = projects.find((project) => project.id === selectedId) ?? projects[0];
  const selectedIndex = selected ? projects.findIndex((project) => project.id === selected.id) : -1;

  function setProjects(next: Project[]) {
    setContent((current) => ({ ...current, projects: next }));
  }

  function updateProject(id: string, patch: Partial<Project>) {
    setProjects(projects.map((project) => (project.id === id ? { ...project, ...patch } : project)));
  }

  function addProject() {
    const project: Project = {
      id: createId("project"),
      title: "New project",
      subtitle: "",
      year: String(new Date().getFullYear()),
      category: "Web app",
      summary: "",
      stack: [],
      coverImage: "",
      accent: "#FFD76A",
      liveUrl: "",
      sourceUrl: "",
    };
    setProjects([...projects, project]);
    setSelectedId(project.id);
  }

  function removeProject(project: Project) {
    if (!window.confirm(`Delete "${project.title || "this project"}"?\n\nIt stays gone once you hit Save changes.`)) return;
    const next = projects.filter((item) => item.id !== project.id);
    setProjects(next);
    if (selected?.id === project.id) setSelectedId(next[Math.max(0, selectedIndex - 1)]?.id ?? "");
  }

  function moveProject(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= projects.length) return;
    setProjects(moveItem(projects, index, target));
  }

  return (
    <>
      <div className="panel-group-head">
        <div>
          <h2>Projects</h2>
          <p className="panel-group-head__hint">
            The first project is featured large when you have two or more. Drag-free reordering — use the arrows.
          </p>
        </div>
        <button type="button" className="admin-btn admin-btn--small admin-btn--primary" onClick={addProject} disabled={projects.length >= 12}>
          <Plus /> Add project
        </button>
      </div>

      {projects.length === 0 ? (
        <p className="admin-empty">No projects yet. Add your first one — even a side project counts.</p>
      ) : (
        <div className="project-manager">
          <div className="project-list" aria-label="Projects">
            {projects.map((project, index) => {
              const active = selected?.id === project.id;
              return (
                <div className={`project-pick${active ? " is-active" : ""}`} key={project.id}>
                  <button type="button" className="project-pick__main" onClick={() => setSelectedId(project.id)} aria-pressed={active}>
                    <span className="project-pick__num">{String(index + 1).padStart(2, "0")}</span>
                    <span className="project-pick__text">
                      <strong>{project.title || "Untitled project"}</strong>
                      <small>{project.subtitle || project.category || "No details yet"}</small>
                    </span>
                  </button>
                  <div className="project-pick__move">
                    <button type="button" onClick={() => moveProject(index, -1)} disabled={index === 0} aria-label={`Move ${project.title} up`} title="Move up">
                      <ChevronUp />
                    </button>
                    <button type="button" onClick={() => moveProject(index, 1)} disabled={index === projects.length - 1} aria-label={`Move ${project.title} down`} title="Move down">
                      <ChevronDown />
                    </button>
                  </div>
                </div>
              );
            })}
            <p className="project-list__foot">Project {selectedIndex + 1} of {projects.length} selected</p>
          </div>

          {selected ? (
            <section className="panel project-editor" key={selected.id}>
              <div className="panel__head panel__head--row">
                <div>
                  <span className="panel__eyebrow">Project {String(selectedIndex + 1).padStart(2, "0")}</span>
                  <h2>{selected.title || "Untitled project"}</h2>
                </div>
                <button type="button" className="admin-btn admin-btn--small admin-btn--danger" onClick={() => removeProject(selected)}>
                  <Trash /> Delete
                </button>
              </div>

              <div
                className="project-editor__preview"
                style={{ background: selected.accent || "#FFD76A" }}
              >
                {selected.coverImage ? (
                  <img src={selected.coverImage} alt={`${selected.title} cover preview`} />
                ) : (
                  <div className="project-editor__placeholder">
                    <Asterisk />
                    <span>{selected.title || "Project title"}</span>
                  </div>
                )}
              </div>

              <div className="form-grid">
                <Field label="Project title" htmlFor={`project-title-${selected.id}`}>
                  <input
                    id={`project-title-${selected.id}`}
                    className="input"
                    value={selected.title}
                    onChange={(e) => updateProject(selected.id, { title: e.target.value })}
                    maxLength={80}
                  />
                </Field>
                <Field label="Subtitle" htmlFor={`project-subtitle-${selected.id}`} hint="A short descriptor in italic serif.">
                  <input
                    id={`project-subtitle-${selected.id}`}
                    className="input"
                    value={selected.subtitle}
                    placeholder="Operations dashboard"
                    onChange={(e) => updateProject(selected.id, { subtitle: e.target.value })}
                    maxLength={100}
                  />
                </Field>
                <Field label="Category" htmlFor={`project-category-${selected.id}`}>
                  <input
                    id={`project-category-${selected.id}`}
                    className="input"
                    value={selected.category}
                    placeholder="Product · Web app"
                    onChange={(e) => updateProject(selected.id, { category: e.target.value })}
                    maxLength={60}
                  />
                </Field>
                <Field label="Year" htmlFor={`project-year-${selected.id}`}>
                  <input
                    id={`project-year-${selected.id}`}
                    className="input"
                    value={selected.year}
                    placeholder="2026"
                    onChange={(e) => updateProject(selected.id, { year: e.target.value })}
                    maxLength={12}
                  />
                </Field>
                <Field
                  label="Description"
                  htmlFor={`project-summary-${selected.id}`}
                  wide
                  hint="What was the problem, what did you build, and what was your part? Two or three honest sentences beat a list of buzzwords."
                >
                  <textarea
                    id={`project-summary-${selected.id}`}
                    className="textarea"
                    rows={4}
                    value={selected.summary}
                    onChange={(e) => updateProject(selected.id, { summary: e.target.value })}
                    maxLength={600}
                  />
                </Field>
                <Field label="Tech stack" htmlFor={`project-stack-${selected.id}`} wide hint="Comma-separated. Shown as a compact list under the description.">
                  <ListInput
                    id={`project-stack-${selected.id}`}
                    mode="commas"
                    rows={2}
                    value={selected.stack}
                    onChange={(stack) => updateProject(selected.id, { stack })}
                    placeholder="Next.js, TypeScript, Tailwind CSS"
                  />
                </Field>
              </div>

              <div className="subsection">
                <div className="subsection__head">
                  <h3>Cover image &amp; accent</h3>
                </div>
                <div className="media-field">
                  <div className="media-preview media-preview--cover" style={{ background: selected.accent || "#FFD76A" }}>
                    {selected.coverImage ? <img src={selected.coverImage} alt="Cover preview" /> : <span>No cover image</span>}
                  </div>
                  <div className="media-field__controls">
                    <Field label="Cover image URL" htmlFor={`project-cover-${selected.id}`}>
                      <input
                        id={`project-cover-${selected.id}`}
                        className="input"
                        value={selected.coverImage}
                        placeholder="/uploads/cover.jpg"
                        onChange={(e) => updateProject(selected.id, { coverImage: e.target.value })}
                        maxLength={500}
                      />
                    </Field>
                    <div className="inline-actions">
                      <UploadButton
                        kind="image"
                        accept="image/png,image/jpeg,image/webp,image/avif"
                        label="Upload cover"
                        onUploaded={(url) => updateProject(selected.id, { coverImage: url })}
                      />
                      {selected.coverImage ? (
                        <button type="button" className="admin-btn admin-btn--small admin-btn--ghost" onClick={() => updateProject(selected.id, { coverImage: "" })}>
                          Remove image
                        </button>
                      ) : null}
                    </div>
                    <Field label="Accent color" htmlFor={`project-accent-${selected.id}`} hint="Used as the card background while there's no cover image (and in the editor preview).">
                      <div className="color-field">
                        <input
                          type="color"
                          className="color-field__picker"
                          value={isHexColor(selected.accent) ? selected.accent : "#FFD76A"}
                          onChange={(e) => updateProject(selected.id, { accent: e.target.value.toUpperCase() })}
                          aria-label="Pick accent color"
                        />
                        <input
                          id={`project-accent-${selected.id}`}
                          className="input"
                          value={selected.accent}
                          placeholder="#FFD76A"
                          onChange={(e) => updateProject(selected.id, { accent: e.target.value })}
                          maxLength={20}
                        />
                      </div>
                    </Field>
                    <p className="admin-field__hint">Landscape images around 1200 × 800 look sharpest.</p>
                  </div>
                </div>
              </div>

              <div className="subsection">
                <div className="subsection__head">
                  <h3>Links</h3>
                </div>
                <div className="form-grid">
                  <Field label="Live site URL" htmlFor={`project-live-${selected.id}`} hint="Optional. Adds a “Live site” link and makes the cover clickable.">
                    <input
                      id={`project-live-${selected.id}`}
                      className="input"
                      type="url"
                      value={selected.liveUrl}
                      placeholder="https://example.com"
                      onChange={(e) => updateProject(selected.id, { liveUrl: e.target.value })}
                      maxLength={500}
                    />
                  </Field>
                  <Field label="Source code URL" htmlFor={`project-source-${selected.id}`} hint="Optional. GitHub, CodeSandbox, wherever it lives.">
                    <input
                      id={`project-source-${selected.id}`}
                      className="input"
                      type="url"
                      value={selected.sourceUrl}
                      placeholder="https://github.com/you/project"
                      onChange={(e) => updateProject(selected.id, { sourceUrl: e.target.value })}
                      maxLength={500}
                    />
                  </Field>
                </div>
                {!selected.liveUrl && !selected.sourceUrl ? (
                  <p className="panel__note">
                    No links yet — the card will show <strong>“Ask for a walkthrough”</strong>, which scrolls visitors to your contact section.{" "}
                    <a className="admin-link" href="#contact" onClick={(e) => e.preventDefault()}>
                      <ArrowUpRight />
                    </a>
                  </p>
                ) : null}
              </div>
            </section>
          ) : null}
        </div>
      )}
    </>
  );
}
