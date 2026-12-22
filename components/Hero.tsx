import type { SiteContent } from "@/lib/schema";
import { ArrowDown, Asterisk, Download, Eye } from "./Icons";

export function Hero({ content }: { content: SiteContent }) {
  const { hero, meta } = content;

  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <div className="container hero__inner">
        <div className="hero__grid">
          <div className="hero__copy">
            <p className="hero__eyebrow">
              <span className="pulse-dot" aria-hidden="true" />
              {hero.eyebrow}
            </p>

            <h1 id="hero-title" className="hero__title">
              <span className="hero__line">{hero.headline}</span>
              {hero.headlineAccent ? (
                <span className="hero__line hero__line--accent">
                  <em>{hero.headlineAccent}</em>
                </span>
              ) : null}
            </h1>

            <p className="hero__summary">{hero.summary}</p>

            <div className="hero__actions">
              <a className="btn btn--ink" href="#work">
                See selected work <ArrowDown />
              </a>
              {hero.resumeUrl ? (
                <>
                  <button type="button" className="btn btn--outline" data-resume-open>
                    Preview résumé <Eye />
                  </button>
                  <a className="hero__download" href={hero.resumeUrl} download>
                    <Download /> Download PDF
                  </a>
                </>
              ) : null}
            </div>
          </div>

          <aside className="specimen" aria-label="At a glance">
            <div className="specimen__top">
              <span>Specimen № 01</span>
              <span className="specimen__year">Portfolio / 2026</span>
            </div>

            <div className="specimen__stage" aria-hidden="true">
              <span className="specimen__aa">Aa</span>
              <span className="specimen__ring">
                <Asterisk />
              </span>
              <span className="specimen__tag">{meta.stackTag}</span>
            </div>

            <dl className="specimen__bottom">
              <div>
                <dt>Role</dt>
                <dd>{meta.role}</dd>
              </div>
              <div>
                <dt>Experience</dt>
                <dd>{meta.experience}</dd>
              </div>
            </dl>

            <div className="specimen__strip" aria-hidden="true">
              <span>Design-minded</span>
              <Asterisk />
              <span>Engineer-led</span>
              <Asterisk />
              <span>Detail-obsessed</span>
            </div>
          </aside>
        </div>

        <div className="hero__foot">
          <span>{hero.availability}</span>
          <a className="hero__scroll" href="#work">
            Scroll to explore <ArrowDown />
          </a>
          <span>
            {meta.role} — Vol. 01
          </span>
        </div>
      </div>
    </section>
  );
}
