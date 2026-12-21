import type { Metadata } from "next";
import LoginForm from "./LoginForm";

export const metadata: Metadata = {
  title: "Connexion - Africa Construction",
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  return (
    <main className="admin-login">
      <div className="admin-login-shell">
        <div className="admin-login-brand" aria-label="Africa Construction">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/logo.svg" alt="Africa Construction" className="admin-login-logo" width={170} height={54} />
          <div className="admin-login-brandtext">
            <strong>AFRICA <span>CONSTRUCTION</span></strong>
            <small>Espace d&apos;administration</small>
          </div>
        </div>

        <div className="admin-login-card">
          <div className="admin-login-cardhead">
            <p className="admin-login-eyebrow">Accès sécurisé</p>
            <h1>Connexion</h1>
            <p className="admin-login-sub">
              Connectez-vous pour gérer les maisons, réalisations et contenus du site.
            </p>
          </div>
          <LoginForm />
        </div>

        <p className="admin-login-foot">© {new Date().getFullYear()} Africa Construction</p>
      </div>
    </main>
  );
}
