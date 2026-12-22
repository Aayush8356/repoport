"use client";

import type { Dispatch, SetStateAction } from "react";
import type { SiteContent, SkillGroup } from "@/lib/schema";
import { createId, moveItem } from "@/lib/utils";
import { Plus } from "@/components/Icons";
import { Field, ItemActions, ListInput } from "./fields";

type Props = {
  content: SiteContent;
  setContent: Dispatch<SetStateAction<SiteContent>>;
};

export function SkillsEditor({ content, setContent }: Props) {
  const { skills } = content;

  function setSkills(next: SkillGroup[]) {
    setContent((current) => ({ ...current, skills: next }));
  }

  return (
    <>
      <section className="panel">
        <div className="panel__head">
          <div>
            <h2>Tools &amp; skills</h2>
            <p>
              These groups fill the toolkit column on the site. The first few items also scroll through the skills marquee
              right under your hero.
            </p>
          </div>
          <button
            type="button"
            className="admin-btn admin-btn--small admin-btn--primary"
            onClick={() => setSkills([...skills, { id: createId("skill"), title: "New group", items: [] }])}
            disabled={skills.length >= 8}
          >
            <Plus /> Add group
          </button>
        </div>

        {skills.length === 0 ? <p className="admin-empty">No skill groups yet. Add one to get started.</p> : null}

        {skills.map((group, index) => (
          <div className="stack-row stack-row--boxed" key={group.id}>
            <div className="stack-row__body">
              <Field label={`Group ${index + 1} title`} htmlFor={`skill-title-${group.id}`}>
                <input
                  id={`skill-title-${group.id}`}
                  className="input"
                  value={group.title}
                  placeholder="Core"
                  onChange={(e) => setSkills(skills.map((item) => (item.id === group.id ? { ...item, title: e.target.value } : item)))}
                  maxLength={60}
                />
              </Field>
              <Field
                label="Skills"
                htmlFor={`skill-items-${group.id}`}
                hint={`${group.items.length} ${group.items.length === 1 ? "item" : "items"} — separate with commas or new lines.`}
              >
                <ListInput
                  id={`skill-items-${group.id}`}
                  mode="commas"
                  rows={2}
                  value={group.items}
                  placeholder="React, Next.js, TypeScript"
                  onChange={(items) => setSkills(skills.map((item) => (item.id === group.id ? { ...item, items } : item)))}
                />
              </Field>
            </div>
            <ItemActions
              index={index}
              total={skills.length}
              itemName={`group ${index + 1}`}
              onMoveUp={() => setSkills(moveItem(skills, index, index - 1))}
              onMoveDown={() => setSkills(moveItem(skills, index, index + 1))}
              onRemove={() => {
                if (window.confirm(`Remove "${group.title || "this group"}"?`)) setSkills(skills.filter((item) => item.id !== group.id));
              }}
            />
          </div>
        ))}
      </section>
    </>
  );
}
