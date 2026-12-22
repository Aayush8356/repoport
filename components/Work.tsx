import type { CSSProperties } from "react";
import type { SiteContent } from "@/lib/schema";
import { safeExternalUrl } from "@/lib/utils";
import { ArrowUpRight, Asterisk } from "./Icons";

export function Work({ content }: { content: SiteContent }) {
  const { work, projects } = content;

  return (
    <section className="work section" id="work" aria-labelledby="work-title">
      <div className="container">
        <div className="section-top">
          <span className="section-index">01</span>
          <span className="section-kicker">Selected work</span>
          <span className="section-count">
            {String(projects.length).padStart(2, "0")} {projects.length === 1 ? "project" : "projects"}
          </span>
        </div>

        <div className="section-head">
          <h2 id="work-title" className="section-title">
            {work.heading} {work.headingAccent ? <em>{work.headingAccent}</em> : null}
          </h2>
          {work.intro ? <p className="section-intro">{work.intro}</p> : null}
        </div>

        {projects.length === 0 ? (
          <p className="empty-note">Fresh work is on its way. Check back soon — or add a project from the admin panel.</p>
        ) : (
          <div className="projects">
            {projects.map((project, index) => {
              const featured = index === 0 && projects.length > 1;
              const live = safeExternalUrl(project.liveUrl);
              const source = safeExternalUrl(project.sourceUrl);

              const media = (
                <>
                  {project.coverImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={project.coverImage} alt={`${project.title} — ${project.subtitle}`} loading="lazy" />
                  ) : (
                    <span className="project__placeholder" aria-hidden="true">
                      <Asterisk />
                    </span>
                  )}
                  <span className="project__num">№ {String(index + 1).padStart(2, "0")}</span>
                  <span className="project__open" aria-hidden="true">
                    <ArrowUpRight />
                  </span>
                </>
              );

              return (
                <article
                  key={project.id}
                  className={`project${featured ? " project--featured" : ""}`}
                  style={{ "--project-accent": project.accent || "#FFD76A" } as CSSProperties}
                >
                  {live ? (
                    <a
                      className="project__media"
                      href={live}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Open ${project.title} live site in a new tab`}
                    >
                      {media}
                    </a>
                  ) : (
                    <div className="project__media">{media}</div>
                  )}

                  <div className="project__body">
                    <div className="project__meta">
                      <span>{project.category}</span>
                      <span>{project.year}</span>
                    </div>

                    <h3 className="project__title">
                      <span className="project__name">{project.title}</span>
                      {project.subtitle ? <span className="project__sub">{project.subtitle}</span> : null}
                    </h3>

                    {project.summary ? <p className="project__summary">{project.summary}</p> : null}

                    <div className="project__foot">
                      {project.stack.length > 0 ? (
                        <ul className="project__stack" aria-label={`${project.title} tech stack`}>
                          {project.stack.map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      ) : (
                        <span />
                      )}

                      <div className="project__links">
                        {live ? (
                          <a href={live} target="_blank" rel="noreferrer">
                            Live site <ArrowUpRight />
                          </a>
                        ) : null}
                        {source ? (
                          <a href={source} target="_blank" rel="noreferrer">
                            Source <ArrowUpRight />
                          </a>
                        ) : null}
                        {!live && !source ? (
                          <a href="#contact">
                            Ask for a walkthrough <ArrowUpRight />
                          </a>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
