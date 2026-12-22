import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/LoginForm";
import { Asterisk, ArrowUpRight } from "@/components/Icons";
import { isAuthenticated } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sign in — Content studio",
  robots: { index: false, follow: false },
};

type Props = {
  searchParams: Promise<{ next?: string }>;
};

export default async function AdminLoginPage({ searchParams }: Props) {
  const { next } = await searchParams;
  const safeNext = next && next.startsWith("/admin") && !next.startsWith("//") && !next.startsWith("/admin/login") ? next : "/admin";

  if (await isAuthenticated()) redirect(safeNext);

  return (
    <main className="login">
      <section className="login__brand" aria-label="Content studio introduction">
        <a className="login__back" href="/">
          ← Back to portfolio
        </a>
        <div className="login__brand-body">
          <span className="login__mark" aria-hidden="true">
            <Asterisk />
          </span>
          <p className="login__kicker">Content studio</p>
          <h1>
            Your portfolio, <em>minus the code.</em>
          </h1>
          <p className="login__lead">
            Update copy, swap projects, upload a new résumé and read messages. Hit save and it&apos;s live on your site.
          </p>
        </div>
        <div className="login__brand-foot">
          <span>{new Date().getFullYear()} · Content studio</span>
          <span>Private access</span>
        </div>
      </section>

      <section className="login__panel">
        <div className="login__box">
          <p className="admin-eyebrow">Welcome back</p>
          <h2>Sign in to edit</h2>
          <p className="login__sub">Enter your admin password to open the studio.</p>
          <LoginForm next={safeNext} />
          <p className="login__hint">
            The password is the <code>ADMIN_PASSWORD</code> configured for this site.
          </p>
          <a className="login__portfolio-link" href="/">
            Just here to browse? View the portfolio <ArrowUpRight />
          </a>
        </div>
      </section>
    </main>
  );
}
