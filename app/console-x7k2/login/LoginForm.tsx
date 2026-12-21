"use client";

import { useState } from "react";
import { adminLogin } from "../actions";

export default function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await adminLogin(email, password);
      if (res && !res.ok) {
        setError(res.error);
        setLoading(false);
      }
    } catch {
      setError("Erreur de connexion. Veuillez réessayer.");
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="admin-login-form" noValidate>
      {error && (
        <p className="admin-login-error" role="alert" aria-live="polite">
          <span className="admin-login-error-dot" aria-hidden="true" />
          {error}
        </p>
      )}

      <label className="admin-login-field">
        <span className="admin-login-label">Adresse e-mail</span>
        <input
          className="admin-login-input"
          type="email"
          required
          autoComplete="email"
          placeholder="vous@exemple.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </label>

      <label className="admin-login-field">
        <span className="admin-login-label-row">
          <span className="admin-login-label">Mot de passe</span>
          <button
            type="button"
            className="admin-login-toggle"
            onClick={() => setShowPassword((v) => !v)}
            aria-pressed={showPassword}
          >
            {showPassword ? "Masquer" : "Afficher"}
          </button>
        </span>
        <input
          className="admin-login-input"
          type={showPassword ? "text" : "password"}
          required
          autoComplete="current-password"
          placeholder="Votre mot de passe"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </label>

      <button className="admin-login-submit" type="submit" disabled={loading}>
        {loading ? "Connexion en cours…" : "Se connecter"}
      </button>
    </form>
  );
}
