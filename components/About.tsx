import type { SiteContent } from "@/lib/schema";
import { Asterisk } from "./Icons";

export function About({ content }: { content: SiteContent }) {
  const { about, meta } = content;
  const initials = meta.name
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <section className="about section--dark" id="about" aria-labelledby="about-title">
      <div className="container">
        <div className="section-top">
          <span className="section-index">02</span>
          <span className="section-kicker">About</span>
          <span className="section-count">A little context</span>
        </div>

        <div className="about__grid">
          <div className="about__aside">
            <figure className="about__portrait">
              {about.portrait ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={about.portrait} alt={`${meta.name} — ${meta.role}`} loading="lazy" />
              ) : (
                <div className="about__monogram" aria-hidden="true">
                  {initials}
                </div>
              )}
              <figcaption>
                <span>{meta.name}</span>
                <span>{meta.experience}</span>
              </figcaption>
            </figure>

            {about.facts.length > 0 ? (
              <dl className="about__facts">
                {about.facts.map((fact, index) => (
                  <div key={`${fact.label}-${index}`}>
                    <dt>{fact.label}</dt>
                    <dd>{fact.value}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
          </div>

          <div className="about__main">
            <h2 id="about-title" className="section-title section-title--light">
              {about.heading} {about.headingAccent ? <em>{about.headingAccent}</em> : null}
            </h2>

            {about.body.length > 0 ? (
              <div className="about__body">
                {about.body.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
            ) : null}

            {about.principles.length > 0 ? (
              <div className="principles">
                <p className="mini-label mini-label--light">How I like to work</p>
                {about.principles.map((principle, index) => (
                  <article className="principle" key={`${principle.title}-${index}`}>
                    <span className="principle__num" aria-hidden="true">
                      0{index + 1}
                    </span>
                    <div>
                      <h3>{principle.title}</h3>
                      <p>{principle.text}</p>
                    </div>
                  </article>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </div>

      <Asterisk className="about__ghost" />
    </section>
  );
}
