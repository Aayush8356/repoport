import type { SiteContent } from "@/lib/schema";
import { Asterisk } from "./Icons";

export function Experience({ content }: { content: SiteContent }) {
  const { experienceSection, experience, skills } = content;

  return (
    <section className="experience-section section" id="experience" aria-labelledby="experience-title">
      <div className="container">
        <div className="section-top">
          <span className="section-index">03</span>
          <span className="section-kicker">Experience &amp; toolkit</span>
          <span className="section-count">In product</span>
        </div>

        <div className="section-head">
          <h2 id="experience-title" className="section-title">
            {experienceSection.heading} {experienceSection.headingAccent ? <em>{experienceSection.headingAccent}</em> : null}
          </h2>
          {experienceSection.intro ? <p className="section-intro">{experienceSection.intro}</p> : null}
        </div>

        <div className="experience__grid">
          <div className="timeline">
            {experience.length === 0 ? (
              <p className="empty-note empty-note--paper">Experience entries will show up here.</p>
            ) : (
              experience.map((job) => (
                <article className="job" key={job.id}>
                  <div className="job__top">
                    <span className="job__period">{job.period}</span>
                    {job.location ? <span className="job__loc">{job.location}</span> : null}
                  </div>

                  <h3 className="job__role">{job.role}</h3>
                  {job.company ? (
                    <p className="job__company">
                      <Asterisk aria-hidden="true" />
                      {job.company}
                    </p>
                  ) : null}

                  {job.summary ? <p className="job__summary">{job.summary}</p> : null}

                  {job.highlights.length > 0 ? (
                    <ul className="job__highlights">
                      {job.highlights.map((highlight, index) => (
                        <li key={index}>{highlight}</li>
                      ))}
                    </ul>
                  ) : null}

                  {job.stack.length > 0 ? (
                    <ul className="job__stack" aria-label="Tech stack">
                      {job.stack.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  ) : null}
                </article>
              ))
            )}
          </div>

          <aside className="toolkit" aria-label="Skills and tools">
            <p className="mini-label">Tools I reach for</p>
            {skills.length === 0 ? (
              <p className="empty-note empty-note--paper">Add skill groups from the admin panel.</p>
            ) : (
              skills.map((group, index) => (
                <div className="skill-group" key={group.id}>
                  <div className="skill-group__head">
                    <span aria-hidden="true">0{index + 1}</span>
                    <h3>{group.title}</h3>
                  </div>
                  <p>{group.items.join(" · ")}</p>
                </div>
              ))
            )}
          </aside>
        </div>
      </div>
    </section>
  );
}
