"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, Asterisk, Close, Eye, Menu } from "./Icons";

type HeaderProps = {
  name: string;
  role: string;
  resumeUrl: string;
};

const links = [
  { href: "#work", label: "Work" },
  { href: "#about", label: "About" },
  { href: "#experience", label: "Experience" },
  { href: "#contact", label: "Contact" },
];

export function Header({ name, role, resumeUrl }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [time, setTime] = useState("");

  useEffect(() => {
    const tick = () =>
      setTime(
        new Intl.DateTimeFormat("en-GB", {
          timeZone: "Asia/Kolkata",
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        }).format(new Date()),
      );
    tick();
    const timer = window.setInterval(tick, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <>
      <header className="site-header">
      <div className="container site-header__inner">
        <a className="brand" href="#top" aria-label={`${name} — back to top`} onClick={() => setMenuOpen(false)}>
          <span className="brand__mark" aria-hidden="true">
            <Asterisk />
          </span>
          <span className="brand__text">
            <strong>{name}</strong>
            <small>{role}</small>
          </span>
        </a>

        <nav className="site-nav" aria-label="Primary">
          {links.map((link, index) => (
            <a key={link.href} href={link.href}>
              <span aria-hidden="true">0{index + 1}</span>
              {link.label}
            </a>
          ))}
        </nav>

        <div className="site-header__actions">
          <span className="site-clock" title="Local time in India">
            <i aria-hidden="true" />
            IST {time || "--:--"}
          </span>
          {resumeUrl ? (
            <button type="button" className="header-resume" data-resume-open>
              Résumé <ArrowUpRight />
            </button>
          ) : null}
          <button
            type="button"
            className="nav-toggle"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <Close /> : <Menu />}
          </button>
        </div>
      </div>

      </header>

      {/* Kept outside <header>: its backdrop-filter would otherwise trap this fixed panel. */}
      {menuOpen ? (
        <div id="mobile-menu" className="mobile-menu">
          <nav aria-label="Mobile">
            {links.map((link, index) => (
              <a key={link.href} href={link.href} onClick={() => setMenuOpen(false)}>
                <span aria-hidden="true">0{index + 1}</span>
                {link.label}
              </a>
            ))}
          </nav>
          <div className="mobile-menu__foot">
            {resumeUrl ? (
              <button type="button" className="btn btn--ink" data-resume-open onClick={() => setMenuOpen(false)}>
                Preview résumé <Eye />
              </button>
            ) : null}
            <p>{role} · React, Next.js &amp; TypeScript</p>
          </div>
        </div>
      ) : null}
    </>
  );
}
