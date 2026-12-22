import { ArrowUp, Asterisk } from "./Icons";

export function Footer({ name, role }: { name: string; role: string }) {
  return (
    <footer className="site-footer">
      <div className="container site-footer__inner">
        <div className="site-footer__brand">
          <Asterisk aria-hidden="true" />
          <span>
            © {new Date().getFullYear()} {name}
          </span>
        </div>
        <p>{role} · Built with Next.js and a lot of care.</p>
        <a className="footer-top" href="#top">
          Back to top <ArrowUp />
        </a>
      </div>
    </footer>
  );
}
