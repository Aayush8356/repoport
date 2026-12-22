import type { SiteContent } from "@/lib/schema";
import { safeExternalUrl } from "@/lib/utils";
import { ContactForm } from "./ContactForm";
import { ArrowUpRight, Asterisk } from "./Icons";

export function Contact({ content }: { content: SiteContent }) {
  const { contact } = content;
  const socials = contact.socials.filter((social) => safeExternalUrl(social.url));

  return (
    <section className="contact section" id="contact" aria-labelledby="contact-title">
      <Asterisk className="contact__ghost" />
      <div className="container">
        <div className="section-top">
          <span className="section-index">04</span>
          <span className="section-kicker">Contact</span>
          <span className="section-count">Say hello</span>
        </div>

        <div className="contact__grid">
          <div className="contact__copy">
            <h2 id="contact-title" className="contact__title">
              {contact.heading} {contact.headingAccent ? <em>{contact.headingAccent}</em> : null}
            </h2>
            {contact.body ? <p className="contact__body">{contact.body}</p> : null}

            <a className="contact__email" href={`mailto:${contact.email}`}>
              <span>{contact.email}</span>
              <ArrowUpRight />
            </a>

            {socials.length > 0 ? (
              <ul className="contact__socials" aria-label="Social links">
                {socials.map((social) => (
                  <li key={social.id}>
                    <a href={safeExternalUrl(social.url)} target="_blank" rel="noreferrer">
                      {social.label} <ArrowUpRight />
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          <ContactForm />
        </div>
      </div>
    </section>
  );
}
